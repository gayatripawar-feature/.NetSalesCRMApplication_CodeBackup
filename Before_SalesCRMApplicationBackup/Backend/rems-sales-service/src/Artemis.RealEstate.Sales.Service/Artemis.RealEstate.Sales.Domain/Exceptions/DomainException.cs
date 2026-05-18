using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Exceptions
{
    public class DomainException : Exception
    {
        protected DomainException(string message, Exception innerException) : base(message,innerException) { }
    }
}
