namespace Artemis.RealEstate.Sales.Application.DTOs.Enquiries
{
    public class EnquiryWithEngagementDetailsPagedDTO
    {
        public int TotalRecords { get; set; }
        public IEnumerable<EnquiryWithEngagementDetailsDTO> PagedRecords { get; set; } = new List<EnquiryWithEngagementDetailsDTO>();
    }
}
