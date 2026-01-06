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
    public class ServiceController : ControllerBase
    {
        private readonly ServiceManager _serviceManager;
        private readonly IResourceLocalizer _localizer;

        public ServiceController(ServiceManager serviceManager, IResourceLocalizer localizer)
        {
            _serviceManager = serviceManager;
            _localizer = localizer;
        }

        [HttpPost("CreateMultiple")]
        public async Task<IActionResult> CreateMultipleServices([FromBody] List<AddModel.Service> requests, CancellationToken ct = default)
        {
            if (requests == null || requests.Count == 0)
                return BadRequest(new { message = _localizer.Localize("Service.ListEmpty") });

            var invalid = requests
                .Select((x, i) => new { Item = x, Index = i })
                .Where(x => string.IsNullOrWhiteSpace(x.Item.Name) || x.Item.Amount < 0)
                .Select(x => new
                {
                    x.Index,
                    Name = x.Item.Name,
                    Reason = string.IsNullOrWhiteSpace(x.Item.Name)
                        ? _localizer.Localize("Service.NameRequired")
                        : _localizer.Localize("Service.AmountNegative")
                })
                .ToList();

            if (invalid.Count > 0)
                return BadRequest(new { message = _localizer.Localize("Service.ValidationFailed"), invalid });

            var result = await _serviceManager.CreateMultipleAsync(requests, ct);

            return result.Success
                ? Ok(new { message = result.Message, data = result.Data })
                : BadRequest(new { message = result.Message });
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllServices(CancellationToken ct = default)
        {
            var result = await _serviceManager.GetListAsync(ct);
            return Ok(result);
        }

        [HttpGet("Detail")]
        public async Task<IActionResult> GetServiceDetail([FromQuery] Guid key, CancellationToken ct = default)
        {
            var result = await _serviceManager.GetDetailAsync(key, ct);
            if (result != null)
                return Ok(result);

            return NotFound(new { message = _localizer.Localize("Service.NotFound") });
        }

        [HttpDelete("Delete")]
        public async Task<IActionResult> DeleteService([FromQuery] Guid key, CancellationToken ct = default)
        {
            var result = await _serviceManager.DeleteAsync(key, ct);
            return result.Success
                ? Ok(new { message = result.Message })
                : BadRequest(new { message = result.Message });
        }

        [HttpPut("UpdateAmount")]
        public async Task<IActionResult> UpdateAmount([FromBody] UpdateModel.ServiceAmount request, CancellationToken ct = default)
        {
            var service = await _serviceManager.GetByKeyAsync(request.Key, ct);
            if (service == null)
                return NotFound(new { message = _localizer.Localize("Service.NotFound") });

            var result = await _serviceManager.UpdateAmountAsync(request, ct);
            return result.Success
                ? Ok(new { message = result.Message })
                : BadRequest(new { message = result.Message });
        }

        [HttpPut("SetIsActive")]
        public async Task<IActionResult> SetIsActive([FromQuery] Guid key, [FromQuery] bool isActive, CancellationToken ct = default)
        {
            var result = await _serviceManager.SetIsActiveAsync(key, isActive, ct);
            return result.Success
                ? Ok(new { message = result.Message })
                : NotFound(new { message = result.Message });
        }

        [HttpPut("Update")]
        public async Task<IActionResult> Update([FromBody] UpdateModel.Service request, CancellationToken ct = default)
        {
            var result = await _serviceManager.CustomUpdateAsync(request, ct);
            return result.Success
                ? Ok(new { message = result.Message })
                : BadRequest(new { message = result.Message });
        }

        [HttpGet("GetDropdown")]
        public async Task<IActionResult> GetDropdown(CancellationToken ct = default)
        {
            var result = await _serviceManager.GetDropdownAsync(ct);
            return Ok(result);
        }
    }
}
