
using Artemis.RealEstate.Sales.Application.DTOs.ChannelPartner;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public interface IChannelPartnerService
    {
        Task<long> AddAsync(CreateChannelPartnerFirmDTO channelPartnerFirm);

        Task<long> UpdateAsync(UpdateChannelPartnerFirmDTO channelPartnerFirm);

        Task<ChannelPartnerFirmPagedDTO> GetAllAsync(string? search = null, DateTime? fromDate = null,
                                                     DateTime? toDate = null, int page = 1,
                                                     int pageSize = 50, CancellationToken ct = default);

        Task<ChannelPartnerFirmDTO> GetByIdAsync(long firmId, CancellationToken ct = default);

        Task<bool> SoftDeleteAsync(long firmId, CancellationToken ct = default);


        Task<long> AddExecutiveAsync(CreateChannelPartnerExecutiveDTO channelPartnerExecutive);

        Task<long> UpdateExecutiveAsync(UpdateChannelPartnerExecutiveDTO channelPartnerExecutive);

        Task<bool> SoftDeleteExecutivesAsync(long firmId, long executiveId, CancellationToken ct = default);
    }
}
