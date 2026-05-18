using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
    public class GetAgreementResponseDTO
    {
        public long AgreementId { get; set; }
        public string? AgreementStatus { get; set; }
        public DateTime? AgreementDate { get; set; }
        public TimeSpan? AgreementTime { get; set; }
        public string? AgreementNumber { get; set; }
        public string? ChecklistStatus { get; set; }
        public string? AgreementLocation { get; set; }
        public long? AgreementLocationId { get; set; }
        public long? AssignedPOAId { get; set; }
        public string? ApprovedBy { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? Remarks { get; set; }
        public string CreatedBy { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime LastUpdatedDate { get; set; }
        public List<string> POAHoldersNames { get; set; } = new();
        public BookingDTO? Booking { get; set; }
        public UnitDTO? Unit { get; set; }
        public List<ChecklistDTO> Checklists { get; set; } = new();
    }
}
