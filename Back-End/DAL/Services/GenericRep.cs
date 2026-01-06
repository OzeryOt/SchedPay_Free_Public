using DAL.Context;
using DTO.Models;
using Microsoft.EntityFrameworkCore;

namespace DAL.Services
{
    public class GenericRep<T> : IGenericDal<T> where T : class
    {
        protected readonly MainContext _context;

        public GenericRep(MainContext context)
        {
            _context = context;
        }

        public async Task<SuccessModel> CreateAsync(T entity, CancellationToken ct = default)
        {
            await _context.Set<T>().AddAsync(entity, ct);
            await _context.SaveChangesAsync(ct);

            return SuccessModel.IsSuccess("Kayıt başarıyla oluşturuldu.", entity);
        }

        public async Task<SuccessModel> UpdateAsync(Guid key, T entity, CancellationToken ct = default)
        {
            var existing = await _context.Set<T>().FindAsync(new object[] { key }, ct);

            if (existing == null)
                return SuccessModel.IsNotSuccess("Güncellenecek kayıt bulunamadı.");

            _context.Entry(existing).CurrentValues.SetValues(entity);
            await _context.SaveChangesAsync(ct);

            return SuccessModel.IsSuccess("Kayıt başarıyla güncellendi.", entity);
        }

        public async Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
        {
            var existing = await _context.Set<T>().FindAsync(new object[] { key }, ct);

            if (existing == null)
                return SuccessModel.IsNotSuccess("Silinecek kayıt bulunamadı.");

            _context.Set<T>().Remove(existing);
            await _context.SaveChangesAsync(ct);

            return SuccessModel.IsSuccess("Kayıt başarıyla silindi.");
        }

        public Task<T?> GetByKeyAsync(Guid key, CancellationToken ct = default)
        {
            return _context.Set<T>().FindAsync(new object[] { key }, ct).AsTask();
        }

        public async Task<IEnumerable<T>> GetAllAsync(CancellationToken ct = default)
        {
            return await _context.Set<T>().ToListAsync(ct);
        }
    }
}
