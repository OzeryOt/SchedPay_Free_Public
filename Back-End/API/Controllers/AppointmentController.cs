using API.Middlewares;
using BL.Manager;
using DAL.Services;
using DTO.Models;
using EL.Helpers;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
    public class AppointmentController : ControllerBase
    {
        private readonly IResourceLocalizer _localizer;
        private readonly AppointmentManager _appointmentManager;

        public AppointmentController(
            AppointmentManager appointmentManager, 
            IResourceLocalizer localizer)
        {
            _appointmentManager = appointmentManager;
            _localizer = localizer;
        }

        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] AddModel.Appointment request, CancellationToken ct = default)
        {
            var result = await _appointmentManager.CustomCreateAsync(request, ct);

            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(CancellationToken ct = default)
        {
            var appointments = await _appointmentManager.GetListAsync(ct);
            return Ok(appointments);
        }

        [HttpGet("Detail")]
        public async Task<IActionResult> Detail([FromQuery] Guid key, CancellationToken ct = default)
        {
            var appointment = await _appointmentManager.GetDetailAsync(key, ct);
            if (appointment == null)
                return NotFound(new { message = _localizer.Localize("Appointment.NotFound") });

            return Ok(appointment);
        }

        [HttpDelete("Delete")]
        public async Task<IActionResult> Delete([FromQuery] Guid key, CancellationToken ct = default)
        {
            var result = await _appointmentManager.DeleteAsync(key, ct);
            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }
    }
}
