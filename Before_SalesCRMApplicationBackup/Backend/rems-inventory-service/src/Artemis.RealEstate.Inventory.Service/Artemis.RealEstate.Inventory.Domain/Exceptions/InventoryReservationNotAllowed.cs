using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Exceptions
{
    public class InventoryReservationNotAllowed : DomainException
    {
        public InventoryReservationNotAllowed(string message, Exception innerException) : base(message, innerException) { }

    }
}
