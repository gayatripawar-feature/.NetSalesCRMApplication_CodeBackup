using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdateUnitDTO
    {
        public long Id { get; set; }
        public int PropertyId { get; set; }
        public int PropertySectionId { get; set; }
        public string UnitNumber { get; set; }
        public int FloorNumber { get; set; }
        public string UnitType { get; set; }
        public int Bedrooms { get; set; }
        public int Bathrooms { get; set; }
        public long CarpetArea { get; set; }
        public long BuiltUpArea { get; set; }
        public long SuperBuiltUpArea { get; set; }
        public string Dimensions { get; set; }
        public string Status { get; set; }
        public long Price { get; set; }
        public DateOnly PossessionDate { get; set; }
        public bool IsActive { get; set; }
    }
}
