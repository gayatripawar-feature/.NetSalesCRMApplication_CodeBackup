using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class AgreementChecklist
    {
        public long Id { get; set; }
        public long AgreementId { get; set; }
        public long ChecklistId { get; set; }
        public bool IsCompleted { get; set; }
    }
}
