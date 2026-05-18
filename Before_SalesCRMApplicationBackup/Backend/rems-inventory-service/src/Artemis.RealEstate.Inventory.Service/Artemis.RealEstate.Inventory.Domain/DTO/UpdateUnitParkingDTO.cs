using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UpdateUnitParkingDTO
    {
        public long Id { get; set; }
        public int UnitId { get; set; }
        public string ParkingNumber { get; set; }
        public string ParkingType { get; set; }
        public long Area { get; set; }
        public bool IsReserved { get; set; }
        public bool IsActive { get; set; }
    }
}
