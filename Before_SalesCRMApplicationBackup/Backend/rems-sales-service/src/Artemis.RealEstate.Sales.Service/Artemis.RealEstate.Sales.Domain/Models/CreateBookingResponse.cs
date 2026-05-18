using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class CreateBookingResponse
    {
        public BookingResponse BookingData { get; set; }
        public BookedInventoryResponse BookedInventoryData { get; set; }
    }
}
