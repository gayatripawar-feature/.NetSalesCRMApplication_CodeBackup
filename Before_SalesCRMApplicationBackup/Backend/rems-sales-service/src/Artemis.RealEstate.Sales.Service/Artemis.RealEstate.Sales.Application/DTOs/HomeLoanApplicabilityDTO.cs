using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs
{
    public class HomeLoanApplicabilityDTO
    {
        public int? Id { get; set; }
        public int? UnitId { get; set; }
        public int? BankId { get; set; }
        public int? BankerId { get; set; }
        public decimal? LoanAccountNo { get; set; }
        public decimal? LoanAmount { get; set; }
        public bool? HardCopyCollected { get; set; }
        public string SanctionLetterUrl { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
