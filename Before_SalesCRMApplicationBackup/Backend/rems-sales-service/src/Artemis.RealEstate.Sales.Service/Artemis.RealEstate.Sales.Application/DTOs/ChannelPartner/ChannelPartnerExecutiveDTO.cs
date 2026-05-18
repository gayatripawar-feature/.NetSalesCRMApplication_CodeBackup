using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner
{
    public class ChannelPartnerExecutiveDTO
    {
        public long Id { get; set; }
        public long FirmId { get; set; }
        public string ExecutiveName { get; set; }
        public string Designation { get; set; }
        public long Phone { get; set; }
        public string Email { get; set; }
        public string Zone { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
