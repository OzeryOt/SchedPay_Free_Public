using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface IServiceDal : IGenericDal<Service>
    {
        Task<SuccessModel> UpdateAmountAsync(UpdateModel.ServiceAmount model, CancellationToken ct = default);
        Task<List<ListModel.Service>> GetListAsync(CancellationToken ct = default);
        Task<SuccessModel> CreateMultipleAsync(List<AddModel.Service> requests, CancellationToken ct = default);
        Task<SuccessModel> SetIsActiveAsync(Guid key, bool isActive, CancellationToken ct = default);
        Task<SuccessModel> CustomUpdateAsync(UpdateModel.Service request, CancellationToken ct = default);
        Task<SuccessModel> GetDropdownAsync(CancellationToken ct = default);
        Task<DetailModel.Service?> GetDetailAsync(Guid key, CancellationToken ct = default);
    }
}
