namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    public class LeadWithEngagementDetailsDTO
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public long Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string Interest { get; set; }
        public string Source { get; set; }
        public string SourceDetails { get; set; }
       
        public bool IsActive { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }

        public int? ReactivationId { get; set; }
        public string? ReactivationStatus { get; set; }
        public ICollection<LeadEngagementDTO> LeadEnagagements { get; set; }
    }
}
