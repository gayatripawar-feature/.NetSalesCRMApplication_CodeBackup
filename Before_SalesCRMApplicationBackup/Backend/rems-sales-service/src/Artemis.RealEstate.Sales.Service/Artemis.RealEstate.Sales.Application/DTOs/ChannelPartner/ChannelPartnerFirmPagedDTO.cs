

namespace Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner
{
     public class ChannelPartnerFirmPagedDTO
    {
        public int TotalRecords { get; set; }

        public IEnumerable<ChannelPartnerFirmDTO> PagedRecords { get; set; } = new List<ChannelPartnerFirmDTO>();

    }
}
