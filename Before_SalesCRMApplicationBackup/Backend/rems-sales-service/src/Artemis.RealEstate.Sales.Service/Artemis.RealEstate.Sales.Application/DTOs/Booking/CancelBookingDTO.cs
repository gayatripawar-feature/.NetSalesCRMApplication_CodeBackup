using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class CancelBookingDTO
    {
        public long PropertyId { get; set; }
        public long BookingId { get; set; }
        public string CancellationReason { get; set; }
        public string LastUpdatedBy { get; set; }
    }
}
