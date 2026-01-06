using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class SaleManager : ISaleService
    {
        private readonly ISaleDal _saleDal;

        public SaleManager(ISaleDal saleDal)
        {
            _saleDal = saleDal;
        }

        public Task<SuccessModel> CreateAsync(Sale entity, CancellationToken ct = default)
            => _saleDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _saleDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, Sale entity, CancellationToken ct = default)
            => _saleDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<Sale>> GetAllAsync(CancellationToken ct = default)
            => _saleDal.GetAllAsync(ct);

        public Task<Sale?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _saleDal.GetByKeyAsync(key, ct);

        public Task<SuccessModel> CustomCreateAsync(AddModel.Sale model, CancellationToken ct = default)
            => _saleDal.CustomCreateAsync(model, ct);

        public Task<DetailModel.Sale?> GetDetailAsync(Guid key, CancellationToken ct = default)
            => _saleDal.GetDetailAsync(key, ct);

        public Task<List<ListModel.Sale>> GetListAsync(CancellationToken ct = default)
            => _saleDal.GetListAsync(ct);

        public Task<DetailModel.SaleWithAppo?> GetDetailWithAppointmentKeyAsync(Guid key, CancellationToken ct = default)
            => _saleDal.GetDetailWithAppointmentKeyAsync(key, ct);
    }
}
