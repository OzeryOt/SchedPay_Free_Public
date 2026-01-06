using API.Middlewares;
using BL.Manager;
using DAL.Services;
using DTO.Models;
using EL.Concrete;
using EL.Helpers;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
    public class CustomerController : ControllerBase
    {
        private readonly CustomerManager _customerManager;
        private readonly AppointmentManager _appointmentManager;
        private readonly IResourceLocalizer _localizer;

        public CustomerController(
            CustomerManager customerManager,
            AppointmentManager appointmentManager,
            IResourceLocalizer localizer)
        {
            _customerManager = customerManager;
            _appointmentManager = appointmentManager;
            _localizer = localizer;
        }

        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] AddModel.Customer request, CancellationToken ct = default)
        {
            if (request == null)
                return BadRequest(new { message = _localizer.Localize("Customer.DataNull") });

            Customer newCustomer = new Customer
            {
                Name = request.Name,
                Surname = request.Surname,
                Phone = request.Phone,
                Email = request.Email,
                IsCompany = request.IsCompany,
                CompanyName = request.CompanyName
            };

            var result = await _customerManager.CreateAsync(newCustomer, ct);
            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(CancellationToken ct = default)
        {
            var customers = await _customerManager.GetListAsync(ct);
            return Ok(customers);
        }

        [HttpGet("Detail")]
        public async Task<IActionResult> Detail([FromQuery] Guid key, CancellationToken ct = default)
        {
            var customer = await _customerManager.GetDetailAsync(key, ct);
            if (customer == null)
                return NotFound(new { message = _localizer.Localize("Customer.NotFound") });

            return Ok(customer);
        }

        [HttpDelete("Delete")]
        public async Task<IActionResult> Delete([FromQuery] Guid key, CancellationToken ct = default)
        {
            var result = await _customerManager.DeleteAsync(key, ct);
            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("CustomerAppointments")]
        public async Task<IActionResult> CustomerAppointments([FromQuery] Guid customerKey, CancellationToken ct = default)
        {
            var appointments = await _appointmentManager.GetCustomerAppointmentsAsync(customerKey, ct);
            return Ok(appointments);
        }

        [HttpPut("Update")]
        public async Task<IActionResult> Update([FromBody] UpdateModel.Customer request, CancellationToken ct = default)
        {
            if (request == null)
                return BadRequest(new { message = _localizer.Localize("Customer.DataNull") });

            var result = await _customerManager.CustomUpdateAsync(request, ct);
            if (result.Success)
                return Ok(new { message = result.Message });

            return BadRequest(new { message = result.Message });
        }

        [HttpGet("GetByPhone")]
        public async Task<IActionResult> GetByPhone([FromQuery] string phone, CancellationToken ct = default)
        {
            var customer = await _customerManager.GetByPhoneAsync(phone, ct);
            if (customer == null)
                return NotFound(new { message = _localizer.Localize("Customer.NotFound") });

            return Ok(customer);
        }
    }
}
