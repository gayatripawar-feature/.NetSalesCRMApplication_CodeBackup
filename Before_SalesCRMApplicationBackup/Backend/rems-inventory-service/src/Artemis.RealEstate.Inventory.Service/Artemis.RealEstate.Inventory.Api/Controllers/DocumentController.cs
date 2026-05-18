using Artemis.RealEstate.Inventory.Api.Responses;
using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Services;
using Microsoft.AspNetCore.Mvc;

namespace Artemis.RealEstate.Inventory.Api.Controllers
{
    [Route("api/document")]
    [ApiController]
    public class DocumentController : ControllerBase
    {
        private readonly IDocumentService _documentUploadService;
        private readonly ILogger<DocumentController> _logger;

        public DocumentController(IDocumentService documentUploadService)
        {
            _documentUploadService = documentUploadService;
        }

        [HttpPost("/apf/Upload")]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Upload([FromForm] UploadDocumentDTO uploadDocument)
        {
            try
            {
                if (uploadDocument.File == null || uploadDocument.File.Length == 0)
                    return BadRequest(new ApiResponse<string>(statusCode: 400, message: "File not selected", data: null));

                long maxFileSize = 5 * 1024 * 1024;
                if (uploadDocument.File.Length > maxFileSize)
                    return BadRequest(new ApiResponse<string>(statusCode: 400, message: "File size should not exceed 5 MB", data: null));

                var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png", ".doc" };
                var fileExtension = Path.GetExtension(uploadDocument.File.FileName).ToLower();
                if (!allowedExtensions.Contains(fileExtension))
                    return BadRequest(new ApiResponse<string>(statusCode: 400, message: "Only PDF, JPG, JPEG and PNG files are allowed", data: null));

                var response = await _documentUploadService.UploadAPFDocumentAsync(uploadDocument.BankId, uploadDocument.PropertyId, uploadDocument.File);
                return Ok(new ApiResponse<string>(statusCode: 200, message: "APF Document Uploaded Successfully", data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading document for BankId {BankId}", uploadDocument?.BankId);
                return StatusCode(StatusCodes.Status500InternalServerError, new ApiResponse<string>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        [HttpGet("/apf/View/{id}")]
        public async Task<IActionResult> ViewDocument(long id)
        {
            var document = await _documentUploadService.GetDocument(id);

            if (document == null)
                return NotFound();

            return File(document.Content, document.ContentType, document.FileName);
        }
    }
}
