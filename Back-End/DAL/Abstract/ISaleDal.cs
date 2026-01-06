using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface ISaleDal : IGenericDal<Sale>
    {
        Task<SuccessModel> CustomCreateAsync(AddModel.Sale model, CancellationToken ct = default);
        Task<DetailModel.Sale?> GetDetailAsync(Guid key, CancellationToken ct = default);
        Task<List<ListModel.Sale>> GetListAsync(CancellationToken ct = default);
        Task<DetailModel.SaleWithAppo?> GetDetailWithAppointmentKeyAsync(Guid key, CancellationToken ct = default);
    }
}
