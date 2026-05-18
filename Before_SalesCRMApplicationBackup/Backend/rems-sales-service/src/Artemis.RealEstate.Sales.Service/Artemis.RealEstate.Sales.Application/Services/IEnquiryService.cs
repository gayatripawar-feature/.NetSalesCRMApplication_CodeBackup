using Artemis.RealEstate.Sales.Application.DTOs.Enquiries;
using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using Artemis.RealEstate.Sales.Domain.Entities;
namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IEnquiryService
    {
        Task<EnquiryWithEngagementDetailsPagedDTO> GetAllAsync( string? source = null,
                                                        string? status = null,string? search = null, string? assignedTo = null, 
                                                        DateTime? fromDate = null, DateTime? toDate = null,
                                                        int page = 1, int pageSize = 50, CancellationToken ct = default);
        Task<EnquiryWithEngagementDetailsDTO> GetByIdAsync(long enquiryId, CancellationToken ct = default);
        Task<long> CreateAsync(CreateEnquiryDTO enquiryRequest, CancellationToken ct = default);
        Task<bool> UpdateAsync(UpdateEnquiryDTO enquiryRequest, CancellationToken ct = default);

        Task<long> CreateEngagementAsync(EnquiryEngagementDTO engagementRequest, CancellationToken ct = default);

        Task<long> UpdateReactivationStatusAsync(EnquiryReactivationStatusDTO reactivationDecision, CancellationToken ct = default);
        Task<long> CreateReactivatedEnquiriesAsync(EnquiryReactivationRequestDTO reactivatedEnquiries, CancellationToken ct = default);
    }
}
