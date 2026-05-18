using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class AlloteeDTO
    {
        public long Id { get; set; }
        public AlloteeTypeDTO? AlloteeType { get; set; }
        public CustomerDTO? Customer { get; set; }

    }
}
