using Artemis.RealEstate.Inventory.Api.Responses;
using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Exceptions;
using Artemis.RealEstate.Inventory.Domain.Services;
using Azure;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Text.Json;

namespace Artemis.RealEstate.Inventory.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _inventoryService;
        private readonly ILogger<InventoryController> _logger;
        public InventoryController(IInventoryService inventoryService, ILogger<InventoryController> logger)
        {
            _inventoryService = inventoryService;
            _logger = logger;
        }

        //Create Property
        [HttpPost("property")]
        public async Task<long> Post(CreatePropertyDTO propertyRequest)
        {
            return await _inventoryService.AddAsync(propertyRequest);
        }

        //Update Property
        [HttpPatch("property/{id}")]
        public async Task<long> Update(long id, UpdatePropertyDTO propertyRequest)
        {
            propertyRequest.Id = id;
            return await _inventoryService.UpdateAsync(propertyRequest);
        }

        //Delete Property
        [HttpDelete("property/{propertyId}")]
        public async Task<bool> Delete(long propertyId)
        {
            return await _inventoryService.SoftDeleteAsync(propertyId);
        }

        [HttpGet("property")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<IEnumerable<PropertyDTO>>> GetProperty([FromQuery] int page = 1, [FromQuery] int pagesize = 10)
        {
            try
            {
                var response = await _inventoryService.GetPropertiesAsync(page, pagesize);
                return StatusCode((int)HttpStatusCode.OK,new ApiResponse<object>(200,"Property details fetched successfully",response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occured while get property request");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(500,"Error occured while getting properties",null));
            }
           
        }

        //Create PropertySection
        [HttpPost("propertySection")]
        public async Task<long> PostSection(CreatePropertySectionDTO propertySectionRequest)
        {
            return await _inventoryService.AddSectionAsync(propertySectionRequest);
        }

        //Update PropertySection
        [HttpPatch("propertySection/{id}")]
        public async Task<long> UpdateSection(long id, UpdatePropertySectionDTO propertySectionRequest)
        {
            propertySectionRequest.Id = id;
            return await _inventoryService.UpdateSectionAsync(propertySectionRequest);
        }

        //Delete PropertySection
        [HttpDelete("propertySection/{propertySectionId}")]
        public async Task<bool> DeleteSection(long propertySectionId)
        {
            return await _inventoryService.SoftDeleteSectionAsync(propertySectionId);
        }

        [HttpGet("property/{propertyid}/section")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<PropertySectionDTO>> GetPropertySection(int propertyid, [FromQuery] int page = 1, [FromQuery] int pagesize = 1)
        {
            _logger.LogInformation("Get property section request with property id {propertyid}", propertyid);

            try
            {
                if (propertyid <= 0)
                {
                    return StatusCode((int)HttpStatusCode.BadRequest, new ApiResponse<object>(400, "Invalid property id provided", null));
                }
                var response = await _inventoryService.GetPropertySectionAsync(propertyid, page, pagesize);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(200, "Get property fetched successfully", response));
            }
            catch (Exception)
            {
                _logger.LogError("Error occured while get property section request");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(500, "Error occured while getting property sections", null));

            }
       
            
            
        }

        [HttpGet("property/{propertyid}/section/{sectionid}/unit/{unitid}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<UnitDTO>> GetUnitDetail(int propertyid, int sectionid, int unitid)
        {
            _logger.LogInformation("Get unit details request with unit id {UnitId}", unitid);
            try
            {
                if (unitid <= 0)
                {
                    return StatusCode((int)HttpStatusCode.BadRequest,new ApiResponse<object>(400,"Invalid unit id provided",null));
                }
                var response = await _inventoryService.GetPropertyUnitAsync(propertyid, sectionid, unitid);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(200, "Get unit fetched successfully", response));
            }
            catch (Exception)
            {
                _logger.LogError("Error occured while get unit request");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(500,"Error occured while get unit",null));
            }
            
        }

        //Create Unit
        [HttpPost("unit")]
        public async Task<long> PostUnit(CreateUnitDTO unitRequest)
        {
            return await _inventoryService.AddUnitAsync(unitRequest);
        }

        //Update Unit
        [HttpPatch("unit/{id}")]
        public async Task<long> UpdateUnit(long id, UpdateUnitDTO unitRequest)
        {
            unitRequest.Id = id;
            return await _inventoryService.UpdateUnitAsync(unitRequest);
        }

        //Delete Unit
        [HttpDelete("unit/{unitId}")]
        public async Task<bool> DeleteUnit(long unitId)
        {
            return await _inventoryService.SoftDeleteUnitAsync(unitId);
        }

        //Create Facility
        [HttpPost("facility")]
        public async Task<long> PostFacility(CreateFacilityDTO facilityRequest)
        {
            return await _inventoryService.AddFacilityAsync(facilityRequest);
        }

        //Update Facility
        [HttpPatch("facility/{id}")]
        public async Task<long> UpdateFacility(long id, UpdateFacilityDTO facilityRequest)
        {
            facilityRequest.Id = id;
            return await _inventoryService.UpdateFacilityAsync(facilityRequest);
        }

        //Delete Facility
        [HttpDelete("facility/{facilityId}")]
        public async Task<bool> DeleteFacility(long facilityId)
        {
            return await _inventoryService.SoftDeleteFacilityAsync(facilityId);
        }

        //Create PropertyFacility
        [HttpPost("propertyFacility")]
        public async Task<long> PostPropertyFacility(CreatePropertyFacilityDTO propertyFacilityRequest)
        {
            return await _inventoryService.AddPropertyFacilityAsync(propertyFacilityRequest);
        }

        //Update PropertyFacility
        [HttpPatch("propertyFacility/{id}")]
        public async Task<long> UpdatePropertyFacility(long id, UpdatePropertyFacilityDTO propertyFacilityRequest)
        {
            propertyFacilityRequest.Id = id;
            return await _inventoryService.UpdatePropertyFacilityAsync(propertyFacilityRequest);
        }

        //Delete PropertyFacility
        [HttpDelete("propertyFacility/{propertyFacilityId}")]
        public async Task<bool> DeletePropertyFacility(long propertyFacilityId)
        {
            return await _inventoryService.SoftDeletePropertyFacilityAsync(propertyFacilityId);
        }

        //Create PropertyParking
        [HttpPost("propertyParking")]
        public async Task<long> PostPropertyParking(CreatePropertyParkingDTO propertyParkingRequest)
        {
            return await _inventoryService.AddPropertyParkingAsync(propertyParkingRequest);
        }

        //Update PropertyParking
        [HttpPatch("propertyParking/{id}")]
        public async Task<long> UpdatePropertyParking(long id, UpdatePropertyParkingDTO propertyParkingRequest)
        {
            propertyParkingRequest.Id = id;
            return await _inventoryService.UpdatePropertyParkingAsync(propertyParkingRequest);
        }

        //Delete PropertyParking
        [HttpDelete("propertyParking/{propertyParkingId}")]
        public async Task<bool> DeletePropertyParking(long propertyParkingId)
        {
            return await _inventoryService.SoftDeletePropertyParkingAsync(propertyParkingId);
        }

        //Create UnitFacility
        [HttpPost("unitFacility")]
        public async Task<long> PostUnitFacility(CreateUnitFacilityDTO unitFacilityRequest)
        {
            return await _inventoryService.AddUnitFacilityAsync(unitFacilityRequest);
        }

        //Update UnitFacility
        [HttpPatch("unitFacility/{id}")]
        public async Task<long> UpdateUnitFacility(long id, UpdateUnitFacilityDTO unitFacilityRequest)
        {
            unitFacilityRequest.Id = id;
            return await _inventoryService.UpdateUnitFacilityAsync(unitFacilityRequest);
        }

        //Delete UnitFacility
        [HttpDelete("unitFacility/{unitFacilityId}")]
        public async Task<bool> DeleteUnitFacility(long unitFacilityId)
        {
            return await _inventoryService.SoftDeleteUnitFacilityAsync(unitFacilityId);
        }

        //Create UnitParking
        [HttpPost("unitParking")]
        public async Task<long> PostUnitParking(CreateUnitParkingDTO unitParkingRequest)
        {
            return await _inventoryService.AddUnitParkingAsync(unitParkingRequest);
        }

        //Update UnitParking
        [HttpPatch("unitParking/{id}")]
        public async Task<long> UpdateUnitParking(long id, UpdateUnitParkingDTO unitParkingRequest)
        {
            unitParkingRequest.Id = id;
            return await _inventoryService.UpdateUnitParkingAsync(unitParkingRequest);
        }

        //Delete UnitParking
        [HttpDelete("unitParking/{unitParkingId}")]
        public async Task<bool> DeleteUnitParking(long unitParkingId)
        {
            return await _inventoryService.SoftDeleteUnitParkingAsync(unitParkingId);
        }

        [HttpPost("property/{propertyId}/reservation")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<ApiResponse<object>>> UnitParkingReservation(ReservationRequestDTO reservationRequestDTO, CancellationToken token = default)
        {
            try
            {
                _logger.LogInformation("Property reservation request received {@reservationRequestDTO}",JsonSerializer.Serialize(reservationRequestDTO));
                var response = await _inventoryService.BookingReservationAsync(reservationRequestDTO, token);
                return StatusCode((int)HttpStatusCode.OK,new ApiResponse<object>(statusCode: 200, message: "Unit and parking reserve successfully", data: response));
            }
            catch (Exception ex)
            {
                if (ex is InventoryNotFound inventoryNotFound)
                {
                    _logger.LogError(inventoryNotFound, inventoryNotFound.Message);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<object>(404, inventoryNotFound.Message, null));
                }

                if (ex is InventoryReservationNotAllowed inventoryReservationNotAllowed)
                {
                    _logger.LogError(inventoryReservationNotAllowed, inventoryReservationNotAllowed.Message);
                    return StatusCode((int)HttpStatusCode.BadRequest, new ApiResponse<object>(400, inventoryReservationNotAllowed.Message, null));
                }

                _logger.LogError(ex, "Error occurred while unit and parking reservation");
                return StatusCode((int)HttpStatusCode.InternalServerError,new ApiResponse<object>(500, ex.Message, null));
            }
        }

        [HttpPost("property/{propertyId}/reservation/cancel")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<ApiResponse<bool>>> CancelReservation(CancelReservationRequestDTO cancelReservationRequestDTO, CancellationToken cancellationToken = default)
        {
            try
            {
                _logger.LogInformation("Property cancellation request received {@cancelReservationRequestDTO}",JsonSerializer.Serialize(cancelReservationRequestDTO));
                var response = await _inventoryService.CancelReservationAsync(cancelReservationRequestDTO, cancellationToken);
                return StatusCode((int)HttpStatusCode.OK,new ApiResponse<object>(statusCode: 200, message: "Reservation cancelled successfully", data: response));
            }
            catch (Exception ex)
            {
                if(ex is InvalidBookingException invalidBookingException)
                {
                    _logger.LogError(invalidBookingException, "Error occurred while cancellation reservation for Booking Id {BookingId}", cancelReservationRequestDTO.BookingId);
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<object>(404, invalidBookingException.Message, null));
                }
                _logger.LogError(ex, "Error occurred while cancel reservation");
                return StatusCode((int)HttpStatusCode.InternalServerError,new ApiResponse<object>(500, ex.Message, null));
            }
        }
    }
}
