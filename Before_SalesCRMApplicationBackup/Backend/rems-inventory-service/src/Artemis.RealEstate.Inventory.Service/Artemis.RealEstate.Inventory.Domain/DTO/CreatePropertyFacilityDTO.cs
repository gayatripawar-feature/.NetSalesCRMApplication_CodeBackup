using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class CreatePropertyFacilityDTO
    {
        public int PropertyId { get; set; }
        public int FacilityId { get; set; }
        public bool IsActive { get; set; }
    }
}
