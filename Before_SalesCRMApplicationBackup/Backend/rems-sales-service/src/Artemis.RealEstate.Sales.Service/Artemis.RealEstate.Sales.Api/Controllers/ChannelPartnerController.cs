using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner;
using Artemis.RealEstate.Sales.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [Authorize(Policy = "RequireGroupMembership")]
    [ApiController]
    [Route("api/[controller]")]
    public class ChannelPartnerController : ControllerBase
    {
        private readonly IChannelPartnerService _channelPartnerService;
        private readonly ILogger<ChannelPartnerController> _logger;
        public ChannelPartnerController(IChannelPartnerService channelPartnerService, ILogger<ChannelPartnerController> logger)
        {
            _channelPartnerService = channelPartnerService;
            _logger = logger;
        }


        // Create channel Partner Firm:
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post(CreateChannelPartnerFirmDTO channelPartnerRequest)
        {
            try
            {
                _logger.LogInformation("Creating Firm");
                var id = await _channelPartnerService.AddAsync(channelPartnerRequest);
                _logger.LogInformation("Channel Partner Firm Created with Id = {Id}", id);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, "Channel Partner Firm Created", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while Creating Firm");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
           }

        // Update Channel Partner Firm By Id :
        [HttpPatch("{id}")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(long id, UpdateChannelPartnerFirmDTO channelPartnerRequest)
        {
            try
            {
                channelPartnerRequest.Id = id;
                var updated = await _channelPartnerService.UpdateAsync(channelPartnerRequest);
                _logger.LogInformation("Channel Partner Firm Updated Id = {Id},UpdatedCount ={Count}", id, updated);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Channel Partner Firm Updated", updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating Firm Id = {Id}", id);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        // Get All Channel Partners with executives:
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmPagedDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmPagedDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmPagedDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(
              [FromQuery] string? Search,
              [FromQuery] DateTime? fromDate,
              [FromQuery] DateTime? toDate,
              [FromQuery] int page = 1,
              [FromQuery] int pageSize = 50,
              CancellationToken cancellationToken = default)
        {
            try
            {
                var firms = await _channelPartnerService.GetAllAsync(Search, fromDate, toDate, page, pageSize, cancellationToken);
                if (firms == null)
                {
                    _logger.LogInformation("No Firm Found for the given Filters");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<ChannelPartnerFirmPagedDTO>(statusCode: 404, "Channel Partner Firm Not Found", firms));
                }
                _logger.LogInformation("Returning {count} firms", firms?.PagedRecords?.Count() ?? 0);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<ChannelPartnerFirmPagedDTO>(statusCode: 200, "", firms));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "error while getting Firms list");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<ChannelPartnerFirmPagedDTO>(statusCode: 500, ex.Message, null));

            }
        }

        // Get Channel Partners with executives BY ID :
        [HttpGet("{firmId}")]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<ChannelPartnerFirmDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetById(long firmId)
        {
           try
            {
                var response = await _channelPartnerService.GetByIdAsync(firmId);
                if (response == null)
                {
                    _logger.LogInformation($"No Channel Partner Firm found by Id = {firmId}", firmId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<ChannelPartnerFirmDTO>(statusCode: 404, "Firm Not Found", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<ChannelPartnerFirmDTO>(statusCode: 200, "", response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<ChannelPartnerFirmDTO>(statusCode: 500, ex.Message, null));
            }
        }

        // Delete Channel Partner Firm :
        [HttpDelete("{firmId}")]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(long firmId)
        {
            try
            {
                _logger.LogInformation("Deleting Firm with Id = {Id}", firmId);
                var deleted = await _channelPartnerService.SoftDeleteAsync(firmId);
                _logger.LogInformation("Firm Deleted Id = {Id} ,success = {Deleted}", firmId, deleted);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<bool>(statusCode: 200, "Channel Partner Firm Deleted", deleted));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while deleting Firm Id = {Id}", firmId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<bool>(statusCode: 500, ex.Message, false));
            }
        }



        // Create Channel Partner Executive :
        [HttpPost("{firmId}/executive")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post(long firmId, CreateChannelPartnerExecutiveDTO channelPartnerExecutiveRequest)
        {
            try
            {
                _logger.LogInformation("Creating Channel Partner Executive");
                channelPartnerExecutiveRequest.FirmId = firmId;
                var id = await _channelPartnerService.AddExecutiveAsync(channelPartnerExecutiveRequest);
                _logger.LogInformation("Executive Created with Id = {Id}", id);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<long>(statusCode: 201, "Channel Partner Executive Created", id));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while Creating Executive");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        // Update Channel Partner Executive :
        [HttpPatch("{firmId}/executive/{executiveId}")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(long firmId, long executiveId, UpdateChannelPartnerExecutiveDTO channelPartnerExecutiveRequest)
        {
            try
            {
                channelPartnerExecutiveRequest.FirmId = firmId;
                channelPartnerExecutiveRequest.Id = executiveId;
                var updated = await _channelPartnerService.UpdateExecutiveAsync(channelPartnerExecutiveRequest);
                _logger.LogInformation("Executive Updated Id = {Id},UpdatedCount = {Count}",executiveId, updated);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Channel Partner Executive Updated", updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating executive Id = {firmId}", firmId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        // Delete Channel Partner Executive :
        [HttpDelete("{firmId}/executive/{executiveId}")]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> DeleteExecutives(long firmId, long executiveId)
        {
            try
            {
                
                _logger.LogInformation("Deleting Executive Id = {executiveId} for FirmId ={firmId}", executiveId,firmId);
                var deleted = await _channelPartnerService.SoftDeleteExecutivesAsync(firmId, executiveId);
                _logger.LogInformation("executive deleted Id = {executiveId},success={Deleted}", executiveId, deleted);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<bool>(statusCode: 200, "Channel Partner Executive Deleted", deleted));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while deleting Executive Id = {executiveId}", executiveId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<bool>(statusCode: 500, ex.Message, false));
            }
        }
    }
}
