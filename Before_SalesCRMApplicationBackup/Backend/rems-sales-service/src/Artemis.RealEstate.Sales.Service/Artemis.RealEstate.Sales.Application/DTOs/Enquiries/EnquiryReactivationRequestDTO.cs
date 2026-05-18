using Artemis.RealEstate.Sales.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Enquiries
{
    public  class EnquiryReactivationRequestDTO
    {
        public long EnquiryId{ get; set; }
        public long Id { get; set; }
        public string ActivationStatus { get; set; }
        public string RequestedBy { get; set; }
        public string ApprovedBy { get; set; }
    }
}
