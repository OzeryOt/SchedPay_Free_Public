using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;

namespace DAL.EntityFramework
{
    public class EFAppointmentDal : GenericRep<Appointment>, IAppointmentDal
    {
        private readonly IResourceLocalizer _localizer;
        private readonly IAppTimeProvider _time;

        public EFAppointmentDal(
            MainContext context, 
            IAppTimeProvider time, 
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public Task<List<ListModel.AppoWithCustomer>> GetCustomerAppointmentsAsync(
            Guid customerKey,
            CancellationToken ct = default)
        {
            return _context.Appointments
                .AsNoTracking()
                .Where(a => a.CustomerKey == customerKey)
                .Select(a => new ListModel.AppoWithCustomer
                {
                    Key = a.Key,
                    Title = a.Title,
                    AppointmentDate = _time.ToLocal(a.AppointmentDate),
                    IsAddedSale = a.IsAddedSell,
                    ServiceCount = a.AppoServices.Count,
                    TotalServiceCount = a.AppoServices.Sum(x => x.Count),
                })
                .ToListAsync(ct);
        }

        public async Task<SuccessModel> CustomCreateAsync(
            AddModel.Appointment request,
            CancellationToken ct = default)
        {
            if (request.Services == null || request.Services.Count == 0)
                return SuccessModel.IsNotSuccess(
                    _localizer.Localize("Appointment.Service.Required"));

            if (request.Services.Any(s => s.Count < 1))
                return SuccessModel.IsNotSuccess(
                    _localizer.Localize("Appointment.Service.Count.Minimum"));

            var grouped = request.Services
                .GroupBy(x => x.ServiceKey)
                .Select(g => new
                {
                    ServiceKey = g.Key,
                    Count = g.Sum(x => x.Count)
                })
                .ToList();

            var serviceKeySet = grouped
                .Select(x => x.ServiceKey)
                .ToHashSet();

            var serviceMap = await _context.Services
                .AsNoTracking()
                .Where(s => serviceKeySet.Contains(s.Key))
                .Select(s => new
                {
                    s.Key,
                    s.Amount,
                    s.IsActive
                })
                .ToDictionaryAsync(x => x.Key, ct);

            if (serviceMap.Count != serviceKeySet.Count)
                return SuccessModel.IsNotSuccess(
                    _localizer.Localize("Service.NotFound"));

            if (serviceMap.Values.Any(s => !s.IsActive))
                return SuccessModel.IsNotSuccess(
                    _localizer.Localize("Service.Inactive"));

            if (serviceMap.Values.Any(s => s.Amount < 0))
                return SuccessModel.IsNotSuccess(
                    _localizer.Localize("Service.Price.Invalid"));

            await using var transaction =
                await _context.Database.BeginTransactionAsync(ct);

            try
            {
                var appointment = new Appointment
                {
                    Title = request.Title,
                    AppointmentDate = request.AppointmentDate,
                    CustomerKey = request.CustomerKey,
                    Note = request.Note,
                    AppoServices = grouped.Select(x =>
                    {
                        var service = serviceMap[x.ServiceKey];

                        return new AppoService
                        {
                            ServiceKey = x.ServiceKey,
                            Count = x.Count,
                            UnitPrice = service.Amount,
                            TotalPrice = service.Amount * x.Count
                        };
                    }).ToList()
                };

                await _context.Appointments.AddAsync(appointment, ct);
                await _context.SaveChangesAsync(ct);
                await transaction.CommitAsync(ct);

                return SuccessModel.IsSuccess(_localizer.Localize("Appointment.Created"), appointment);
            }
            catch
            {
                await transaction.RollbackAsync(ct);

                return SuccessModel.IsNotSuccess(_localizer.Localize("Appointment.Create.Failed"));
            }
        }

        public async Task<List<ListModel.Appointment>> GetListAsync(CancellationToken ct = default)
        {
            return await _context.Appointments
                .AsNoTracking()
                .Select(a => new ListModel.Appointment
                {
                    Key = a.Key,
                    Title = a.Title,
                    AppointmentDate = _time.ToLocal(a.AppointmentDate),
                    IsAddedSell = a.IsAddedSell,
                    ServiceCount = a.AppoServices.Count,
                    TotalServiceCount = a.AppoServices.Sum(x => x.Count),
                    CustomerKey = a.CustomerKey,
                    CustomerName = a.Customer.Name,
                    CustomerSurname = a.Customer.Surname
                })
                .ToListAsync(ct);
        }

        public Task<DetailModel.Appointment?> GetDetailAsync(Guid appointmentKey, CancellationToken ct = default)
        {
            return _context.Appointments
                .AsNoTracking()
                .Where(a => a.Key == appointmentKey)
                .Select(a => new DetailModel.Appointment
                {
                    Key = a.Key,
                    Title = a.Title,
                    AppointmentDate = _time.ToLocal(a.AppointmentDate),
                    IsAddedSell = a.IsAddedSell,
                    Note = a.Note,
                    CustomerKey = a.CustomerKey,
                    CustomerName = a.Customer.Name,
                    CustomerSurname = a.Customer.Surname,
                    Services = a.AppoServices.Select(s => new DetailModel.AppoService
                    {
                        ServiceKey = s.ServiceKey,
                        ServiceName = s.Service.Name,
                        Count = s.Count,
                        UnitPrice = s.UnitPrice,
                        TotalPrice = s.TotalPrice
                    }).ToList()
                })
                .FirstOrDefaultAsync(ct);
        }
    }
}
