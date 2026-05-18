
namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class EnquiryEngagementDetails
    {
        public int Id { get; set; }
        public string AssignedTo { get; set; }
        public DateTime AssignedDate { get; set; }
        public string AssignedBy { get; set; }
        public long EnquiryId { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
        public string PurchaseReason { get; set; }
        public DateTime? NextFollowUpDate { get; set; }
        public DateTime? LastVisitDate { get; set; }
        public DateTime? NextVisitScheduledDate { get; set; }
        public string Remarks { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
