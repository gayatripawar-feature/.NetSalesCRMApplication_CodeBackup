using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class UnitDTO
    {
        public int UnitId { get; set; }

        public string UnitNumber { get; set; } = null!;

        public int? FloorNumber { get; set; }

        public string UnitConfiguration { get; set; } = null!;

        public string UnitType { get; set; } = null!;

        public int? Bedrooms { get; set; }

        public int? Bathrooms { get; set; }

        public decimal? CarpetArea { get; set; }

        public decimal? BuiltUpArea { get; set; }

        public decimal? SuperBuiltUpArea { get; set; }

        public string? Dimensions { get; set; }

        public string Status { get; set; } = null!;

        public decimal? Price { get; set; }

        public DateOnly? PossessionDate { get; set; } = null;

        public DateTime CreatedDate { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }

        public List<FacilityDTO> Facilities { get; set; } = new List<FacilityDTO>();

        public UnitParkingDTO? UnitParking { get; set; }
    }
}
