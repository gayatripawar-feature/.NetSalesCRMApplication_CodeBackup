using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [Authorize(Policy = "RequireGroupMembership")]
    [ApiController]
    [Route("api/[controller]")] 
    public class LeadsController : ControllerBase
    {
        private readonly ILeadService _leadService;
        private readonly ILogger<LeadsController> _logger;
        public LeadsController(ILeadService leadService, ILogger<LeadsController> logger)
        {
            _leadService = leadService;
            _logger = logger;
        }

        //List enquiries (filterable)
        // Multiple roles (OR)
        //[Authorize(Roles = "Sales.Read,Sales.Write,Sales.Delete")]
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsPagedDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsPagedDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsPagedDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(
                                        [FromQuery] string? search,
                                        [FromQuery] string? source,
                                        [FromQuery] string? status,
                                        [FromQuery] string? assignedTo,  
	                                    [FromQuery] DateTime? fromDate,
                                        [FromQuery] DateTime? toDate,
                                        [FromQuery] int page = 1,
                                        [FromQuery] int pageSize = 50,
                                        CancellationToken cancellationToken = default)
        {
            try
            {
                var leads = await _leadService.GetAllAsync(search, source, status, assignedTo,  fromDate, toDate, page, pageSize, cancellationToken);
                if (leads == null)
                {
                    _logger.LogInformation("No leads found for the given filters.");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<LeadWithEngagementDetailsPagedDTO>(statusCode: 404, "Lead not found", leads));
                }
                _logger.LogInformation("Returning {Count} leads.", leads?.PagedRecords?.Count() ?? 0);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<LeadWithEngagementDetailsPagedDTO>(statusCode: 200, "", leads));

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting leads");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<LeadWithEngagementDetailsPagedDTO>(statusCode: 500, ex.Message, null));
            }

        }

      

        [HttpGet("{id}")]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<LeadWithEngagementDetailsDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(long id)
        {
            try
            {
                var response = await _leadService.GetByIdAsync(id);
                if (response == null)
                {
                    _logger.LogInformation($"No lead found by lead id: {id} ");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<LeadWithEngagementDetailsDTO>(statusCode: 404, "Lead not found", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<LeadWithEngagementDetailsDTO>(statusCode: 200, "", response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<LeadWithEngagementDetailsDTO>(statusCode: 500, ex.Message, null));
            }
        }

        //Create Lead
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post(CreateLeadDTO leadRequest)
        {
            try
            {
                _logger.LogInformation("Creating lead. Source={Source}, Email={Email}", leadRequest.Source, leadRequest.Email);
                var id = await _leadService.AddAsync(leadRequest);
                _logger.LogInformation("Lead created with Id={Id}", id);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, "Lead created", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while creating lead");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        //Update Leads(partial)
        [HttpPatch("{id}")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(long id, UpdateLeadDTO leadRequest)
        {
            try
            {
                leadRequest.Id = id;
                var updated = await _leadService.UpdateAsync(leadRequest);
                _logger.LogInformation("Lead updated Id={Id}, UpdatedCount={Count}", id, updated);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Lead updated", updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating lead Id={Id}", id);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        //Soft Delete Lead
        [HttpDelete("{leadId}")]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(long leadId)
        {
            try
            {
                _logger.LogInformation("Deleting lead Id={Id}", leadId);
                var deleted = await _leadService.SoftDeleteAsync(leadId);
                _logger.LogInformation("Lead deleted Id={Id}, Success={Deleted}", leadId, deleted);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<bool>(statusCode: 200, "Lead deleted", deleted));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while deleting lead Id={Id}", leadId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<bool>(statusCode: 500, ex.Message, false));
            }
        }

        //Assign salesperson to Lead
        [HttpPost("{id}/assignments")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> SalesAssignment(long id, LeadAssignmentDTO request)
        {
            try
            {
                //TODO: DO Not assign the same SalesPerson if status is already assigned to same salesperson for the lead              
                request.LeadId = id;
                var assignedId = await _leadService.AssignLeadToSalesAsync(request);
                _logger.LogInformation("Assigned sales for lead Id={Id}, AssignmentId={AssignmentId}", id, assignedId);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, message: string.Empty, data: assignedId));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while assigning sales to lead Id={Id}", id);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, message: ex.Message, data: 0));
            }
        }

        //Create Lead follow ups with Sales
        [HttpPost("{leadId}/engagements")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> CreateLeadsEngagement(long leadId, LeadEngagementDTO request)
        {
            try
            {
                request.LeadId = leadId;
                var id = await _leadService.AddLeadEngagementAsync(request);
                _logger.LogInformation("Engagement created for lead Id={Id}, EngagementId={EngagementId}", leadId, id);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, "Engagement created", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while creating engagement for lead Id={Id}", leadId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        // Reactivation :
        // Create manager Approval request :
        [HttpPost("{leadId}/reactivation/{reactivationId}/approve")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> CreateReactivationStatus(long leadId, long reactivationId, ReactivationStatusDTO request)
        {
            try
            {
                request.LeadId = leadId;
                request.Id = reactivationId;
                var id = await _leadService.UpdateReactivationStatusAsync(request);
                _logger.LogInformation($"Reactivation status created: {id}");
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Reactivation status created.", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error while creating reactivateion status for the lead id: {request.LeadId}");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }
         
        // Reactivation request :
        [HttpPost("{leadId}/reactivation/{reactivationId}/reactivate")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> CreateReactivatedLead(long leadId, long reactivationId, ReactivatedLeadDTO request)
        {
            try
            {
                request.LeadId = leadId;
                request.ReactivationId = reactivationId;
                var id = await _leadService.CreateReactivatedLeadAsync(request);
                _logger.LogInformation($"Created lead reactivated {id}");
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, "Lead reactivated", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error while reactivation lead lead id: {request.LeadId} and reactivation id: {request.ReactivationId} ");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

    }
}
