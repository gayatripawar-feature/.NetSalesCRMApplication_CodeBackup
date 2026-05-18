

using Artemis.RealEstate.Sales.Domain.Entities;

namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class AgreementDetails
    {
        public long AgreementId { get; set; }
        public string? AgreementStatus { get; set; }
        public DateTime? AgreementDateTime { get; set; }
        public DateTime? AgreementDate { get; set; }
        public TimeSpan? AgreementTime { get; set; }
        public string? AgreementNumber { get; set; }
        public string? ChecklistStatus { get; set; }
        public string? ApprovedBy { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? Remarks { get; set; }
        public long? AgreementLocationId { get; set; }
        public long? AssignedPOAId { get; set; }
        public string CreatedBy { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime LastUpdatedDate { get; set; }

        public long BookingId { get; set; }
        public DateTime? BookingDate { get; set; }
        public decimal? AgreementValue { get; set; }
        public decimal? Rate { get; set; }
        public string? Parking { get; set; }
        public string? AllotteeName { get; set; }
        public string? CoAllotteeName { get; set; }
        public string? Email { get; set; }
        public long? Phone { get; set; }
        public int? UnitId { get; set; }
        public string? FlatNo { get; set; }
        public int? Floor { get; set; }
        public string? FlatType { get; set; }

        public int? PropertyId { get; set; }
        public int? SectionId { get; set; }

        public string? AgreementLocation { get; set; }
        public List<string> POAHoldersNames { get; set; } = new();
        public List<AgreementChecklistDetails> Checklists { get; set; } = new();
    }
}
