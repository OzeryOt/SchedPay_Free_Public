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
    public class SaleController : ControllerBase
    {
        private readonly CustomerManager _customerManager;
        private readonly SaleManager _saleManager;
        private readonly InstallmentManager _installmentManager;
        private readonly AppointmentManager _appointmentManager;
        private readonly IResourceLocalizer _localizer;

        public SaleController(
            CustomerManager customerManager,
            SaleManager saleManager,
            InstallmentManager installmentManager,
            AppointmentManager appointmentManager,
            IResourceLocalizer localizer)
        {
            _customerManager = customerManager;
            _saleManager = saleManager;
            _installmentManager = installmentManager;
            _appointmentManager = appointmentManager;
            _localizer = localizer;
        }

        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] AddModel.Sale request, CancellationToken ct = default)
        {
            var appointment = await _appointmentManager.GetByKeyAsync(request.AppointmentKey, ct);
            if (appointment == null)
                return NotFound(new { message = _localizer.Localize("Appointment.NotFound") });

            var sale = await _saleManager.CustomCreateAsync(request, ct);
            if (sale.Success)
                return Ok(new { message = sale.Message });

            return BadRequest(new { message = sale.Message });
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(CancellationToken ct = default)
        {
            var sales = await _saleManager.GetListAsync(ct);
            return Ok(sales);
        }

        [HttpGet("Detail")]
        public async Task<IActionResult> Detail([FromQuery] Guid key, CancellationToken ct = default)
        {
            var sale = await _saleManager.GetDetailAsync(key, ct);
            if (sale == null)
                return NotFound(new { message = _localizer.Localize("Sale.NotFound") });

            return Ok(sale);
        }

        [HttpGet("DetailWithAppo")]
        public async Task<IActionResult> DetailWithAppo([FromQuery] Guid key, CancellationToken ct = default)
        {
            var sale = await _saleManager.GetDetailWithAppointmentKeyAsync(key, ct);
            if (sale == null)
                return NotFound(new { message = _localizer.Localize("Sale.NotFound") });

            return Ok(sale);
        }
    }
}
