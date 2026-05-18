using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class CreateAPFBankerDTO
    {
        public string BankerName { get; set; }
        public string MobileNo { get; set; }
        public int BankId { get; set; }
        public bool IsActive { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
