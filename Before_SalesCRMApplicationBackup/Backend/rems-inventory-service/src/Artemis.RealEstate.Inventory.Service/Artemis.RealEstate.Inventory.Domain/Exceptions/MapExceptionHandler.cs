using Artemis.RealEstate.Inventory.Domain.Utilities;
using System;
using System.Collections.Generic;
using System.ComponentModel.Design.Serialization;
using System.Data.SqlTypes;
using System.Linq;
using System.Linq.Expressions;
using System.Runtime.ExceptionServices;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Exceptions
{
    public class MapExceptionHandler : IMapExceptionHandler
    {
        public Exception map(Exception ex)
        {
            const string prefix = SqlErrorPrefixes.Inventory;

            if (!ex.Message.StartsWith(prefix))
            {
                ExceptionDispatchInfo.Capture(ex).Throw();
            }

            var message = ex.Message.Replace(prefix, "").Trim();

            switch (message)
            {
                case InventoryErrorMessage.InvalidUnit:
                    return new InventoryNotFound(message, ex);
                case InventoryErrorMessage.InvalidParking:
                    return new InventoryNotFound(message, ex);
                case InventoryErrorMessage.UnitAlreadyReserved:
                    return new InventoryReservationNotAllowed(message,ex);
                case InventoryErrorMessage.ParkingAlreadyReserved:
                    return new InventoryReservationNotAllowed(message,ex);
                case InventoryErrorMessage.InvalidBooking:
                    return new InvalidBookingException(message,ex);
                default:
                    ExceptionDispatchInfo.Capture(ex).Throw();
                    return null;
            }
        }
    }
    
}
