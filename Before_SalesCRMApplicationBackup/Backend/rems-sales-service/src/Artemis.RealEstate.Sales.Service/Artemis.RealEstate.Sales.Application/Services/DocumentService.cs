using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Domain.ClientEntities;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Enums;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.Settings;
using Artemis.RealEstate.Sales.Domain.Utilities;
using Artemis.RealEstate.Sales.Domain.ValueObjects;
using Aspose.Words;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection.Metadata;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class DocumentService : IDocumentService
    {
        private readonly ILogger _logger;
        private readonly IAzureBlobStorageService _azureBlobStorageService;
        private readonly IDocumentServiceRepository _documentServiceRepository;
        private readonly AzureBlobStorageSettings _storageSettings;

        public DocumentService(ILogger<DocumentService> logger, IAzureBlobStorageService azureBlobStorageService, IDocumentServiceRepository documentServiceRepository, IOptions<AzureBlobStorageSettings> storageOptions)
        {
            _azureBlobStorageService = azureBlobStorageService;
            _documentServiceRepository = documentServiceRepository;
            _storageSettings = storageOptions.Value;
            _logger = logger;
        }

        public async Task<DocumentViewResponse> GetDocument(long documentId)
        {
            try
            {
                var url = await _documentServiceRepository.GetDocumentUrlAsync(documentId);

                if (string.IsNullOrWhiteSpace(url))
                    return null;

                var uri = new Uri(url);
                var decodedPath = Uri.UnescapeDataString(uri.AbsolutePath);
                var segments = decodedPath.Split('/', StringSplitOptions.RemoveEmptyEntries);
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

        public async Task<string> UploadDocumentAsync(long customerId, string documentType, IFormFile file)
        {
            string container = "documents";

            try
            {
                var containerConfig = _storageSettings.Containers[container];
                var blobPath = GetCustomerDocumentPath(customerId, documentType, file, containerConfig.EntityPrefix);
                var blobUrl = await _azureBlobStorageService.UploadAsync(file, blobPath, container);
                await _documentServiceRepository.AddDocumentsAsync(customerId, documentType, blobUrl);
                return blobUrl;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while uploading document");
                throw;
            }

        }

        private string GetCustomerDocumentPath(long customerId, string documentType, IFormFile file, string entityPrefix)
        {
            string folder = $"{entityPrefix}_{customerId}";
            string fileName = $"{entityPrefix}_{customerId}_{documentType}_{Path.GetFileName(file.FileName)}";
            return $"{folder}/{fileName}";
        }


    }
}
