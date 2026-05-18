using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using AutoMapper;

namespace Artemis.RealEstate.Inventory.Domain.Services
{
    public class APFBankService : IAPFBankService
    {
        private readonly IAPFBankRepository _apfBankRepository;
        private readonly IMapper _mapper;

        public APFBankService(IAPFBankRepository apfBankRepository, IMapper mapper)
        {
            _apfBankRepository = apfBankRepository;
            _mapper = mapper;
        }

        public async Task<APFBankDTO> AddAPFBankAsync(CreateAPFBanksDTO apfBankRequest)
        {
            return await _apfBankRepository.AddAPFBankAsync(apfBankRequest);
        }

        public async Task<(IEnumerable<APFBankDTO>, int count)> GetAPFBankAsync(string? search, int page, int pagesize)
        {
            return await _apfBankRepository.GetAPFBankAsync(search, page, pagesize);
        }

        public async Task<long> UpdateAPFBankAsync(UpdateAPFBankDTO apfBankRequest)
        {
            return await _apfBankRepository.UpdateAPFBankAsync(apfBankRequest);
        }

        public async Task<bool> SoftDeleteAPFBankAsync(long bankId, CancellationToken ct = default)
        {
            return await _apfBankRepository.SoftDeleteAPFBankAsync(bankId);
        }

        public async Task<long> AddAPFBankerAsync(CreateAPFBankerDTO apfBankerRequest)
        {
            return await _apfBankRepository.AddAPFBankerAsync(apfBankerRequest);
        }

        public async Task<IEnumerable<APFBankerDTO>> GetBankerAsync(int bankId, int page, int pagesize)
        {
            return await _apfBankRepository.GetBankerAsync(bankId, page, pagesize);
        }

        public async Task<long> UpdateAPFBankerAsync(UpdateAPFBankerDTO apfBankerRequest)
        {
            return await _apfBankRepository.UpdateAPFBankerAsync(apfBankerRequest);
        }

        public async Task<bool> SoftDeleteBankerAsync(long bankerId, CancellationToken ct = default)
        {
            return await _apfBankRepository.SoftDeleteBankerAsync(bankerId);
        }
    }
}
