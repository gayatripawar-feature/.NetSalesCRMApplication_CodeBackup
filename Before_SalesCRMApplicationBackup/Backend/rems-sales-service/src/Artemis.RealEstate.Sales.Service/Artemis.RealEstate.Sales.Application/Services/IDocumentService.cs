using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Domain.Enums;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IDocumentService
    {
        Task<string> UploadDocumentAsync(long cutsomerId, string documentType, IFormFile file);
        Task<DocumentViewResponse> GetDocument(long doocumentId);
    }
}
