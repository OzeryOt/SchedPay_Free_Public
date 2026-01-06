using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface IAppointmentDal : IGenericDal<Appointment>
    {
        Task<List<ListModel.AppoWithCustomer>> GetCustomerAppointmentsAsync(Guid customerKey, CancellationToken ct = default);
        Task<SuccessModel> CustomCreateAsync(AddModel.Appointment request, CancellationToken ct = default);
        Task<List<ListModel.Appointment>> GetListAsync(CancellationToken ct = default);
        Task<DetailModel.Appointment?> GetDetailAsync(Guid appointmentKey, CancellationToken ct = default);
    }
}
