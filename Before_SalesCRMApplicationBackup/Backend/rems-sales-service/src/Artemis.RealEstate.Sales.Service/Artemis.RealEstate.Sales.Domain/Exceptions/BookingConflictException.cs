using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Exceptions
{
    public class BookingConflictException : DomainException
    {
        public BookingConflictException(string message, Exception innerException) : base(message, innerException)
        {
        }
    }
}
