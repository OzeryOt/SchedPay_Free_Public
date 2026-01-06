using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class CustomerManager : ICustomerService
    {
        private readonly ICustomerDal _customerDal;

        public CustomerManager(ICustomerDal customerDal)
        {
            _customerDal = customerDal;
        }

        public Task<SuccessModel> CreateAsync(Customer entity, CancellationToken ct = default)
            => _customerDal.CreateAsync(entity, ct);

        public Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => _customerDal.DeleteAsync(key, ct);

        public Task<SuccessModel> UpdateAsync(Guid key, Customer entity, CancellationToken ct = default)
            => _customerDal.UpdateAsync(key, entity, ct);

        public Task<IEnumerable<Customer>> GetAllAsync(CancellationToken ct = default)
            => _customerDal.GetAllAsync(ct);

        public Task<Customer?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => _customerDal.GetByKeyAsync(key, ct);

        public Task<List<ListModel.Customer>> GetListAsync(CancellationToken ct = default)
            => _customerDal.GetListAsync(ct);

        public Task<DetailModel.Customer?> GetDetailAsync(Guid customerKey, CancellationToken ct = default)
            => _customerDal.GetDetailAsync(customerKey, ct);

        public Task<SuccessModel> CustomUpdateAsync(UpdateModel.Customer request, CancellationToken ct = default)
            => _customerDal.CustomUpdateAsync(request, ct);

        public Task<SuccessModel> GetByPhoneAsync(string phone, CancellationToken ct = default)
            => _customerDal.GetByPhoneAsync(phone, ct);
    }
}
