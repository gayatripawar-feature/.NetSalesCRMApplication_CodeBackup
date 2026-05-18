using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class FacilityDTO
    {
        public int FacilityId { get; set; }
        public string FacilityName { get; set; }
        public string? Description { get; set; }
        public decimal? Area { get; set; }
        public string? Facing { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}
