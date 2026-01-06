using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.EntityFramework
{
    public class EFServiceDal : GenericRep<Service>, IServiceDal
    {
        private readonly IAppTimeProvider _time;
        private readonly IResourceLocalizer _localizer;

        public EFServiceDal(
            MainContext context,
            IAppTimeProvider time,
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public async Task<SuccessModel> UpdateAmountAsync(UpdateModel.ServiceAmount model, CancellationToken ct = default)
        {
            var service = await _context.Services.FirstOrDefaultAsync(s => s.Key == model.Key, ct);

            if (service == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("Service.NotFound"));

            service.Amount = model.Amount;
            await _context.SaveChangesAsync(ct);

            return SuccessModel.IsSuccess(_localizer.Localize("Service.AmountUpdated"));
        }

        public Task<List<ListModel.Service>> GetListAsync(CancellationToken ct = default)
        {
            return _context.Services
                .AsNoTracking()
                .Select(s => new ListModel.Service
                {
                    Key = s.Key,
                    Name = s.Name,
                    Price = s.Amount,
                    TotalCount = s.AppointmentServices.Sum(x => (int?)x.Count) ?? 0,
                    ConfirmTotalCount = s.AppointmentServices
                        .Where(x => x.Appointment.IsAddedSell)
                        .Sum(x => (int?)x.Count) ?? 0,
                    IsActive = s.IsActive,
                })
                .OrderByDescending(s => s.TotalCount)
                .ThenBy(s => s.Name)
                .ToListAsync(ct);
        }

        public async Task<SuccessModel> CreateMultipleAsync(List<AddModel.Service> requests, CancellationToken ct = default)
        {
            var names = requests
                .Select(x => x.Name.Trim())
                .Where(x => x.Length > 0)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            var existingNames = await _context.Services
                .AsNoTracking()
                .Where(s => names.Contains(s.Name))
                .Select(s => s.Name)
                .ToListAsync(ct);

            var existingSet = new HashSet<string>(existingNames, StringComparer.OrdinalIgnoreCase);

            var toInsert = requests
                .Where(x => !existingSet.Contains(x.Name.Trim()))
                .Select(x => new Service
                {
                    Name = x.Name.Trim(),
                    Amount = x.Amount,
                    Note = x.Note,
                    IsActive = x.IsActive
                })
                .ToList();

            if (toInsert.Count == 0)
                return SuccessModel.IsNotSuccess(_localizer.Localize("Service.All.Exists"));

            var oldDetect = _context.ChangeTracker.AutoDetectChangesEnabled;
            _context.ChangeTracker.AutoDetectChangesEnabled = false;

            try
            {
                await _context.Services.AddRangeAsync(toInsert);
                await _context.SaveChangesAsync(ct);

                return SuccessModel.IsSuccess(_localizer.Localize("Service.Create.Success"), new
                {
                    Inserted = toInsert.Count,
                    Skipped = requests.Count - toInsert.Count
                });
            }
            finally
            {
                _context.ChangeTracker.AutoDetectChangesEnabled = oldDetect;
            }
        }

        public async Task<SuccessModel> SetIsActiveAsync(Guid key, bool isActive, CancellationToken ct = default)
        {
            var affected = await _context.Services
                .Where(x => x.Key == key)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.IsActive, isActive), ct);

            if (affected == 0)
                return SuccessModel.IsNotSuccess(_localizer.Localize("Service.NotFound"));

            var stateText = isActive ? _localizer.Localize("Active") : _localizer.Localize("Inactive");

            return SuccessModel.IsSuccess(
                string.Format(_localizer.Localize("Service.Status.Updated"), stateText)
            );
        }

        public async Task<SuccessModel> CustomUpdateAsync(UpdateModel.Service request, CancellationToken ct = default)
        {
            if (request == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("Service.InvalidPayload"));

            try
            {
                var affected = await _context.Services
                    .Where(x => x.Key == request.Key)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(x => x.Name, request.Name)
                        .SetProperty(x => x.Note, request.Note),
                        ct);

                if (affected == 0)
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Service.NotFoundForUpdate"));

                return SuccessModel.IsSuccess(_localizer.Localize("Service.Updated.Successfully"));
            }
            catch (DbUpdateException)
            {
                return SuccessModel.IsNotSuccess(_localizer.Localize("Service.UpdateFailedUniqueConstraint"));
            }
        }

        public async Task<SuccessModel> GetDropdownAsync(CancellationToken ct = default)
        {
            try
            {
                var list = await _context.Services
                    .AsNoTracking()
                    .Where(s => s.IsActive)
                    .Select(s => new
                    {
                        Key = s.Key,
                        Name = s.Name,
                        Price = s.Amount
                    })
                    .OrderBy(s => s.Name)
                    .ToListAsync(ct);

                return SuccessModel.IsSuccess(_localizer.Localize("Service.DropdownDelivered"), list);
            }
            catch (Exception ex)
            {
                string messageTemplate = _localizer.Localize("Operation.Exception");
                string message = string.Format(messageTemplate, ex.Message);
                return SuccessModel.IsNotSuccess(message);
            }
        }

        public async Task<DetailModel.Service?> GetDetailAsync(Guid key, CancellationToken ct = default)
        {
            var header = await _context.Services
                .AsNoTracking()
                .Where(s => s.Key == key)
                .Select(s => new DetailModel.Service
                {
                    Key = s.Key,
                    Name = s.Name,
                    Amount = s.Amount,
                    Note = s.Note,
                    TotalCount = s.AppointmentServices.Sum(x => (int?)x.Count) ?? 0,
                    ConfirmTotalCount = s.AppointmentServices
                        .Where(x => x.Appointment.IsAddedSell)
                        .Sum(x => (int?)x.Count) ?? 0,
                    IsActive = s.IsActive,
                    Appointment = new List<ListModel.Appointment>()
                })
                .FirstOrDefaultAsync(ct);

            if (header == null) return null;

            var appointmentKeys = await _context.AppoServices
                .AsNoTracking()
                .Where(x => x.ServiceKey == key)
                .Select(x => x.AppointmentKey)
                .Distinct()
                .ToListAsync(ct);

            if (appointmentKeys.Count == 0)
                return header;

            header.Appointment = await _context.Appointments
                .AsNoTracking()
                .Where(a => appointmentKeys.Contains(a.Key))
                .OrderByDescending(a => a.AppointmentDate)
                .Select(a => new ListModel.Appointment
                {
                    Key = a.Key,
                    Title = a.Title,
                    AppointmentDate = _time.ToLocal(a.AppointmentDate),
                    CustomerKey = a.CustomerKey,
                    CustomerName = a.Customer.Name,
                    CustomerSurname = a.Customer.Surname,
                    IsAddedSell = a.IsAddedSell
                })
                .ToListAsync(ct);

            return header;
        }
    }
}
