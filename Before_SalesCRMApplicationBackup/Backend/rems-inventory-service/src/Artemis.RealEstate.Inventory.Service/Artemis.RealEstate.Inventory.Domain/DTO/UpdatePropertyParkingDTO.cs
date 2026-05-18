using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdatePropertyParkingDTO
    {
        public long Id { get; set; }
        public int PropertyId { get; set; }
        public string ParkingType { get; set; }
        public bool IsActive { get; set; }
        public string ParkingSlot { get; set; }
        public string Dimensions { get; set; }
        public string Status { get; set; }
        public string Description { get; set; }
    }
}
