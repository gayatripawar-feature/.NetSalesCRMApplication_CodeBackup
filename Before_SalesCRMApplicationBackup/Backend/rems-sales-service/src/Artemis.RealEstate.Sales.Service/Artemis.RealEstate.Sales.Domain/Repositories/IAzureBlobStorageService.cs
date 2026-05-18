using Artemis.RealEstate.Sales.Domain.Models;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface IAzureBlobStorageService
    {
        Task<string> UploadAsync(IFormFile file, string blobPath, string containerName);
        Task<BlobStorageResponse> DownloadAsync(string container, string blobPath);
    }
}
