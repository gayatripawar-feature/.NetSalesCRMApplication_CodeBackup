using Artemis.RealEstate.Sales.Domain.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Booking
    {
        public long Id { get; set; } 
        public long EnquiryId { get; set; }

        public DateTime? BookingDate { get; set; }
        public decimal? BookingAmount { get; set; }

        public string? PaymentMode { get; set; }
        public string? TransactionId { get; set; }
        public string? BankName { get; set; }
        public string? BranchName { get; set; }

        public string? ChequeNo { get; set; }
        public DateTime? ChequeDate { get; set; }

        public bool IsCancelled { get; set; }

        public DateTime? CancellationDate { get; set; }
        public string? CancellationReason { get; set; }

        public string LastUpdatedBy { get; set; }
        public DateTime? LastUpdatedDate { get; set; }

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

        
        public Enquiry? Enquiry { get; set; }

        public List<Allotee> Allotees { get; set; } = new();

        private readonly List<Customer> _customers = new();
        public IReadOnlyCollection<Customer> Customers => _customers.AsReadOnly();
        public void AddCustomer(Customer customer) => _customers.Add(customer);
        public HomeLoanDetails? HomeLoanDetails { get; set; }



    }
}
