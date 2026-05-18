using Artemis.RealEstate.Inventory.Domain.Settings;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Artemis.RealEstate.Inventory.Domain.DTO;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly ILogger _logger;
        private readonly IAzureBlobStorageService _azureBlobStorageService;
        private readonly IDocumentRepository _documentUploadRepository;
        private readonly AzureBlobStorageSettings _storageSettings;

        public DocumentService(ILogger<DocumentService> logger, IAzureBlobStorageService azureBlobStorageService, IDocumentRepository documentUploadRepository, IOptions<AzureBlobStorageSettings> storageOptions)
        {
            _azureBlobStorageService = azureBlobStorageService;
            _documentUploadRepository = documentUploadRepository;
            _storageSettings = storageOptions.Value;
            _logger = logger;
        }

        public async Task<string> UploadAPFDocumentAsync(int bankId, int propertyId, IFormFile file)
        {
            //const string container = "APFDocuments";
            string container = _storageSettings.Containers["APFDocuments"].Name;
            string entityPrefix = _storageSettings.Containers["APFDocuments"].EntityPrefix;
            string blobUrl = null;
            string blobPath = null;

            try
            {
                blobPath = GetAPFDocumentPath(bankId, file, entityPrefix);
                blobUrl = await _azureBlobStorageService.UploadAsync(file, blobPath,container);
                await _documentUploadRepository.AddAPFDocumentsAsync(bankId, propertyId, blobUrl);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while uploading document");
            }
            return blobUrl;

        }

        private string GetAPFDocumentPath(long bankId, IFormFile file, string entityPrefix)
        {
            string folder = $"{entityPrefix}_{bankId}";
            string fileName = $"{entityPrefix}_{bankId}_{Path.GetFileName(file.FileName)}";
            return $"{folder}/{fileName}";
        }

        public async Task<DocumentViewResponse> GetDocument(long documentId)
        {
            try
            {
                var url = await _documentUploadRepository.GetDocumentUrlAsync(documentId);

                if (string.IsNullOrWhiteSpace(url))
                    return null;

                var uri = new Uri(url);

                var segments = uri.AbsolutePath.Split('/', StringSplitOptions.RemoveEmptyEntries);

                var container = segments[0];
                var blobPath = string.Join("/", segments.Skip(1));

                var blob = await _azureBlobStorageService.DownloadAsync(container, blobPath);

                var fileName = Path.GetFileName(blobPath);

                var contentType = blob.ContentType;

                return new DocumentViewResponse
                {
                    Content = blob.StreamData,
                    ContentType = contentType,
                    FileName = fileName
                };

            }
            catch (Exception)
            {
                throw;
            }
        }

    }
}
