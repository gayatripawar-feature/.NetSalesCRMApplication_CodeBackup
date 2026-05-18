using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class GetBookingDTO
    {
        public List<BookingDTO> PagedRecords { get; set; }
        public int TotalRecords { get; set; }
    }
}