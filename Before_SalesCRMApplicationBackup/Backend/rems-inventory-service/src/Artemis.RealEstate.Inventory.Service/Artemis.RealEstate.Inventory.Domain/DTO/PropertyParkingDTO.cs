using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class PropertyParkingDTO
    {
        public int Id { get; set; }
        public int PropertyId { get; set; }
        public string? ParkingType { get; set; }
        public string ParkingSlot { get; set; } = string.Empty;
        public string Dimensions { get; set; } = string.Empty ;
        public string Status { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }
    }
}
