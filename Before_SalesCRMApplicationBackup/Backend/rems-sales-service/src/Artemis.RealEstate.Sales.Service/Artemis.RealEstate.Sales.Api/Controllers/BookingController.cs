using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Application.Services;
using Artemis.RealEstate.Sales.Domain.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq.Expressions;
using System.Net;
using System.Text.Json;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [Authorize(Policy = "RequireGroupMembership")]
    [ApiController]
    [Route("api/bookings")]
    public class BookingController : ControllerBase
    {
        private readonly ILogger<BookingController> _logger;
        private readonly IBookingService _bookingService;

        public BookingController(ILogger<BookingController> logger, IBookingService bookingService)
        {
            _logger = logger;
            _bookingService = bookingService;
        }


        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status409Conflict)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status502BadGateway)]
        public async Task<IActionResult> Post([FromBody] CreateBooking booking)
        {
            try
            {
                _logger.LogInformation("Create booking request for unitId {UnitId}",booking.UnitId);
                var response = await _bookingService.CreateAsync(booking);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<object>(statusCode: 201, message: "Booking created", data: response));
            }
            catch (Exception ex)
            {
                switch (ex)
                {
                    case DownstreamServiceException downstreamException:
                        _logger.LogError(downstreamException,"Error occurred in downstream service {ServiceName}",downstreamException.ServiceName);
                        return StatusCode((int)HttpStatusCode.BadGateway,new ApiResponse<object>(statusCode: (int)HttpStatusCode.BadGateway, message: downstreamException.Message, data: null));

                    case BookingValidationException validationException:
                        _logger.LogWarning(validationException,"Booking validation failed");
                        return StatusCode((int)HttpStatusCode.BadRequest,new ApiResponse<object>(statusCode: (int)HttpStatusCode.BadRequest,message: validationException.Message,data: null));

                    case BookingNotFoundException notFoundException:
                        _logger.LogWarning(notFoundException,"Booking not found");
                        return StatusCode((int)HttpStatusCode.NotFound,new ApiResponse<object>(statusCode: (int)HttpStatusCode.NotFound,message: notFoundException.Message,data: null));

                    case BookingConflictException conflictException:
                        _logger.LogWarning(conflictException,"Booking conflict occurred");
                        return StatusCode((int)HttpStatusCode.Conflict,new ApiResponse<object>(statusCode: (int)HttpStatusCode.Conflict,message: conflictException.Message,data: null));

                    default:
                        _logger.LogError(ex, "Unexpected error while creating booking");
                        return StatusCode((int)HttpStatusCode.InternalServerError,new ApiResponse<object>(statusCode: (int)HttpStatusCode.InternalServerError,message: "An unexpected error occurred",data: null));
                }
            }
        }

        [HttpGet("calculation")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> CalculateConsiderationValue(
                                                         [FromQuery] decimal superBuiltUpArea,
                                                         [FromQuery] decimal squareFeetRate,
                                                         [FromQuery] decimal stampDutyPercentage
                                                         )
        {
            try
            {
                var response = await _bookingService.GetAgreementCalculation(superBuiltUpArea, squareFeetRate, stampDutyPercentage);
                return Ok(new ApiResponse<object>(statusCode: 200, message: string.Empty, data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error calculating consideration value");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        [HttpDelete]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status502BadGateway)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<bool>> Cancel(CancelBookingDTO cancelBookingDTO)
        {
            try
            {
                _logger.LogInformation("Cancel booking request for {bookingId}",cancelBookingDTO.BookingId);
                if (cancelBookingDTO.BookingId <= 0)
                    return BadRequest(new ApiResponse<string>(statusCode: 400, message: "Invalid booking id", data: null));

                var response = await _bookingService.CancelBookingAsync(cancelBookingDTO);

                if (response==false)
                    return NotFound(new ApiResponse<string>(statusCode: 404, message: "Booking not found", data: null));

                return Ok(new ApiResponse<bool>(statusCode: 200, message: $"Booking cancelled for booking id {cancelBookingDTO.BookingId}", data: response));
            }
            catch (Exception ex)
            {
                switch (ex)
                {
                    case DownstreamServiceException downstreamException:
                        _logger.LogError(downstreamException, "Error occurred in downstream service {ServiceName}", downstreamException.ServiceName);
                        return StatusCode((int)HttpStatusCode.BadGateway, new ApiResponse<object>(statusCode: (int)HttpStatusCode.BadGateway, message: downstreamException.Message, data: null));
                    default:
                        break;
                }
                _logger.LogError(ex, "Error cancelling booking {BookingId}", cancelBookingDTO.BookingId);
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<string>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Get(
                                     [FromQuery] string? search,
                                     [FromQuery] DateTime? fromDate,
                                     [FromQuery] DateTime? toDate,
                                     [FromQuery] int page = 1,
                                     [FromQuery] int pageSize = 50)
        {
            try
            {
                var response = await _bookingService.GetAll(search, fromDate, toDate, page, pageSize);
                
                return Ok(new ApiResponse<object>(statusCode: 200, message: "Bookings fetched successfully", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while getting bookings");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }
      }
}
