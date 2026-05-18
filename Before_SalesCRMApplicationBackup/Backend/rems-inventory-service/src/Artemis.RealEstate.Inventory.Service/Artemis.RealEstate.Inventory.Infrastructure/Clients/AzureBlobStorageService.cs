using Artemis.RealEstate.Inventory.Domain.Models;
using Artemis.RealEstate.Inventory.Domain.Services;
using Azure.Storage.Blobs;
using Microsoft.AspNetCore.Http;

namespace Artemis.RealEstate.Inventory.Infrastructure.Clients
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
            var container =_blobServiceClient.GetBlobContainerClient(containerName);
            await container.CreateIfNotExistsAsync();

            var blobClient = container.GetBlobClient(blobPath);

            using (var stream = file.OpenReadStream())
            {
                await blobClient.UploadAsync(stream, overwrite: true);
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
