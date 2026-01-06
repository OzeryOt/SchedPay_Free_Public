using DAL.Abstract;
using DAL.Context;
using DAL.Services;
using DTO.Models;
using DTO.Services;
using EL.Concrete;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Localization;

namespace DAL.EntityFramework
{
    public class EFUserDal : GenericRep<User>, IUserDal
    {
        private readonly IResourceLocalizer _localizer;

        public EFUserDal(MainContext context, IResourceLocalizer localizer) : base(context)
        {
            _localizer = localizer;
        }

        public async Task<User?> LoginValidateAsync(string email, string password, CancellationToken ct = default)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email, ct);

            if (user == null)
                return null;

            bool isValid = SecurityServices.VerifyPassword(password, user.PasswordSalt, user.PasswordHash);
            return isValid ? user : null;
        }

        public async Task<bool> CheckUserWithKeyAsync(Guid key, CancellationToken ct = default)
            => await _context.Users.AnyAsync(u => u.Key == key, ct);

        public async Task<SuccessModel> CustomCreateAsync(AddModel.User model, CancellationToken ct = default)
        {
            if (await _context.Users.AnyAsync(u => u.Email == model.Email, ct))
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.EmailAlreadyInUse"));

            if (await _context.Users.AnyAsync(u => u.Username == model.Username, ct))
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.UsernameAlreadyInUse"));

            string salt = SecurityServices.GenerateSalt();
            string passHash = SecurityServices.HashPassword(model.Password, salt);
            User newUser = new User
            {
                Email = model.Email,
                Name = model.Name,
                Surname = model.Surname,
                Username = model.Username,
                PasswordSalt = salt,
                PasswordHash = passHash,
            };
            return await CreateAsync(newUser, ct);
        }

        public async Task<SuccessModel> ChangePasswordAsync(Guid key, string newPassword, CancellationToken ct = default)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Key == key, ct);
            if (user == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.NotFound"));

            string newSalt = SecurityServices.GenerateSalt();
            string newHash = SecurityServices.HashPassword(newPassword, newSalt);
            user.PasswordSalt = newSalt;
            user.PasswordHash = newHash;
            _context.Users.Update(user);
            await _context.SaveChangesAsync(ct);
            return SuccessModel.IsSuccess(_localizer.Localize("User.Password.Changed"));
        }

        public async Task<List<ListModel.User>> GetListAsync(CancellationToken ct = default)
        {
            return await _context.Users
                .Select(u => new ListModel.User
                {
                    Key = u.Key,
                    Name = u.Name,
                    Surname = u.Surname,
                    Email = u.Email,
                    Username = u.Username,
                }).ToListAsync(ct);
        }

        public async Task<DetailModel.User?> GetDetailByKeyAsync(Guid key, CancellationToken ct = default)
        {
            return await _context.Users
                .Where(u => u.Key == key)
                .Select(u => new DetailModel.User
                {
                    Key = u.Key,
                    Name = u.Name,
                    Surname = u.Surname,
                    Email = u.Email,
                    Username = u.Username,
                }).FirstOrDefaultAsync(ct);
        }

        public async Task<SuccessModel> CustomDeleteAsync(Guid key, CancellationToken ct = default)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Key == key, ct);
            if (user == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.NotFound"));

            var firstUser = await _context.Users.OrderBy(u => u.CreatedAt).FirstOrDefaultAsync(ct);
            if (firstUser == null)
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.NoneInSystem"));

            if (user == firstUser)
                return SuccessModel.IsNotSuccess(_localizer.Localize("User.FirstCannotDelete"));

            _context.Users.Remove(user);
            await _context.SaveChangesAsync(ct);
            return SuccessModel.IsSuccess(_localizer.Localize("User.Delete.Success"));
        }
    }
}
