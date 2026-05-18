namespace Artemis.RealEstate.Sales.Application.DTOs.Enquiries
{
    public class CreateEnquiryEngagementDTO
    {
        public string AssignedTo { get; set; }
        public DateTime AssignedDate { get; set; }
        public string AssignedBy { get; set; }
        public long EnquiryId { get; set; }
        public DateTime? NextFollowUp { get; set; }
        public string Status { get; set; }
        public string Remarks { get; set; } = string.Empty;
    }
}
