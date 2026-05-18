using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
   public class Agreement
    {
        public long Id { get; set; }
        public long BookingId { get; set; }
        public long? AgreementLocationId { get; set; }
        public long? AssignedPOAId { get; set; }
        public string? AgreementStatus { get; set; }
        public string? ChecklistStatus { get; set; }
        public DateTime? AgreementDateTime { get; set; }
        public string? AgreementNumber { get; set; }
        public string? ApprovedBy { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? Remarks { get; set; }
        public string CreatedBy { get;set; }
        public string LastUpdatedBy { get; set; }
        public DateTime CreatedAt { get;set; }
        public DateTime LastUpdatedDate { get; set; }
        public Booking? Booking { get; set; }
        
    }
}
