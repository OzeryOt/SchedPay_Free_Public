using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class ServiceManager : IServiceService
    {
        private readonly IServiceDal _serviceDal;

        public ServiceManager(IServiceDal serviceDal)
        {
            _serviceDal = serviceDal;
        }

        public Task<SuccessModel> CreateAsync(Service entity, CancellationToken ct = default)
            => _serviceDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _serviceDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, Service entity, CancellationToken ct = default)
            => _serviceDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<Service>> GetAllAsync(CancellationToken ct = default)
            => _serviceDal.GetAllAsync(ct);

        public Task<Service?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _serviceDal.GetByKeyAsync(key, ct);

        public Task<SuccessModel> UpdateAmountAsync(UpdateModel.ServiceAmount model, CancellationToken ct = default)
            => _serviceDal.UpdateAmountAsync(model, ct);

        public Task<List<ListModel.Service>> GetListAsync(CancellationToken ct = default)
            => _serviceDal.GetListAsync(ct);

        public Task<SuccessModel> CreateMultipleAsync(List<AddModel.Service> requests, CancellationToken ct = default)
            => _serviceDal.CreateMultipleAsync(requests, ct);

        public Task<SuccessModel> SetIsActiveAsync(Guid key, bool isActive, CancellationToken ct = default)
            => _serviceDal.SetIsActiveAsync(key, isActive, ct);

        public Task<SuccessModel> CustomUpdateAsync(UpdateModel.Service request, CancellationToken ct = default)
            => _serviceDal.CustomUpdateAsync(request, ct);

        public Task<SuccessModel> GetDropdownAsync(CancellationToken ct = default)
            => _serviceDal.GetDropdownAsync(ct);

        public Task<DetailModel.Service?> GetDetailAsync(Guid key, CancellationToken ct = default)
            => _serviceDal.GetDetailAsync(key, ct);
    }
}
