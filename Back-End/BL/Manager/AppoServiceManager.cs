using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class AppoServiceManager : IAppoServiceService
    {
        private readonly IAppoServiceDal _appoServiceDal;

        public AppoServiceManager(IAppoServiceDal appoServiceDal)
        {
            _appoServiceDal = appoServiceDal;
        }

        public Task<SuccessModel> CreateAsync(AppoService entity, CancellationToken ct = default)
            => _appoServiceDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _appoServiceDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, AppoService entity, CancellationToken ct = default)
            => _appoServiceDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<AppoService>> GetAllAsync(CancellationToken ct = default)
            => _appoServiceDal.GetAllAsync(ct);

        public Task<AppoService?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _appoServiceDal.GetByKeyAsync(key, ct);
    }
}
