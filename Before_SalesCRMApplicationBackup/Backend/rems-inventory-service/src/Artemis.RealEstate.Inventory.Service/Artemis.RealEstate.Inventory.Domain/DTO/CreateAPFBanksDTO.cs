using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class CreateAPFBanksDTO
    {
        public string Name { get; set; }
        public string Branch { get; set; }
        public string IFSCCode { get; set; }
        public string Address { get; set; }
        public bool IsActive { get; set; }
        public List<CreateAPFBankerDTO> Bankers { get; set; } = new();
    }
}
