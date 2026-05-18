

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class ChannelPartnerFirm
    {
        public long Id { get; set; }
        public string FirmName { get; set;}
        public long Phone { get; set;}
        public string Email { get; set;}
        public string RERANO { get; set;}
        public string WebsiteAddress { get; set; }
        public string PANNo { get; set; }
        public string GSTNo { get; set; }
        public string Address { get; set;}
        public string PinCode { get; set; }
        public  string Location { get; set; }
        public string City { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime LastUpdatedDate { get; set; }

        public ICollection<ChannelPartnerExecutive> Executives { get; set; }

       
    }
}
