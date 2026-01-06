using API.Middlewares;
using BL.Manager;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
    public class InstallmentController : ControllerBase
    {
        private readonly InstallmentManager _installmentManager;

        public InstallmentController(InstallmentManager installmentManager)
        {
            _installmentManager = installmentManager;
        }

        [HttpPut("PaidInstallment")]
        public async Task<IActionResult> PaidInstallment([FromQuery] Guid key, CancellationToken ct = default)
        {
            var result = await _installmentManager.PaidInstallmentAsync(key, ct);
            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("GetOverdues")]
        public async Task<IActionResult> GetOverdues(CancellationToken ct = default)
        {
            var result = await _installmentManager.GetOverduesAsync(ct);
            if (result.Success)
                return Ok(new { message = result.Message, data = result.Data });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("GetUpcoming")]
        public async Task<IActionResult> GetUpcoming(CancellationToken ct = default)
        {
            var result = await _installmentManager.GetUpcomingAsync(ct);
            if (result.Success)
                return Ok(new { message = result.Message, data = result.Data });

            return BadRequest(new { message = result.Message });
        }
    }
}
