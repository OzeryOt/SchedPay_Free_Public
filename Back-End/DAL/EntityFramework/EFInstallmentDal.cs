using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.EntityFramework
{
    public class EFInstallmentDal : GenericRep<Installment>, IInstallmentDal
    {
        private readonly IAppTimeProvider _time;
        private readonly IResourceLocalizer _localizer;

        public EFInstallmentDal(
            MainContext context,
            IAppTimeProvider time,
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public async Task<SuccessModel> PaidInstallmentAsync(Guid installmentKey, CancellationToken ct = default)
        {
            var now = _time.UtcNow();

            await using var tx = await _context.Database.BeginTransactionAsync(ct);
            try
            {
                var target = await _context.Installments
                    .AsNoTracking()
                    .Where(x => x.Key == installmentKey)
                    .Select(x => new { x.SaleKey, x.InstallmentNo, x.IsPaid })
                    .SingleOrDefaultAsync(ct);

                if (target == null)
                {
                    await tx.RollbackAsync(ct);
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.NotFound"));
                }

                if (target.IsPaid)
                {
                    await tx.RollbackAsync(ct);
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.AlreadyPaid"));
                }

                var hasUnpaidPrevious = await _context.Installments
                    .AsNoTracking()
                    .AnyAsync(x =>
                        x.SaleKey == target.SaleKey &&
                        x.InstallmentNo < target.InstallmentNo &&
                        !x.IsPaid, ct);

                if (hasUnpaidPrevious)
                {
                    await tx.RollbackAsync(ct);
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.Previous.Required"));
                }

                var affected = await _context.Installments
                    .Where(x => x.Key == installmentKey && !x.IsPaid)
                    .ExecuteUpdateAsync(u => u
                        .SetProperty(p => p.IsPaid, true)
                        .SetProperty(p => p.PaymentDate, now), ct);

                if (affected == 0)
                {
                    await tx.RollbackAsync(ct);
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.CouldNotUpdate"));
                }

                var hasAnyUnpaid = await _context.Installments
                    .AsNoTracking()
                    .AnyAsync(x => x.SaleKey == target.SaleKey && !x.IsPaid, ct);

                await _context.Sales
                    .Where(s => s.Key == target.SaleKey)
                    .ExecuteUpdateAsync(u => u.SetProperty(s => s.IsFullyPaid, !hasAnyUnpaid), ct);

                await tx.CommitAsync(ct);
                return SuccessModel.IsSuccess(_localizer.Localize("Installment.Payment.Success"));
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync(ct);
                return SuccessModel.IsNotSuccess(
                    string.Format(_localizer.Localize("Operation.Exception"), ex.Message)
                );
            }
        }

        public async Task<SuccessModel> GetOverduesAsync(CancellationToken ct = default)
        {
            try
            {
                var today = _time.LocalNow().Date;

                var overdue = await _context.Installments
                    .AsNoTracking()
                    .Where(x => !x.IsPaid && x.PayableDate < today)
                    .ToListAsync(ct);

                return SuccessModel.IsSuccess(_localizer.Localize("Installment.Overdue.Fetch.Success"), overdue);
            }
            catch (Exception ex)
            {
                return SuccessModel.IsNotSuccess(
                    string.Format(_localizer.Localize("Operation.Exception"), ex.Message)
                );
            }
        }

        public async Task<SuccessModel> GetUpcomingAsync(CancellationToken ct = default)
        {
            try
            {
                var today = _time.LocalNow().Date;
                var monthStart = new DateTime(today.Year, today.Month, 1);
                var nextMonthStart = monthStart.AddMonths(1);

                var upcoming = await _context.Installments
                    .AsNoTracking()
                    .Where(x => !x.IsPaid && x.PayableDate >= monthStart && x.PayableDate < nextMonthStart)
                    .Select(i => new ListModel.Installment
                    {
                        Key = i.Key,
                        SaleKey = i.SaleKey,
                        InstallmentNo = i.InstallmentNo,
                        Amount = i.Amount,
                        PayableDate = i.PayableDate,
                    })
                    .OrderBy(i => i.PayableDate)
                    .ToListAsync(ct);

                return SuccessModel.IsSuccess(_localizer.Localize("Installment.Upcoming.Fetch.Success"), upcoming);
            }
            catch (Exception ex)
            {
                return SuccessModel.IsNotSuccess(
                    string.Format(_localizer.Localize("Operation.Exception"), ex.Message)
                );
            }
        }
    }
}
