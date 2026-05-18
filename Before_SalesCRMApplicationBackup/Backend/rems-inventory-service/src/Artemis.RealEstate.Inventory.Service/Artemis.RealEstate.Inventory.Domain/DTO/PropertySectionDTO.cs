using Artemis.RealEstate.Inventory.Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class PropertySectionDTO
    {
        public int SectionId { get; set; }

        public string SectionName { get; set; } = string.Empty;

        public int? Floors { get; set; }

        public string? Status { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }

        public List<UnitDTO> Units { get; set; } = new();
    }
}
