using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Leads
{
    public class ReactivatedLeadDTO
    {
        public long LeadId { get; set; }

        public long ReactivationId { get; set; }

        public string ActivationStatus { get; set; }
        public string RequestedBy { get; set; }
        public string ApprovedBy { get; set; }

    }
}
