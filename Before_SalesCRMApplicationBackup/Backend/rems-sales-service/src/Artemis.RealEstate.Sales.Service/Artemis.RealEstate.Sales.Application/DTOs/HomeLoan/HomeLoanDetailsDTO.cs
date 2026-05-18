using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.HomeLoan
{
    public class HomeLoanDetailsDTO
    {
        public decimal? LoanAccountNo { get; set; }
        public decimal? LoanAmount { get; set; }
        public string? SanctionLetterUrl { get; set; }
        public string? BankName { get; set; }
        public string? BankerName { get; set; }
        public string? BankerMobileNo { get; set; }
    }
}
