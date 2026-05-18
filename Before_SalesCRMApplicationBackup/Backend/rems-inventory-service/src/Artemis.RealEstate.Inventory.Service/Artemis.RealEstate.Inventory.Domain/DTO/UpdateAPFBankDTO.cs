using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdateAPFBankDTO
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public string Branch { get; set; }
        public string IFSCCode { get; set; }
        public string Address { get; set; }
        public bool IsActive { get; set; }
        public List<UpdateAPFBankerDTO> Bankers { get; set; } = new();
    }
}
