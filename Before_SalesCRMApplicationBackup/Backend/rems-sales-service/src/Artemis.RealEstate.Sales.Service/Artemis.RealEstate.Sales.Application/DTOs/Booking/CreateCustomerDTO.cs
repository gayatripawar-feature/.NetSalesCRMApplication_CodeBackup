using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class CreateCustomerDTO
    {
        public string FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string LastName { get; set; }

        public DateTime DateOfBirth { get; set; }

        public string PanNo { get; set; }
        public string AadharNo { get; set; }

        public long Phone { get; set; }
        public long? AlternateNo { get; set; }
        public long? Whatsapp { get; set; }

        public string? Email { get; set; }
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }

        public int? PinCode { get; set; }
        public string? Occupation { get; set; }

        public bool? IsActive { get; set; }

        public string LastUpdatedBy { get; set; }

        public string AlloteeTypeName { get; set; }
    }
}
