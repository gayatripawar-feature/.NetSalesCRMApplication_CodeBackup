using Artemis.RealEstate.Sales.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class GetPagedAgreementResponse
    {
        public List<AgreementDetails> Agreements { get; set; }
        public int Count { get; set; }
    }
}
