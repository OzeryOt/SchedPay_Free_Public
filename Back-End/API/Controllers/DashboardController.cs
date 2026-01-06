using API.Middlewares;
using BL.Manager;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
    public class DashboardController : ControllerBase
    {
        private readonly DashboardManager _dashboardManager;

        public DashboardController(DashboardManager dashboardManager)
        {
            _dashboardManager = dashboardManager;
        }

        [HttpGet("GetDashboardList")]
        public async Task<IActionResult> GetDashboardList(CancellationToken ct = default)
        {
            var result = await _dashboardManager.GetDashboardList(ct);
            return Ok(result);
        }
    }
}
