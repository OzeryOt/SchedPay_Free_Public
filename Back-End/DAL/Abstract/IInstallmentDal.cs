using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface IInstallmentDal : IGenericDal<Installment>
    {
        Task<SuccessModel> PaidInstallmentAsync(Guid installmentKey, CancellationToken ct = default);
        Task<SuccessModel> GetOverduesAsync(CancellationToken ct = default);
        Task<SuccessModel> GetUpcomingAsync(CancellationToken ct = default);
    }
}
