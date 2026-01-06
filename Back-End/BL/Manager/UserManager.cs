using BL.Abstract;
using DAL.Abstract;
using DTO.Models;
using EL.Concrete;

namespace BL.Manager
{
    public class UserManager : IUserService
    {
        private readonly IUserDal _userDal;

        public UserManager(IUserDal userDal)
        {
            _userDal = userDal;
        }

        public async Task<SuccessModel> CreateAsync(User entity, CancellationToken ct = default)
            => await _userDal.CreateAsync(entity, ct);

        public async Task<SuccessModel> DeleteAsync(Guid key, CancellationToken ct = default)
            => await _userDal.DeleteAsync(key, ct);

        public async Task<SuccessModel> UpdateAsync(Guid key, User entity, CancellationToken ct = default)
            => await _userDal.UpdateAsync(key, entity, ct);

        public async Task<IEnumerable<User>> GetAllAsync(CancellationToken ct = default)
            => await _userDal.GetAllAsync(ct);

        public async Task<User?> GetByKeyAsync(Guid key, CancellationToken ct = default)
            => await _userDal.GetByKeyAsync(key, ct);

        public Task<User?> LoginValidateAsync(string email, string password, CancellationToken ct = default)
            => _userDal.LoginValidateAsync(email, password, ct);

        public Task<bool> CheckUserWithKeyAsync(Guid key, CancellationToken ct = default)
            => _userDal.CheckUserWithKeyAsync(key, ct);

        public Task<SuccessModel> ChangePasswordAsync(Guid key, string newPassword, CancellationToken ct = default)
            => _userDal.ChangePasswordAsync(key, newPassword, ct);

        public Task<SuccessModel> CustomCreateAsync(AddModel.User model, CancellationToken ct = default)
            => _userDal.CustomCreateAsync(model, ct);

        public Task<List<ListModel.User>> GetListAsync(CancellationToken ct = default)
            => _userDal.GetListAsync(ct);

        public Task<DetailModel.User?> GetDetailByKeyAsync(Guid key, CancellationToken ct = default)
            => _userDal.GetDetailByKeyAsync(key, ct);

        public Task<SuccessModel> CustomDeleteAsync(Guid key, CancellationToken ct = default)
            => _userDal.CustomDeleteAsync(key, ct);
    }
}
