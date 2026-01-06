using API.Middlewares;
using BL.Manager;
using DAL.Services;
using DTO.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [AllowAnonymous]
    [TokenMiddleware]
    public class PrivateUserController : ControllerBase
    {
        private readonly UserManager _userManager;
        private readonly IResourceLocalizer _localizer;

        public PrivateUserController(UserManager userManager, IResourceLocalizer localizer)
        {
            _userManager = userManager;
            _localizer = localizer;
        }

        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] AddModel.User model, CancellationToken ct = default)
        {
            if (model == null)
                return BadRequest(new { message = _localizer.Localize("User.DataNull") });

            var result = await _userManager.CustomCreateAsync(model, ct);

            return result.Success
                ? Ok(new { message = result.Message })
                : StatusCode(StatusCodes.Status500InternalServerError, new { message = result.Message });
        }
    }
}
