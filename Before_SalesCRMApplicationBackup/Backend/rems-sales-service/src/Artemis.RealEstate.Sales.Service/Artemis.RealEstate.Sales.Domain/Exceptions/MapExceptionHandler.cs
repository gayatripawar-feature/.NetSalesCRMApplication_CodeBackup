using Artemis.RealEstate.Sales.Domain.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.ExceptionServices;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Exceptions
{
    public class MapExceptionHandler : IMapExceptionHandler
    {
        public Exception map(Exception ex)
        {
            var prefix = SqlErrorPrefixes.Booking_Error;

            if (!ex.Message.StartsWith(prefix))
            {
                ExceptionDispatchInfo.Capture(ex).Throw();
            }

            var errorCode = ex.Message.Replace(prefix, "").Trim();

            if (Enum.TryParse<ERROR_CODE>(errorCode, out var parseCode))
            {
                switch (parseCode)
                {
                    case ERROR_CODE.BK_CUSTOMER_REQUIRED:
                    case ERROR_CODE.BK_INVALID_ALLOTEE_TYPE:
                    case ERROR_CODE.BK_ALLOTEE_REQUIRED:
                    case ERROR_CODE.BK_MULTIPLE_ALLOTEE_NOT_ALLOWED:
                    case ERROR_CODE.BK_DUPLICATE_CUSTOMER_INPUT:
                    case ERROR_CODE.BK_PAN_AADHAR_MISMATCH:
                        return new BookingValidationException(errorCode, ex);

                    case ERROR_CODE.BK_UNIT_ALREADY_BOOKED:
                    case ERROR_CODE.BK_ENQUIRY_ALREADY_BOOKED:
                        return new BookingConflictException(errorCode, ex);

                    case ERROR_CODE.BK_BOOKING_NOT_FOUND:
                        return new BookingNotFoundException(errorCode, ex);

                    default:
                        ExceptionDispatchInfo.Capture(ex).Throw();
                        break;
                }
            }

            return ex;

        }
    }
}
