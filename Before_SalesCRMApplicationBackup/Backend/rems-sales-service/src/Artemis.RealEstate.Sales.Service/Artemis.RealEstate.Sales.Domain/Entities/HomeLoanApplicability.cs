using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class HomeLoanApplicability
    {
        public int? Id { get; set; }
        public int? UnitId { get; set; }
        public int? BankId { get; set; }
        public int? BankerId { get; set; }
        public decimal? LoanAccountNo { get; set; }
        public decimal? LoanAmount { get; set; }
        public bool? HardCopyCollected { get; set; }
        public string SanctionLetterUrl { get; set; }

    }
}
