using API.Middlewares;
using BL.Manager;
using DAL.Services;
using DTO.Models;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
    public class UserController : ControllerBase
    {
        private readonly UserManager _userManager;
        private readonly IResourceLocalizer _localizer;

        public UserController(UserManager userManager, IResourceLocalizer localizer)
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

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll()
        {
            var result = await _userManager.GetListAsync();
            return Ok(result);
        }

        [HttpGet("Detail")]
        public async Task<IActionResult> Detail([FromQuery] Guid key)
        {
            var result = await _userManager.GetDetailByKeyAsync(key);
            return result != null
                ? Ok(result)
                : NotFound(new { message = _localizer.Localize("User.NotFound") });
        }

        [HttpDelete("Delete")]
        public async Task<IActionResult> Delete([FromQuery] Guid key)
        {
            var userKeyClaim = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "UserKey");
            if (userKeyClaim == null || !Guid.TryParse(userKeyClaim.Value, out Guid loginUserKey))
                return Unauthorized(new { message = _localizer.Localize("User.InvalidKey") });

            if (key == loginUserKey)
                return BadRequest(new { message = _localizer.Localize("User.CannotDeleteSelf") });

            var result = await _userManager.CustomDeleteAsync(key);
            return result.Success
                ? Ok(new { message = result.Message })
                : StatusCode(StatusCodes.Status500InternalServerError, new { message = result.Message });
        }

        [HttpPut("ChangePassword")]
        public async Task<IActionResult> ChangePassword([FromBody] string newPassword, CancellationToken ct = default)
        {
            var userKeyClaim = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "UserKey");
            if (userKeyClaim == null || !Guid.TryParse(userKeyClaim.Value, out Guid key))
                return Unauthorized(new { message = _localizer.Localize("User.InvalidKey") });

            var result = await _userManager.ChangePasswordAsync(key, newPassword, ct);
            return result.Success
                ? Ok(new { message = result.Message })
                : StatusCode(StatusCodes.Status500InternalServerError, new { message = result.Message });
        }
    }
}
