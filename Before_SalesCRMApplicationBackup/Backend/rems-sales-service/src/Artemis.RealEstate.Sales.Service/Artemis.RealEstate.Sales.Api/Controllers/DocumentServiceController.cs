using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Artemis.RealEstate.Sales.Api.Controllers
{
    [Authorize(Policy = "RequireGroupMembership")]
    [ApiController]
    [Route("api/[controller]")]    
    public class DocumentServiceController : ControllerBase
    {
        private readonly IDocumentService _documentService;
        private readonly ILogger<DocumentServiceController> _logger;

        public DocumentServiceController(IDocumentService documentService, ILogger<DocumentServiceController> logger)
        {
            _documentService = documentService;
            _logger = logger;
        }
        [HttpPost("Upload")]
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

            var response = await _documentService.UploadDocumentAsync(uploadDocument.CustomerId, uploadDocument.DocumentType, uploadDocument.File);
            return Ok(new ApiResponse<string>(statusCode: 200, message: string.Empty, data: response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading document for CustomerId {CustomerId}", uploadDocument?.CustomerId);
                return StatusCode(StatusCodes.Status500InternalServerError, new ApiResponse<string>(statusCode: 500, message: ex.Message, data: null));
            }
        }

        [HttpGet("Document/{id}")]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status404NotFound)]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> ViewDocument(long id)
        {
            try
            {
                _logger.LogInformation("View document request for document id {id}",id);
                var document = await _documentService.GetDocument(id);

                if (document == null)
                    return NotFound(new ApiResponse<object>(statusCode:404,message:"Document not found",data:null));

                var fileName = document.FileName;
                var ext = Path.GetExtension(fileName).ToLower();
                bool forceDownload = ext == ".doc" || ext == ".docx";
                var disposition = forceDownload ? "attachment" : "inline";

                Response.Headers["Content-Disposition"] = $"{disposition}; filename=\"{fileName}\"";
                return File(document.Content, document.ContentType);

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occured to view file with document id {id}",id);
                return StatusCode(StatusCodes.Status500InternalServerError, new ApiResponse<string>(statusCode: 500, message: ex.Message, data: null));
            }
            
        }
    }
}
