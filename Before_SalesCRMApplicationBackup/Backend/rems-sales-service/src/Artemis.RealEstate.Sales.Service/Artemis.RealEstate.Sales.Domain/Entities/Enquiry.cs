using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Enquiry
    {
        public long Id { get; set; }
        public long LeadId { get; set; }
        public string Name { get; set; }
        public long Phone { get; set; }
        public long? Whatsapp { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string Occupation { get; set; }
        public string Company { get; set; }
        public string Interest { get; set; }
        public int? BudgetInLakh { get; set; }
        public string IntendedPurchasePeriod { get; set; }
        public string PurchaseReason { get; set; }
        public string Source { get; set; }
        public string Remarks { get; set; }
        public string Status { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
