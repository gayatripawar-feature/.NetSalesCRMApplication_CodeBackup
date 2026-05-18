using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class CustomerDTO
    {
        public long Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string LastName { get; set; } = string.Empty;
        public DateTime? DateOfBirth { get; set; }
        public string PanNo { get; set; } = string.Empty;
        public string AadharNo { get; set; } = string.Empty;
        public long Phone { get; set; }
        public long? AlternateNo { get; set; }
        public string Email { get; set; } = string.Empty;
        public long? Whatsapp { get; set; }
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public int? PinCode { get; set; }
        public string Occupation { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public string LastUpdatedBy { get; set; } = string.Empty;
        public DateTime LastUpdatedDate { get; set; }

        public List<DocumentDTO> Documents { get; set; } = new();
    }
}
