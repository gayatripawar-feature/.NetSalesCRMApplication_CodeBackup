

namespace Artemis.RealEstate.Sales.Application.DTOs.Agreement
{
    public class BookingDTO
    {
        public long BookingId { get; set; }
        public DateTime? BookingDate { get; set; }
        public decimal? AgreementValue { get; set; }
        public decimal? Rate { get; set; }
       
        public string? AllotteeName { get; set; }
        public string? CoAllotteeName { get; set; }
        public string? Email { get; set; }
        public long? Phone { get; set; }
        public ParkingDTO? Parking { get; set; }
    }
}
