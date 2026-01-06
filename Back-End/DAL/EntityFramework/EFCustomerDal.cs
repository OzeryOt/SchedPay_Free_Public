using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

namespace DAL.EntityFramework
{
    public class EFCustomerDal : GenericRep<Customer>, ICustomerDal
    {
        private readonly IAppTimeProvider _time;
        private readonly IResourceLocalizer _localizer;

        public EFCustomerDal(
            MainContext context,
            IAppTimeProvider time,
            IResourceLocalizer localizer) : base(context)
        {
            _time = time;
            _localizer = localizer;
        }

        public async Task<List<ListModel.Customer>> GetListAsync(CancellationToken ct = default)
        {
            return await _context.Customers
                .AsNoTracking()
                .Select(c => new ListModel.Customer
                {
                    Key = c.Key,
                    Name = c.Name,
                    Surname = c.Surname,
                    Phone = c.Phone,
                    AppointmentCount = c.Appointments.Count,
                    TotalSpentAmount = c.Appointments
                        .SelectMany(a => a.Sales)
                        .Sum(s => (decimal?)s.TotalAmount) ?? 0m
                })
                .OrderBy(s => s.Name)
                .ToListAsync(ct);
        }

        public async Task<DetailModel.Customer?> GetDetailAsync(Guid customerKey, CancellationToken ct = default)
        {
            return await _context.Customers
                .AsNoTracking()
                .Where(c => c.Key == customerKey)
                .Select(c => new DetailModel.Customer
                {
                    Key = c.Key,
                    Name = c.Name,
                    Surname = c.Surname,
                    Phone = c.Phone,
                    Email = c.Email,
                    CreatedDate = _time.ToLocal(c.CreatedAt),
                    TotalAppointment = c.Appointments.Count,
                    TotalService = c.Appointments
                        .SelectMany(a => a.AppoServices)
                        .Sum(s => s.Count),
                    Appointments = c.Appointments
                        .Select(a => new ListModel.AppoWithCustomer
                        {
                            Key = a.Key,
                            Title = a.Title,
                            AppointmentDate = _time.ToLocal(a.AppointmentDate),
                            IsAddedSale = a.IsAddedSell,
                            ServiceCount = a.AppoServices.Count,
                            TotalServiceCount = a.AppoServices.Sum(s => s.Count)
                        }).ToList(),
                })
                .FirstOrDefaultAsync(ct);
        }

        public async Task<SuccessModel> CustomUpdateAsync(UpdateModel.Customer request, CancellationToken ct = default)
        {
            if (request == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("InvalidPayload"));

            try
            {
                var affected = await _context.Customers
                    .Where(x => x.Key == request.Key)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(x => x.Name, request.Name)
                        .SetProperty(x => x.Surname, request.Surname)
                        .SetProperty(x => x.Phone, request.Phone)
                        .SetProperty(x => x.Email, request.Email)
                        .SetProperty(x => x.IsCompany, request.IsCompany)
                        .SetProperty(x => x.CompanyName, request.CompanyName),
                        ct);

                if (affected == 0)
                    return SuccessModel.IsNotSuccess(_localizer.Localize("Customer.NotFound"));

                return SuccessModel.IsSuccess(_localizer.Localize("Customer.Updated"));
            }
            catch (DbUpdateException)
            {
                return SuccessModel.IsNotSuccess(_localizer.Localize("Customer.UpdateConflict"));
            }
        }

        public async Task<SuccessModel> GetByPhoneAsync(string phone, CancellationToken ct = default)
        {
            return await Task.Run(() =>
            {
                var customer = _context.Customers
                    .AsNoTracking()
                    .FirstOrDefault(c => c.Phone.Trim() == phone.Trim());

                if (customer != null)
                    return SuccessModel.IsSuccess(_localizer.Localize("Customer.Found"), customer);

                return SuccessModel.IsNotSuccess(_localizer.Localize("Customer.NotFound"));
            }, ct);
        }
    }
}
