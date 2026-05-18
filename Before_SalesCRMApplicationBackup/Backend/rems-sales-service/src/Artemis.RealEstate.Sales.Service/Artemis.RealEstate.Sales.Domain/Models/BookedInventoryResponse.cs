using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class BookedInventoryResponse
    {
        public long BookingId { get; set; }
        public int UnitId { get; set; }
        public int? ParkingId { get; set; }
    }
}
