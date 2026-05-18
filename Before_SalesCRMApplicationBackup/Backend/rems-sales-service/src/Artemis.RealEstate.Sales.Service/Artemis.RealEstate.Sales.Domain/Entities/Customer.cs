using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Customer
    {
        public long Id { get; set; }
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        public string LastName { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string PanNo { get; set; }
        public string AadharNo { get; set; }
        public long Phone { get; set; }
        public long? AlternateNo { get; set; }
        public long? Whatsapp { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public int? PinCode { get; set; }
        public string Occupation { get; set; }
        public bool IsActive { get; set; }
        public string LastUpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }
        public string AlloteeTypeName { get; set; }
        public List<Document> Documents { get; set; } = new();

    }
}
