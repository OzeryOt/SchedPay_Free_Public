using BL.Manager;
using EL.Helpers;

namespace API.Middlewares
{
    public class UserMiddlewareConfiguration
    {
        public void Configure(IApplicationBuilder app)
        {
            app.UseMiddleware<UserMiddleware>();
        }
    }

    public class UserMiddleware : IMiddleware
    {
        private readonly UserManager _userManager;
        private readonly IAppTimeProvider _appTimeProvider;

        public UserMiddleware(
            UserManager userManager,
            IAppTimeProvider appTimeProvider)
        {
            _userManager = userManager;
            _appTimeProvider = appTimeProvider;
        }

        public async Task InvokeAsync(HttpContext context, RequestDelegate next)
        {
            var userKeyClaim = context.User.FindFirst("UserKey");

            if (userKeyClaim == null || !Guid.TryParse(userKeyClaim.Value, out var userKey))
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsJsonAsync(new
                {
                    message = "Bilgileriniz bulunamadı"
                });
                return;
            }

            var exists = await _userManager.CheckUserWithKeyAsync(userKey);

            if (!exists)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new
                {
                    message = "Kullanıcı bulunamadı"
                });
                return;
            }

            context.Items["UserKey"] = userKey;

            await next(context);
        }
    }
}
