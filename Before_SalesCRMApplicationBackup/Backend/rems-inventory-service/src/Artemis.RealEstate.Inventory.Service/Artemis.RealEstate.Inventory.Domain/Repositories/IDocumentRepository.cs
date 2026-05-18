
namespace Artemis.RealEstate.Inventory.Domain.Repositories
{
    public interface IDocumentRepository
    {
        Task AddAPFDocumentsAsync(int bankId, int propertyId, string path);
        Task<string?> GetDocumentUrlAsync(long documentId);
    }
}
