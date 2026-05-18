using Artemis.RealEstate.Inventory.Api.Responses;
using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Models;
using Artemis.RealEstate.Inventory.Domain.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Net;

namespace Artemis.RealEstate.Inventory.Api.Controllers
{
    [ApiController]
    public class APFBankController : ControllerBase
    {
        private readonly IAPFBankService _apfBankService;
        private readonly ILogger<APFBankController> _logger;
        public APFBankController(IAPFBankService apfBankService, ILogger<APFBankController> logger)
        {
            _apfBankService = apfBankService;
            _logger = logger;
        }

        /// <summary>
        /// This api is used for adding apf banks with banker with belongs to that bank
        /// </summary>
        /// <param name="apfBankRequest">required</param>
        /// <returns></returns>
        //Create APF Bank
        [HttpPost("api/financed/bank")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Post(CreateAPFBanksDTO apfBankRequest)
        {
            try
            {
                var response = await _apfBankService.AddAPFBankAsync(apfBankRequest);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<object>(statusCode: 201, message: "APF bank created", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating apf bank");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This is to get banks with respect to bankers And also implemented search operation if required
        /// </summary>
        /// <param name="search">not required</param>
        /// <param name="page">not required</param>
        /// <param name="pagesize">not required</param>
        /// <returns></returns>
        [HttpGet("api/financed/bank")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetAPFBanks([FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pagesize = 10)
        {
            try
            {
                var response = await _apfBankService.GetAPFBankAsync(search, page, pagesize);
                if (response.count == 0)
                {
                    _logger.LogInformation($"No APF banks found");
                    return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<APFBankDTO>(statusCode: 404, "No APF banks found", null));
                }

                var datareturn = new
                {
                    data = response.Item1,
                    count = response.count
                };
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: string.Empty, data: datareturn));
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary>
        /// This is to update the bank and banker information
        /// </summary>
        /// <param name="bankId">required</param>
        /// <param name="apfBankRequest">required</param>
        /// <returns></returns>
        //Update APF Bank
        [HttpPatch("api/financed/bank/{bankId}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Update(long bankId, UpdateAPFBankDTO apfBankRequest)
        {
            try
            {
                apfBankRequest.Id = bankId;
                var response = await _apfBankService.UpdateAPFBankAsync(apfBankRequest);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: "apf bank updated", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating apk bank");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This is used to disable bank with respect to Id
        /// </summary>
        /// <param name="bankId">required</param>
        /// <returns></returns>
        //Delete APF Bank
        [HttpDelete("api/financed/bank/{bankId}")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Delete(long bankId)
        {
            try
            {
                var response = await _apfBankService.SoftDeleteAPFBankAsync(bankId);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: "apk bank deleted", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting apf bank");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This method is used to add new banker for respective bank
        /// </summary>
        /// <param name="apfBankerRequest">required</param>
        /// <returns></returns>
        [HttpPost("api/financed/bank/{bankId}/banker")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> PostAPFBanker(CreateAPFBankerDTO apfBankerRequest)
        {
            try
            {
                var response = await _apfBankService.AddAPFBankerAsync(apfBankerRequest);
                return StatusCode((int)HttpStatusCode.Created, new ApiResponse<object>(statusCode: 201, message: "APF banker created", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating APF banker");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This method is to get respective bankers by passing bank Id
        /// </summary>
        /// <param name="bankId">required</param>
        /// <param name="page">not required</param>
        /// <param name="pagesize">not required</param>
        /// <returns></returns>
        [HttpGet("api/financed/bank/{bankId}/banker")]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<APFBankerDTO>> GetAPFBankers(int bankId, [FromQuery] int page = 1, [FromQuery] int pagesize = 1)
        {
            try
            {
                if(bankId <= 0)
                {
                    return StatusCode((int)HttpStatusCode.BadRequest, new ApiResponse<APFBankDTO>(statusCode: 400, "Bad Request", null));
                } else
                {
                    var response = await _apfBankService.GetBankerAsync(bankId, page, pagesize);
                    if (response == null)
                    {
                        _logger.LogInformation($"No APF bankers found");
                        return StatusCode((int)HttpStatusCode.NotFound, new ApiResponse<APFBankDTO>(statusCode: 404, "No APF banker found", null));
                    }
                    return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: string.Empty, data: response));
                }
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, ex.Message, null));
            }
        }

        /// <summary>
        /// This method is used to update the banker of respective bank
        /// </summary>
        /// <param name="bankerId">required</param>
        /// <param name="apfBankerRequest">required</param>
        /// <returns></returns>
        //Update APF Banker
        [HttpPatch("api/financed/bank/{bankId}/banker/{bankerId}")]
        public async Task<IActionResult> UpdateAPFBanker(long bankerId, UpdateAPFBankerDTO apfBankerRequest)
        {
            try
            {
                apfBankerRequest.Id = bankerId;
                var response = await _apfBankService.UpdateAPFBankerAsync(apfBankerRequest);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: "apf banker updated", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating apk banker");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        /// <summary>
        /// This method is used to disable banker with respect to Id
        /// </summary>
        /// <param name="bankerId">required</param>
        /// <returns></returns>
        //Delete APF Banker
        [HttpDelete("api/financed/bank/{bankId}/banker/{bankerId}")]
        public async Task<IActionResult> DeleteAPFBanker(long bankerId)
        {
            try
            {
                var response = await _apfBankService.SoftDeleteBankerAsync(bankerId);
                return StatusCode((int)HttpStatusCode.OK, new ApiResponse<object>(statusCode: 200, message: "apk banker deleted", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting apf banker");
                return StatusCode((int)HttpStatusCode.InternalServerError, new ApiResponse<object>(statusCode: 500, message: ex.Message, data: null));
            }
        }

    }
}
