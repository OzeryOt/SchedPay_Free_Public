using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class InstallmentManager : IInstallmentService
    {
        private readonly IInstallmentDal _installmentDal;

        public InstallmentManager(IInstallmentDal installmentDal)
        {
            _installmentDal = installmentDal;
        }

        public Task<SuccessModel> CreateAsync(Installment entity, CancellationToken ct = default)
            => _installmentDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _installmentDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, Installment entity, CancellationToken ct = default)
            => _installmentDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<Installment>> GetAllAsync(CancellationToken ct = default)
            => _installmentDal.GetAllAsync(ct);

        public Task<Installment?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _installmentDal.GetByKeyAsync(key, ct);

        public Task<SuccessModel> PaidInstallmentAsync(Guid installmentKey, CancellationToken ct = default)
            => _installmentDal.PaidInstallmentAsync(installmentKey, ct);

        public Task<SuccessModel> GetOverduesAsync(CancellationToken ct = default)
            => _installmentDal.GetOverduesAsync(ct);

        public Task<SuccessModel> GetUpcomingAsync(CancellationToken ct = default)
            => _installmentDal.GetUpcomingAsync(ct);
    }
}
