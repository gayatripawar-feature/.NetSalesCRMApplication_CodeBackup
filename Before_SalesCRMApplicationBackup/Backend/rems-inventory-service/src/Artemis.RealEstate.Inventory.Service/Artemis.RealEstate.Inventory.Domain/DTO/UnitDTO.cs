using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UnitDTO
    {

        public int UnitId { get; set; }

        public string UnitNumber { get; set; } = string.Empty;

        public int? FloorNumber { get; set; }

        public string UnitConfiguration { get; set; } = string.Empty;

        public string UnitType { get; set; } = string.Empty;

        public int? Bedrooms { get; set; }

        public int? Bathrooms { get; set; }

        public decimal? CarpetArea { get; set; }

        public decimal? BuiltUpArea { get; set; }

        public decimal? SuperBuiltUpArea { get; set; }

        public string? Dimensions { get; set; }

        public string Status { get; set; } = string.Empty;

        public decimal? Price { get; set; }

        public string Ownership { get; set; } = string.Empty;

        public DateOnly? PossessionDate { get; set; }

        public DateTime CreatedDate { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }

        public List<FacilityDTO> Facilities { get; set; } = new();

        public UnitParkingDTO? UnitParking { get; set; }

    }
}
