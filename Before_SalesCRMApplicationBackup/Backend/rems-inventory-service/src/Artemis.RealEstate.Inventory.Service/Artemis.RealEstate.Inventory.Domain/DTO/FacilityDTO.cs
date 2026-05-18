using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class FacilityDTO
    {
        public int Id { get; set; }

        public string FacilityName { get; set; } = string.Empty;

        public string? Description { get; set; }

        public decimal? Area { get; set; }

        public string? Facing { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }
    }
}
