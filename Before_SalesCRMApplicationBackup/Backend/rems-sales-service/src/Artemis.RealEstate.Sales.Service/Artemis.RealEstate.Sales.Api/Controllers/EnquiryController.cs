using Artemis.RealEstate.Sales.Application.DTOs.Enquiries;
using Artemis.RealEstate.Sales.Application.Services;
using Artemis.RealEstate.Sales.Domain.Entities;
using Azure.Core;
using Artemis.RealEstate.Sales.Api.Common;
using Microsoft.AspNetCore.Mvc;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;
using System.Net;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [ApiController]
    [Route("api/enquiries")]
    public class EnquiryController : ControllerBase
    {
        private readonly IEnquiryService _enquiryService;
        private readonly ILogger<EnquiryController> _logger;
        public EnquiryController(IEnquiryService enquiryService, ILogger<EnquiryController> logger)
        {
            _enquiryService = enquiryService;
            _logger = logger;
        }

        //List enquiries (filterable)
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsPagedDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsPagedDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsPagedDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(
                                        [FromQuery] string? source,
                                        [FromQuery] string? status,
                                        [FromQuery] string? search,
                                        [FromQuery] string? assignedTo,
                                        [FromQuery] DateTime? fromDate,
                                        [FromQuery] DateTime? toDate,
                                        [FromQuery] int page = 1,
                                        [FromQuery] int pageSize = 50,
                                        CancellationToken cancellationToken = default)
        {
            try
            {
                var result = await _enquiryService.GetAllAsync( source, status, search, assignedTo, fromDate, toDate, page, pageSize, cancellationToken);
                if (result == null)
                {
                    _logger.LogInformation("No enquiries found for the given filters.   Source={Source}, Status={Status},Search={Search}, AssignedTo = {assignedTo} , FromDate={FromDate}, ToDate={ToDate}, Page={Page}, PageSize={PageSize}",
                         source, status, search,fromDate, toDate, page, pageSize);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<EnquiryWithEngagementDetailsPagedDTO>(statusCode: 404, message: "Enquiry not found", data: null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<EnquiryWithEngagementDetailsPagedDTO>(statusCode: 200, message: string.Empty, data: result));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting enquiries");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<EnquiryWithEngagementDetailsPagedDTO>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        //Get enquiry by id
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<EnquiryWithEngagementDetailsDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(long id)
        {
            try
            {
                _logger.LogInformation("Get enquiry by id called. Id={Id}", id);
                var response = await _enquiryService.GetByIdAsync(id);
                if (response == null)
                {
                    _logger.LogInformation("Enquiry not found. Id={Id}", id);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<EnquiryWithEngagementDetailsDTO>(statusCode: 404, message: "Enquiry not found", data: null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<EnquiryWithEngagementDetailsDTO>(statusCode: 200, message: string.Empty, data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting enquiry by id {Id}", id);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<EnquiryWithEngagementDetailsDTO>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        //Create Enquiry
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Create(CreateEnquiryDTO enquiryRequest)
        {
            try
            {
                _logger.LogInformation("Creating enquiry. Source={Source}, Email={Email}", enquiryRequest.Source, enquiryRequest.Email);
                var id = await _enquiryService.CreateAsync(enquiryRequest);                
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, message: "Enquiry created", data: id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while creating enquiry");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, message: ex.Message, data: 0));
            }
        }

        ////Update Enquiry (partial)
        [HttpPatch("{enquiryId}")]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(long enquiryId, UpdateEnquiryDTO enquiryRequest)
        {
            try
            {
                _logger.LogInformation("Updating enquiry Id={Id}", enquiryId);
                enquiryRequest.Id = enquiryId;
                var updated = await _enquiryService.UpdateAsync(enquiryRequest);                
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<bool>(statusCode: 200, message: "Enquiry updated", data: updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating enquiry Id={Id}", enquiryId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<bool>(statusCode: 500, message: ex.Message, data: false));
            }
        }

        //Create Enquiry Engagements
        [HttpPost("{enquiryId}/engagements")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> CreateEngagements(long enquiryId, EnquiryEngagementDTO engagementRequest)
        {
            try
            {
                _logger.LogInformation("Creating engagement for enquiry Id={Id}", enquiryId);
                engagementRequest.EnquiryId = enquiryId;
                var id = await _enquiryService.CreateEngagementAsync(engagementRequest);                
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, message: "Engagement created", data: id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while creating engagement for enquiry Id={Id}", enquiryId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, message: ex.Message, data: 0));
            }
        }

        // Create Manager Approval Request :
        /// <summary>
        /// Approves or updates the status of a lost enquiry reactivation request by the manager.
        /// </summary>
        /// <remarks>
        /// This endpoint is used by the manager to approve or reject a reactivation request.
        /// </remarks>
        [HttpPost("/api/enquiries/{enquiryId}/reactivation/{reactivationId}/approve")]
        public async Task<long> CreateReactivationStatus(long enquiryId, long reactivationId, EnquiryReactivationStatusDTO request)
        {
            request.EnquiryId = enquiryId;
            request.Id = reactivationId;
            return await _enquiryService.UpdateReactivationStatusAsync(request);
        }

        // Reactivation Request :
        /// <summary>
        ///  Creates a reactivated enquiry from an approved reactivation request.
        /// </summary>
        /// <remarks>
        /// This endpoint should be called by sales person to reactivate only after lost request approved by Sales Manager.
        /// </remarks>
        [HttpPost("/api/enquiries/{enquiryId}/reactivation/{reactivationId}/reactivate")]
        public async Task<long> CreateReactivatedEnquiries(long enquiryId, long reactivationId, EnquiryReactivationRequestDTO request)
        {
            request.EnquiryId = enquiryId;
            request.Id = reactivationId;
            return await _enquiryService.CreateReactivatedEnquiriesAsync(request);
        }
    }
}
