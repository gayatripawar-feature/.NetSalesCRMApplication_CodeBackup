using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
    public class UpdateAgreementChecklistDTO
    {
        public long ChecklistId { get; set; }
        public bool IsCompleted { get; set; }
    }
}
