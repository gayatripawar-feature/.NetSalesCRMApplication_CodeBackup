using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Allotee
    {
        public long Id { get; set; }
        public long BookingId { get; set; }
        public long CustomerId { get; set; }
        public int AlloteeTypeId { get; set; }
        public bool IsActive { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }

        public Booking Booking { get; set; }
        public Customer Customer { get; set; }
        public AlloteeType AlloteeType { get; set; }
    }

}
