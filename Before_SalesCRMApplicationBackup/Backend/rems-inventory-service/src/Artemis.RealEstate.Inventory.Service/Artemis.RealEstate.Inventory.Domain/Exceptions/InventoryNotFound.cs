using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Exceptions
{
    public class InventoryNotFound : DomainException
    {
        public InventoryNotFound(string message, Exception innerException) : base(message, innerException) { }
    }
}
