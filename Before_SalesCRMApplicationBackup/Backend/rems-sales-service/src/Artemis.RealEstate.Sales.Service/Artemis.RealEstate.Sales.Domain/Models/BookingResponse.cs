using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Models
{
    public class BookingResponse
    {
        public long BookingId { get; set; }
        public List<long> CustomerIds { get; set; } = new();

    }
}
