using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.Utilities
{
    public static class InventoryErrorMessage
    {
        public const string UnitAlreadyReserved = "UNIT_ALREADY_RESERVED";
        public const string ParkingAlreadyReserved = "PARKING_ALREADY_RESERVED";
        public const string InvalidParking = "INVALID_PARKING";
        public const string InvalidUnit = "INVALID_UNIT";
        public const string InvalidBooking = "INVALID_BOOKING";
    }
}
