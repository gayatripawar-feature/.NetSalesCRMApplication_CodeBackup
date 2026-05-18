using Artemis.RealEstate.Inventory.Domain.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Exceptions
{
    public class InvalidBookingException : DomainException
    {
        public InvalidBookingException(string message, Exception innerException) : base(message,innerException) { }
    }
}
