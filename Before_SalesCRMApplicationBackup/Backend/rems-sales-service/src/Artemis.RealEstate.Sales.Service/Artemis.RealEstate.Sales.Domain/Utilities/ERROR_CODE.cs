using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Utilities
{
    public enum ERROR_CODE
    {
        BK_CUSTOMER_REQUIRED,
        BK_INVALID_ALLOTEE_TYPE,
        BK_ALLOTEE_REQUIRED,
        BK_MULTIPLE_ALLOTEE_NOT_ALLOWED,
        BK_DUPLICATE_CUSTOMER_INPUT,
        BK_PAN_AADHAR_MISMATCH,
        BK_UNIT_ALREADY_BOOKED,
        BK_ENQUIRY_ALREADY_BOOKED,
        BK_BOOKING_NOT_FOUND
    }
}
