

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class LeadReactivation
    {
        public int Id { get; set; }

        public long LeadId {get;set;}

        public string RequestedBy { get; set; }

        public DateTime RequestedDate { get; set; }

        public string ReactivationReason { get; set; }

        public string ActivationStatus { get; set; }

        public string? ApprovedBy { get; set; }

        public DateTime? ApprovedDate { get; set; }

        public string? Remarks { get; set; }

        public DateTime LastUpdatedDate { get; set; }

       }
}
