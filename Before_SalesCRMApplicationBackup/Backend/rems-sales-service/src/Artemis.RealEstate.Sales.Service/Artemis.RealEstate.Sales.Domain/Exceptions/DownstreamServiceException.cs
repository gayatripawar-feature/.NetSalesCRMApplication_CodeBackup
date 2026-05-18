using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Exceptions
{
    public class DownstreamServiceException : Exception
    {
        public int StatusCode { get; set; }
        public string ServiceName { get; set; }

        public DownstreamServiceException(string serviceName, string message, int statusCode, Exception innerException) : base(message, innerException)
        {
            StatusCode = statusCode;
            ServiceName = serviceName;
        }

    }
}
