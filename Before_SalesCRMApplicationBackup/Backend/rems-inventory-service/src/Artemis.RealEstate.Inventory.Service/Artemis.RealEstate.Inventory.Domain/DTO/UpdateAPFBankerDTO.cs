using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdateAPFBankerDTO
    {
        public long Id { get; set; }
        public string BankerName { get; set; }
        public string MobileNo { get; set; }
        public int BankId { get; set; }
        public bool IsActive { get; set; }
    }
}
