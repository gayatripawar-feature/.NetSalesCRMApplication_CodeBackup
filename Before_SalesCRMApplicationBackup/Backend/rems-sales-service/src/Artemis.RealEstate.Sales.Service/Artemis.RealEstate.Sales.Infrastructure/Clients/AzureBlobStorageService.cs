using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Infrastructure.Clients
{
    public class AzureBlobStorageService : IAzureBlobStorageService
    {
        private readonly BlobServiceClient _blobServiceClient;
        public AzureBlobStorageService(BlobServiceClient blobServiceClient)
        {
            _blobServiceClient = blobServiceClient;
        }
        public async Task<string> UploadAsync(IFormFile file, string blobPath, string containerName)
        {
            var container = _blobServiceClient.GetBlobContainerClient(containerName);
            await container.CreateIfNotExistsAsync();

            var blobClient = container.GetBlobClient(blobPath);

            using (var stream = file.OpenReadStream())
            {
                await blobClient.DeleteIfExistsAsync();
                var options = new BlobUploadOptions
                {

                    HttpHeaders = new BlobHttpHeaders
                    {
                        ContentType = file.ContentType
                    }
                };

                await blobClient.UploadAsync(stream, options);
            }
            return blobClient.Uri.ToString();
        }

        public async Task<BlobStorageResponse> DownloadAsync(string container, string blobPath)
        {
            var containerClient = _blobServiceClient.GetBlobContainerClient(container);

            var blobClient = containerClient.GetBlobClient(blobPath);

            var download = await blobClient.DownloadStreamingAsync();

            return new BlobStorageResponse()
            {
                StreamData = download.Value.Content,
                ContentType = download.Value.Details.ContentType
            };
        }

    }
}
