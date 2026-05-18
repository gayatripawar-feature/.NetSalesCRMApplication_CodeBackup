namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    public class LeadEngagementDTO
    {
        public int Id { get; set; }
        public string AssignedTo { get; set; }
        public DateTime AssignedDate { get; set; }
        public string AssignedBy { get; set; }
        public long LeadId { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
        public DateTime? NextFollowUpDate { get; set; }
        public DateTime? VisitScheduledDate { get; set; }
        public string Remarks { get; set; }

        public string UpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }

    }
}
