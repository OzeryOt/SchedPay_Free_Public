using API.Services;
using BL.Manager;
using DTO.Models;
using EL.Helpers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [AllowAnonymous]
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserManager _userManager;
        private readonly IJwtTokenService _jwtTokenService;
        private readonly IAppTimeProvider _time;

        public AuthController(
            UserManager userManager,
            IAppTimeProvider time,
            IJwtTokenService jwtTokenService)
        {
            _userManager = userManager;
            _time = time;
            _jwtTokenService = jwtTokenService;
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login(AuthModel.LoginRequest request, CancellationToken ct = default)
        {
            var user = await _userManager.LoginValidateAsync(request.Username, request.Password, ct);
            if (user == null)
                return Unauthorized();

            var token = _jwtTokenService.Generate(user.Key);

            return Ok(new
            {
                accessToken = token,
                expiresTime = _time.LocalNow().AddDays(15),
            });
        }
    }
}
