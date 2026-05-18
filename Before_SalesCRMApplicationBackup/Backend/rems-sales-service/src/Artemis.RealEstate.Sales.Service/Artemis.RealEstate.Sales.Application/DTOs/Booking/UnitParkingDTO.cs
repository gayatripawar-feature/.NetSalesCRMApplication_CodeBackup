using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class UnitParkingDTO
    {
        public int ParkingId { get; set; }

        public string? ParkingNumber { get; set; }

        public string? ParkingType { get; set; }

        public string ParkingDimension { get; set; }

        public string Area { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public bool? IsActive { get; set; }

        public string Status { get; set; }
        public string Description { get; set; }
    }
}
