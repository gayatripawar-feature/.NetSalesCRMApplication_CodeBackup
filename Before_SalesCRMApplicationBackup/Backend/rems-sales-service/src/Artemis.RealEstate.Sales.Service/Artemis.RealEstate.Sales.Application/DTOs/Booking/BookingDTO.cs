using Artemis.RealEstate.Sales.Application.DTOs.HomeLoan;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class BookingDTO
    {
        public long Id { get; set; }
        public DateTime? BookingDate { get; set; }
        public decimal? BookingAmount { get; set; }
        public string? PaymentMode { get; set; }
        public string? TransactionId { get; set; }
        public string? BankName { get; set; }
        public string? BranchName { get; set; }
        public string? ChequeNo { get; set; }
        public DateTime? ChequeDate { get; set; }
        public int PropertyId { get; set; }
        public int? SectionId { get; set; }
        public int? UnitId { get; set; }
        public int? ParkingId { get; set; }
        public decimal? FinalSquareFtRate { get; set; }
        public decimal? AgreementCost { get; set; }
        public decimal? StampDuty { get; set; }
        public decimal? RegistrationFees { get; set; }
        public decimal? GSTAmount { get; set; }
        public string? FundingType { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime? LastUpdatedDate { get; set; }

        public EnquiryDTO? Enquiry { get; set; }
        public List<AlloteeDTO> Allotees { get; set; } = new();

        public UnitDTO? Unit { get; set; }
        public HomeLoanDetailsDTO? HomeLoanDetails { get; set; }

    }
}
