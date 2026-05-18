using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface ILeadRepository
    {
        Task<(IEnumerable<LeadWithEngagementDetails> Leads, int TotalCount)> GetAllAsync( string? search = null, string? source = null,
                                                                                          string? status = null, string? assignedTo = null , 
                                                                                          DateTime? fromDate = null, 
                                                                                          DateTime? toDate = null, int page = 1, 
                                                                                          int pageSize = 50, CancellationToken ct = default);
        Task<LeadWithEngagementDetails> GetByIdAsync(long leadId, CancellationToken ct = default);
        Task<long> AddAsync(Lead lead);
        Task<long> UpdateAsync(Lead lead);
        Task<bool> SoftDeleteAsync(long leadId, CancellationToken ct = default);

        Task<long> AssignLeadToSalesAsync(LeadEngagement leadEngagement, CancellationToken ct = default);

        Task<long> AddLeadEngagementAsync(LeadEngagement leadEngagement);
        Task<long> UpdateReactivationStatusAsync(LeadReactivation reactivationDecision, CancellationToken ct = default);
  
        Task<long> CreateReactivatedLeadAsync(LeadReactivation leadReactivation, CancellationToken ct = default);
    }
}
