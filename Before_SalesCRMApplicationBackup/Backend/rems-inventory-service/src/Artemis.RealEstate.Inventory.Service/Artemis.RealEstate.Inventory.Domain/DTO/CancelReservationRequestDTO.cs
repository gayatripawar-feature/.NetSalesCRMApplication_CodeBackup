using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class CancelReservationRequestDTO
    {
        public bool IsCancelled { get; set; } = true;
        public long BookingId { get; set; }
        public string LastUpdatedBy { get; set; }
    }
}
