using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Models;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using Artemis.RealEstate.Inventory.Domain.Utilities;
using Artemis.RealEstate.Inventory.Infrastructure.Persistence.Context;
using Azure;
using LazyCache;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Data;
using System.Data.Common;
using DocumentType = Artemis.RealEstate.Inventory.Domain.Entities.DocumentType;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class DocumentRepository : IDocumentRepository
    {
        private readonly InventoryDbContext _context;
        private readonly ILogger<DocumentRepository> _logger;
        public DocumentRepository(InventoryDbContext context, ILogger<DocumentRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task AddAPFDocumentsAsync(int bankId, int propertyId, string documentUrl)
        {
            var entity = new APFBankDocuments
            {
                BankId = bankId,
                PropertyId = propertyId,
                DocumentUrl = documentUrl,
                IsActive = true,
                LastUpdatedDate = DateTime.UtcNow
            };

            _context.APFBankDocuments.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<string?> GetDocumentUrlAsync(long documentId)
        {
            try
            {
                var documentUrl = await _context.APFBankDocuments
                                                .AsNoTracking()
                                                .Where(x => x.Id == documentId)
                                                .Select(x => x.DocumentUrl)
                                                .FirstOrDefaultAsync();
                return documentUrl;
            }
            catch (Exception)
            {
                _logger.LogError("Error occur while get document url");
                throw;
            }

        }
    }
}
