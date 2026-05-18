using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;

using System.Text;
using System.Threading.Tasks;
using Artemis.RealEstate.Sales.Domain.Entities;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface IDocumentServiceRepository
    {
        Task AddDocumentsAsync(long customerId,string documentType,string path);
        Task<string?> GetDocumentUrlAsync(long documentId);
    }
}
