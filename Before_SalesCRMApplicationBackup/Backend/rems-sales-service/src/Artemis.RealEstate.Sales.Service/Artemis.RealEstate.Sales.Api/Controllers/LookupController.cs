using Artemis.RealEstate.Sales.Application.Services;
using Artemis.RealEstate.Sales.Api.Common;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace Artemis.RealEstate.Sales.Api.Controllers
{

    [ApiController]
    [Route("api")]
    [Produces("application/json")]
    public class LookupController : ControllerBase
    {
        private readonly ILookupService _lookupService;
        private readonly ILogger<LookupController> _logger;
        public LookupController(ILookupService lookupService, ILogger<LookupController> logger)
        {
            _lookupService = lookupService;
            _logger = logger;
        }

        [HttpGet("bank")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetBank()
        {
            try
            {
                _logger.LogInformation("GetBank called");
                var response = await _lookupService.GetAllBanksAsync();
                if (response == null)
                {
                    _logger.LogInformation("No banks found");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<object>(statusCode: 404, message: "Banks not found", data: null));
                }
                return Ok(new ApiResponse<object>(statusCode: 200, message: string.Empty, data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting banks");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }
    }
}
