using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs.Agreement;
using Artemis.RealEstate.Sales.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [Authorize(Policy = "RequireGroupMembership")]
    [ApiController]
    [Route("api/[controller]")]
    public class AgreementController : ControllerBase
    {
        private readonly IAgreementService _agreementService;
        private readonly ILogger<AgreementController> _logger;

        public AgreementController(IAgreementService agreementService, ILogger<AgreementController> logger)
        {
            _agreementService = agreementService;
            _logger = logger;
        }

        /// <summary>   Create Agreement with Default Checklist </summary>
        /// <remarks>  Create new agreement Record with automatically generated default Checklist items </remarks>
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post(CreateAgreementDTO agreementRequest)
        {
            try
            {
                _logger.LogInformation("Upserting Agreement");
                var id = await _agreementService.AddAsync(agreementRequest);
                _logger.LogInformation("Agreement created with Id = {Id}", id);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Agreement Saved", id));

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while Saving the Agreement");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, ex.Message, 0));
            }
        }

        /// <summary> Update Agreement Schedulling Details  </summary>
        /// <remarks> Updates Existing agreement data based on agreementId  </remarks>
        [HttpPut("{agreementId}")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> UpdateAgreement(long agreementId, UpdateAgreementDTO agreementRequest)
        {
            try
            {
                agreementRequest.AgreementId = agreementId;
                var updated = await _agreementService.UpdateAgreementAsync(agreementRequest);
                _logger.LogInformation("Agreement updated AgreementId = {AgreementId},UpdatedCount = {Count}", agreementId, updated);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Updated agreement details", updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating agreement  AgreementId = {AgreementId}", agreementId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, message: ex.Message, 0));

            }
        }

        /// <summary> Update Checklist  </summary>
        /// <returns> Updates checklist items of specific agreement </returns>
        [HttpPut("{agreementId}/checklist")]
        [ProducesResponseType(typeof(ApiResponse<long>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> UpdateChecklist(long agreementId, UpdateAgreementChecklistRequestDTO checklistRequest)
        {
            try
            {
                var updated = await _agreementService.UpdateChecklistAsync(agreementId, checklistRequest);
                _logger.LogInformation("Checklist Updated For AgreementId = {AgreementId}", agreementId);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<long>(statusCode: 200, "Updated Checklist", updated));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating checklist for AgreementId = {AgreementId}", agreementId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<long>(statusCode: 500, message: ex.Message, 0));
            }
        }

        /// <summary> Get All agreements with checklists  </summary>
        /// <returns>All agreements List</returns>
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<AgreementPagedDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<AgreementPagedDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<AgreementPagedDTO>), StatusCodes.Status500InternalServerError)]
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
                var agreement = await _agreementService.GetAllAsync(Search, fromDate, toDate, page, pageSize, cancellationToken);
                if (agreement == null)
                {
                    _logger.LogInformation("No agreement found For the given filters");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<AgreementPagedDTO>(statusCode: 404, "Agreement Not Found", agreement));
                }
                _logger.LogInformation("Returning {count} agreements", agreement?.PagedRecords?.Count() ?? 0);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<AgreementPagedDTO>(statusCode: 200, "Agreements Fetched Successfully", agreement));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting agreements list");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<AgreementPagedDTO>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary>  Get agreement details by ID </summary>
        /// <returns> Returns full agreement information for a given AgreementId - when generate pdf icon clicked ,fetches details of row </returns>
        [HttpGet("{agreementId}")]
        [ProducesResponseType(typeof(ApiResponse<AgreementDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<AgreementDTO>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<AgreementDTO>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetById(long agreementId)
        {
            try
            {
                var response = await _agreementService.GetByIdAsync(agreementId);
                if (response == null)
                {
                    _logger.LogInformation($"No agreement Found by Id = {agreementId}", agreementId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<AgreementDTO>(statusCode: 404, "Agreement Not Found", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<AgreementDTO>(statusCode: 200, "Agreement Found", response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<AgreementDTO>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary> Get POA Holders Names for Property </summary> 
        /// <returns> Returns Power of Attorney holders linked to a property </returns>
        /// <remarks> From the POA Names list , POA select for agreement </remarks>
        [HttpGet("{propertyId}/poa")]
        [ProducesResponseType(typeof(ApiResponse<List<POANamesDTO>>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<List<POANamesDTO>>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<List<POANamesDTO>>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetPOA(long propertyId)
        {
            try
            {
                var response = await _agreementService.GetPOAAsync(propertyId);
                if (response == null || !response.Any())
                {
                    _logger.LogInformation($" No POA found for propertyId = {propertyId}", propertyId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<List<POANamesDTO>>(statusCode: 404, "Not Found POA For given propertyId", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<POANamesDTO>>(statusCode: 200, "POA Found", response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<POANamesDTO>>(statusCode: 500, ex.Message, null));
            }
        }

        ///  <summary> Get Agreement Locations For PropertId </summary>
        ///  <returns> Returns location details linked with a property </returns>
        ///  <remarks> From the location list, one location will be selected for schedulling. </remarks>
        [HttpGet("{propertyId}/location")]
        [ProducesResponseType(typeof(ApiResponse<List<AgreementLocationDTO>>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<List<AgreementLocationDTO>>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<List<AgreementLocationDTO>>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetLocation(long propertyId)
        {
            try
            {
                var response = await _agreementService.GetLocationAsync(propertyId);
                if (response == null || !response.Any())
                {
                    _logger.LogInformation($"No Location Found For propertyId = {propertyId}", propertyId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<List<AgreementLocationDTO>>(statusCode: 404, "Not Found Location For given propertyId", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<AgreementLocationDTO>>(statusCode: 200, "Location Found", response));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<AgreementLocationDTO>>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary>  Get Checklist Details  </summary>
        /// <remarks> 
        ///  Retrieves checklist items mapped to a specific agreement
        ///  If checklist items are previously updated , the same updated state (checked/unchecked) will be returned when the checklist is fetched again
        ///  Checklist progress will be shows when re-opening the checklist.
        /// </remarks>
        [HttpGet("{agreementId}/checklist")]
        [ProducesResponseType(typeof(ApiResponse<List<ChecklistDTO>>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<List<ChecklistDTO>>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<List<ChecklistDTO>>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetChecklistDetails(long agreementId)
        {
            try
            {
                var response = await _agreementService.GetChecklistDetailsAsync(agreementId);
                if (response == null || !response.Any())
                {
                    _logger.LogInformation($"No Checklist Details Found For agreementId = {agreementId}", agreementId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<List<ChecklistDTO>>(statusCode: 404, "Not Found Checklist Details For given agreementId", null));
                }
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<ChecklistDTO>>(statusCode: 200, "", response));

            }

            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<List<ChecklistDTO>>(statusCode: 500, ex.Message, null));
            }

        }
    }
}
