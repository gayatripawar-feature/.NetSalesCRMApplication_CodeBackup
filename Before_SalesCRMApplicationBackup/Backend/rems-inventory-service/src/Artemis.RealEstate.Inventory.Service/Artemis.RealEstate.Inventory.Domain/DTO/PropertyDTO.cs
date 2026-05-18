using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class PropertyDTO
    {

        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Type { get; set; } = string.Empty;

        public int? TotalParkingSlots { get; set; }

        public int? TotalReservedSlots { get; set; }
        public string? Location { get; set; }

        public decimal? TotalArea { get; set; }

        public string? Status { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public decimal LoadingFactor { get; set; }

        public bool? IsActive { get; set; }

        public List<FacilityDTO> PropertyFacilities { get; set; } = new();

        public List<PropertyParkingDTO> PropertyParkings { get; set; } = new();

        public List<PropertySectionDTO> PropertySections { get; set; } = new();

    }
}

