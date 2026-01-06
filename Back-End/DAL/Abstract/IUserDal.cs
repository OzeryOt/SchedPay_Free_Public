using DAL.Services;
using DTO.Models;
using EL.Concrete;

namespace DAL.Abstract
{
    public interface IUserDal : IGenericDal<User>
    {
        Task<User?> LoginValidateAsync(string email, string password, CancellationToken ct = default);
        Task<bool> CheckUserWithKeyAsync(Guid key, CancellationToken ct = default);
        Task<SuccessModel> CustomCreateAsync(AddModel.User model, CancellationToken ct = default);
        Task<SuccessModel> ChangePasswordAsync(Guid key, string newPassword, CancellationToken ct = default);
        Task<List<ListModel.User>> GetListAsync(CancellationToken ct = default);
        Task<DetailModel.User?> GetDetailByKeyAsync(Guid key, CancellationToken ct = default);
        Task<SuccessModel> CustomDeleteAsync(Guid key, CancellationToken ct = default);
    }
}
