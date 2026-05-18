using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdatePropertySectionDTO
    {
        public long Id { get; set; }
        public int PropertyId { get; set; }
        public string SectionName { get; set; }
        public int Floors { get; set; }
        public string Status { get; set; }
        public bool IsActive { get; set; }
    }
}
