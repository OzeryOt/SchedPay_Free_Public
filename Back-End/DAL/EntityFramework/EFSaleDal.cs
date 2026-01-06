using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.EntityFramework
{
    public class EFSaleDal : GenericRep<Sale>, ISaleDal
    {
        private readonly IAppTimeProvider _time;
        private readonly IResourceLocalizer _localizer;

        public EFSaleDal(
            MainContext context,
            IAppTimeProvider time,
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public async Task<SuccessModel> CustomCreateAsync(AddModel.Sale model, CancellationToken ct = default)
        {
            if (model == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("Operation.InvalidPayload"));

            try
            {
                var appt = await _context.Appointments
                    .AsNoTracking()
                    .Where(a => a.Key == model.AppointmentKey)
                    .Select(a => new
                    {
                        a.CustomerKey,
                        SystemTotalAmount = a.AppoServices.Sum(x => (decimal?)x.TotalPrice) ?? 0m
                    }).FirstOrDefaultAsync(ct);

                if (appt == null)
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Appointment.NotFound"));

                if (appt.SystemTotalAmount <= 0m)
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Appointment.NoServices"));

                var details = model.InstallmentDetails ?? new List<AddModel.InstallmentDetail>();
                details.Insert(0, new AddModel.InstallmentDetail { Amount = model.FirstPayment, DueDate = _time.UtcNow() });

                decimal total = 0m;
                var prevDate = details[0].DueDate.Date;

                for (int i = 0; i < details.Count; i++)
                {
                    var d = details[i];

                    if (d.Amount <= 0m)
                        return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.AmountPositive"));

                    var currDate = d.DueDate.Date;
                    if (i > 0 && currDate <= prevDate)
                        return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.DatesOrder"));

                    prevDate = currDate;
                    total += d.Amount;
                }

                if (Math.Abs(total - model.TotalAmount) > 0.01m)
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Installment.TotalMismatch"));

                var sale = new Sale
                {
                    CustomerKey = appt.CustomerKey,
                    AppointmentKey = model.AppointmentKey,
                    FirstPayment = model.FirstPayment,
                    TotalAmount = model.TotalAmount,
                    SystemTotalAmount = appt.SystemTotalAmount,
                    InstallmentCount = details.Count,
                    Installments = details.Select((d, index) => new Installment
                    {
                        InstallmentNo = index + 1,
                        Amount = d.Amount,
                        PayableDate = d.DueDate.Date,
                        IsPaid = false
                    }).ToList()
                };

                await using var tx = await _context.Database.BeginTransactionAsync(ct);
                try
                {
                    _context.Sales.Add(sale);
                    await _context.SaveChangesAsync(ct);

                    var affected = await _context.Appointments
                        .Where(x => x.Key == model.AppointmentKey && !x.IsAddedSell)
                        .ExecuteUpdateAsync(u => u.SetProperty(x => x.IsAddedSell, true), ct);

                    if (affected == 0)
                    {
                        await tx.RollbackAsync(ct);
                        return SuccessModel.IsNotSuccess(_localizer.Localize("Appointment.AlreadyUpdated"));
                    }

                    await tx.CommitAsync(ct);
                    return SuccessModel.IsSuccess(_localizer.Localize("Sale.CreatedSuccessfully"), sale);
                }
                catch (DbUpdateException)
                {
                    await tx.RollbackAsync(ct);
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Sale.AlreadyExists"));
                }
            }
            catch (Exception ex)
            {
                return SuccessModel.IsNotSuccess(
                    string.Format(_localizer.Localize("Operation.Exception"), ex.Message)
                );
            }
        }

        public async Task<DetailModel.Sale?> GetDetailAsync(Guid key, CancellationToken ct = default)
        {
            return await _context.Sales
                .AsNoTracking()
                .Where(s => s.Key == key)
                .Select(s => new DetailModel.Sale
                {
                    Key = s.Key,
                    CustomerKey = s.CustomerKey,
                    CustomerName = s.Customer.Name,
                    CustomerSurname = s.Customer.Surname,
                    AppointmentKey = s.AppointmentKey,
                    AppointmentTitle = s.Appointment.Title,
                    FirstPayment = s.FirstPayment,
                    TotalAmount = s.TotalAmount,
                    SystemTotalAmount = s.SystemTotalAmount,
                    InstallmentCount = s.InstallmentCount,
                    PaidInstallmentCount = s.Installments.Count(i => i.IsPaid),
                    Installments = s.Installments
                        .OrderBy(i => i.InstallmentNo)
                        .Select(i => new DetailModel.Installment
                        {
                            InstallmentKey = i.Key,
                            InstallmentNo = i.InstallmentNo,
                            Amount = i.Amount,
                            PayableDate = i.PayableDate,
                            PaymentDate = i.PaymentDate.HasValue ? _time.ToLocal(i.PaymentDate.Value) : i.PaymentDate,
                            IsPaid = i.IsPaid
                        }).ToList()
                }).FirstOrDefaultAsync(ct);
        }

        public Task<List<ListModel.Sale>> GetListAsync(CancellationToken ct = default)
        {
            return _context.Sales
                .AsNoTracking()
                .Select(s => new ListModel.Sale
                {
                    Key = s.Key,
                    CustomerName = s.Customer.Name,
                    CustomerSurname = s.Customer.Surname,
                    TotalAmount = s.TotalAmount,
                    PaidAmount = s.Installments
                        .Where(i => i.IsPaid)
                        .Sum(i => i.Amount) + s.FirstPayment,
                    SystemTotalAmount = s.SystemTotalAmount,
                    AppointmentKey = s.AppointmentKey
                }).ToListAsync(ct);
        }

        public async Task<DetailModel.SaleWithAppo?> GetDetailWithAppointmentKeyAsync(Guid key, CancellationToken ct = default)
        {
            return await _context.Sales
                .AsNoTracking()
                .Where(s => s.AppointmentKey == key)
                .Select(s => new DetailModel.SaleWithAppo
                {
                    Key = s.Key,
                    FirstPayment = s.FirstPayment,
                    TotalAmount = s.TotalAmount,
                    SystemTotalAmount = s.SystemTotalAmount,
                    InstallmentCount = s.InstallmentCount,
                    PaidInstallmentCount = s.Installments.Count(i => i.IsPaid),
                    Installments = s.Installments
                        .OrderBy(i => i.InstallmentNo)
                        .Select(i => new DetailModel.Installment
                        {
                            InstallmentKey = i.Key,
                            InstallmentNo = i.InstallmentNo,
                            Amount = i.Amount,
                            PayableDate = i.PayableDate,
                            PaymentDate = i.PaymentDate.HasValue ? _time.ToLocal(i.PaymentDate.Value) : i.PaymentDate,
                            IsPaid = i.IsPaid
                        }).ToList()
                }).FirstOrDefaultAsync(ct);
        }
    }
}
