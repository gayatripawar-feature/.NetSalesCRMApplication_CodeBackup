using Artemis.RealEstate.Inventory.Domain.DTO;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public interface IAPFBankService
    {
        Task<APFBankDTO> AddAPFBankAsync(CreateAPFBanksDTO apfBankRequest);
        Task<(IEnumerable<APFBankDTO>, int count)> GetAPFBankAsync(string? search, int page, int pagesize);
        Task<long> UpdateAPFBankAsync(UpdateAPFBankDTO apfBankRequest);
        Task<bool> SoftDeleteAPFBankAsync(long bankId, CancellationToken ct = default);
        Task<long> AddAPFBankerAsync(CreateAPFBankerDTO apfBanker);
        Task<IEnumerable<APFBankerDTO>> GetBankerAsync(int bankId, int page, int pagesize);
        Task<long> UpdateAPFBankerAsync(UpdateAPFBankerDTO apfBanker);
        Task<bool> SoftDeleteBankerAsync(long bankerId, CancellationToken ct = default);
    }
}
