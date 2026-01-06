using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class AppointmentManager : IAppointmentService
    {
        private readonly IAppointmentDal _appointmentDal;

        public AppointmentManager(IAppointmentDal appointmentDal)
        {
            _appointmentDal = appointmentDal;
        }

        public Task<SuccessModel> CreateAsync(Appointment entity, CancellationToken ct = default)
            => _appointmentDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _appointmentDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, Appointment entity, CancellationToken ct = default)
            => _appointmentDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<Appointment>> GetAllAsync(CancellationToken ct = default)
            => _appointmentDal.GetAllAsync(ct);

        public Task<Appointment?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _appointmentDal.GetByKeyAsync(key, ct);

        public Task<List<ListModel.AppoWithCustomer>> GetCustomerAppointmentsAsync(Guid customerKey, CancellationToken ct = default)
            => _appointmentDal.GetCustomerAppointmentsAsync(customerKey, ct);

        public Task<SuccessModel> CustomCreateAsync(AddModel.Appointment request, CancellationToken ct = default)
            => _appointmentDal.CustomCreateAsync(request, ct);

        public Task<List<ListModel.Appointment>> GetListAsync(CancellationToken ct = default)
            => _appointmentDal.GetListAsync(ct);

        public Task<DetailModel.Appointment?> GetDetailAsync(Guid appointmentKey, CancellationToken ct = default)
            => _appointmentDal.GetDetailAsync(appointmentKey, ct);
    }
}
