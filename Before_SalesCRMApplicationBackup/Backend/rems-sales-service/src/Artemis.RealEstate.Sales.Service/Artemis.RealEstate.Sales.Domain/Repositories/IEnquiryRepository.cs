using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface IEnquiryRepository
    {
        Task<(IEnumerable<EnquiryWithEngagementDetails> Items, int TotalCount)> GetAllAsync(
                                                                                    string? source = null, string? status = null,string? search = null, string? assignedTo = null,DateTime? fromDate = null,
                                                                                    DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default);

        Task<EnquiryWithEngagementDetails?> GetByIdAsync(long id, CancellationToken ct = default);

        Task<long> CreateAsync(Enquiry enquiry);
        Task<bool> UpdateAsync(Enquiry enquiry, CancellationToken ct = default);

        Task<long> CreateEngagementAsync(EnquiryEngagement enquiry, CancellationToken ct = default);

        Task<long> UpdateReactivationStatusAsync(EnquiriesReactivation reactivationDecision, CancellationToken ct = default);

        Task<long> CreateReactivatedEnquiriesAsync(EnquiriesReactivation enquiriesReactivation, CancellationToken ct = default);
    }
}
