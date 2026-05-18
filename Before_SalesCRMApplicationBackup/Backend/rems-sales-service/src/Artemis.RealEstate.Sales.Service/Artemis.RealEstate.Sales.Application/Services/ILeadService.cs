using Artemis.RealEstate.Sales.Application.DTOs.Leads;
using System.Runtime.InteropServices;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface ILeadService
    {
        Task<LeadWithEngagementDetailsPagedDTO> GetAllAsync( string? search = null, string? source = null,string? status = null,
                                                         string? assignedTo = null,  DateTime? fromDate = null, DateTime? toDate = null,
                                                        int page = 1, int pageSize = 50, CancellationToken ct = default);
        Task<LeadWithEngagementDetailsDTO> GetByIdAsync(long leadId, CancellationToken ct = default);
        Task<long> AddAsync(CreateLeadDTO lead);
        Task<long> UpdateAsync(UpdateLeadDTO lead);
        Task<bool> SoftDeleteAsync(long leadId, CancellationToken ct = default);

        Task<long> AssignLeadToSalesAsync(LeadAssignmentDTO assignmentRequest, CancellationToken ct = default);

        Task<long> AddLeadEngagementAsync(LeadEngagementDTO leadEngagement);
       
        Task<long> UpdateReactivationStatusAsync(ReactivationStatusDTO reactivationDecision, CancellationToken ct = default);

        Task<long> CreateReactivatedLeadAsync(ReactivatedLeadDTO reactivatedLead, CancellationToken ct = default);
    }
}
