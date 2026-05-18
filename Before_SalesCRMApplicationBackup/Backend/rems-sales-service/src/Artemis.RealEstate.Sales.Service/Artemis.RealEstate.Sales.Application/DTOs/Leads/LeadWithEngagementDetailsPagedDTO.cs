using Artemis.RealEstate.Sales.Application.DTOs.Enquiries;

namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    public class LeadWithEngagementDetailsPagedDTO
    {
        public int TotalRecords { get; set; }
        public IEnumerable<LeadWithEngagementDetailsDTO> PagedRecords { get; set; } = new List<LeadWithEngagementDetailsDTO>();
    }
}
