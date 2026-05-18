using Artemis.RealEstate.Inventory.Domain.DTO;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public interface IDocumentService
    {
        Task<string> UploadAPFDocumentAsync(int bankId, int propertyId, IFormFile file);
        Task<DocumentViewResponse> GetDocument(long doocumentId);
    }
}
