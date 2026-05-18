using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs
{
    public class AgreementCalculationDTO
    {
        public decimal AgreementCost { get; set; }
        public decimal StampDuty { get; set; }
        public decimal RegistrationFee { get; set; }
        public decimal GSTAmount { get; set; }
    }
}
