using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface ICustomerDal : IGenericDal<Customer>
    {
        Task<List<ListModel.Customer>> GetListAsync(CancellationToken ct = default);
        Task<DetailModel.Customer?> GetDetailAsync(Guid customerKey, CancellationToken ct = default);
        Task<SuccessModel> CustomUpdateAsync(UpdateModel.Customer request, CancellationToken ct = default);
        Task<SuccessModel> GetByPhoneAsync(string phone, CancellationToken ct = default);
    }
}
