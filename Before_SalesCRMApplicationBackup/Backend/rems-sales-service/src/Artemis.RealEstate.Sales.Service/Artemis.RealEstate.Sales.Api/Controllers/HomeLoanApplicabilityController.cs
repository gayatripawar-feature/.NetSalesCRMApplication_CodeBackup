using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [ApiController]
    [Route("api/home-loan")] 
    public class HomeLoanApplicabilityController : ControllerBase
    {
        private readonly IHomeLoanApplicabilityService _homeLoanApplicabilityService;
        private readonly ILogger<HomeLoanApplicabilityController> _logger;
        public HomeLoanApplicabilityController(IHomeLoanApplicabilityService homeLoanApplicabilityService, ILogger<HomeLoanApplicabilityController> logger)
        {
            _homeLoanApplicabilityService = homeLoanApplicabilityService;
            _logger = logger;
        }

        /// <summary>
        /// This method is used to add new home loan applicability
        /// </summary>
        /// <param name="homeLoan">required</param>
        /// <returns></returns>
        [HttpPost("/application")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post([FromBody] HomeLoanApplicabilityDTO homeLoan)
        {
            try
            {
                var response = await _homeLoanApplicabilityService.CreateOrUpdateAsync(homeLoan);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<object>(statusCode: 201, message: "HomeLoanApplicability created", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating HomeLoanApplicability");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This method is used to get home loan applicability with respect to unit id
        /// </summary>
        /// <param name="unitId">required</param>
        /// <returns></returns>
        [HttpGet("/application/{unitId}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(long unitId)
        {
            try
            {
                var response = await _homeLoanApplicabilityService.GetByIdAsync(unitId);
                if (response == null)
                {
                    _logger.LogInformation($"No HomeLoan Applicability found for unit id: {unitId} ");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<HomeLoanApplicabilityDTO>(statusCode: 404, "HomeLoan Applicability not found", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: string.Empty, data: response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary>
        /// This method is used to update home loan applicability
        /// </summary>
        /// <param name="homeLoan">required</param>
        /// <returns></returns>
        [HttpPatch("/application")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update([FromBody] HomeLoanApplicabilityDTO homeLoan)
        {
            try
            {
                var response = await _homeLoanApplicabilityService.CreateOrUpdateAsync(homeLoan);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: "HomeLoanApplicability updated", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating HomeLoanApplicability");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }
    }
}
