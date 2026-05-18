
namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class LeadWithEngagementDetails
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public long Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string Interest { get; set; }
        public string Source { get; set; }
        public string SourceDetails { get; set; }
        public string Status { get; set; }
        public bool IsActive { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }

        public int? ReactivationId { get; set; }
        public string? ReactivationStatus { get; set; }

        public ICollection<LeadEngagementDetails> LeadEnagagements { get; set; } = new List<LeadEngagementDetails>();
    }
}
