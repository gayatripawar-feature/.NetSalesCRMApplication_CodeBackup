using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Entities;

namespace Artemis.RealEstate.Sales.Domain.Repositories
{
    public interface  IChannelPartnerRepository
    {
        Task<long> AddAsync(ChannelPartnerFirm channelPartnerFirm );

        Task<long> UpdateAsync(ChannelPartnerFirm channelPartnerFirm );

        Task<(IEnumerable<ChannelPartnerFirmDetails> ChannelPartner , int TotalCount)> GetAllAsync(string? search = null, DateTime? fromDate = null,
                                                     DateTime? toDate = null, int page = 1,
                                                     int pageSize = 50, CancellationToken ct = default);

        Task<ChannelPartnerFirmDetails> GetByIdAsync(long firmId, CancellationToken ct = default);

        Task<bool> SoftDeleteAsync(long firmId, CancellationToken ct = default);
        Task<long> AddExecutiveAsync(ChannelPartnerExecutive channelPartnerExecutive);

        Task<long> UpdateExecutiveAsync(ChannelPartnerExecutive channelPartnerExecutive );

        Task<bool> SoftDeleteExecutivesAsync(long firmId, long executiveId, CancellationToken ct = default);

    }
}
