using Artemis.RealEstate.Inventory.Domain.Models;
using Microsoft.AspNetCore.Http;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public interface IAzureBlobStorageService
    {
        Task<string> UploadAsync(IFormFile file, string blobPath, string containerName);
        Task<BlobStorageResponse> DownloadAsync(string container, string blobPath);
    }
}
