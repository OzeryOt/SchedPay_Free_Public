using DTO.Models;

namespace DAL.Services
{
    public interface IGenericDal<T> where T : class
    {
        Task<SuccessModel> CreateAsync(T entity, CancellationToken ct = default);
        Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default);
        Task<SuccessModel> UpdateAsync(Guid key, T entity, CancellationToken ct = default);
        Task<IEnumerable<T>> GetAllAsync(CancellationToken ct = default);
        Task<T?> GetByKeyAsync(Guid key, CancellationToken ct = default);
    }
}
