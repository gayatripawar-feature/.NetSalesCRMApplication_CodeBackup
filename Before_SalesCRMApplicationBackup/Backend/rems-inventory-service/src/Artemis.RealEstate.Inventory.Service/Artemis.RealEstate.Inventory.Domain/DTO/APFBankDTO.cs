namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class APFBankDTO
    {

        public int Id { get; set; }

        public string Name { get; set; }

        public string Branch { get; set; }

        public string IFSCCode { get; set; }

        public string Address { get; set; }

        public bool? IsActive { get; set; }

        public DateTime LastUpdatedDate { get; set; }

        public List<APFBankerDTO> Bankers { get; set; } = new();

        public string? DocumentUrl { get; set; }
    }
}

