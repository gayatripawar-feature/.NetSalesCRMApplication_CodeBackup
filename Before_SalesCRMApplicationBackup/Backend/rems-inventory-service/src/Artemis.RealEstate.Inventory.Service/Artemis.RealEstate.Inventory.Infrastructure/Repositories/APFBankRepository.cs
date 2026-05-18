using Artemis.RealEstate.Inventory.Domain.DTO;
using Artemis.RealEstate.Inventory.Domain.Models;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using Artemis.RealEstate.Inventory.Infrastructure.Persistence.Context;
using Azure;
using Microsoft.EntityFrameworkCore;

namespace Artemis.RealEstate.Inventory.Infrastructure.Repositories
{
    public class APFBankRepository : IAPFBankRepository
    {
        private readonly InventoryDbContext _context;
        public APFBankRepository(InventoryDbContext context)
        {
            _context = context;
        }

        public async Task<APFBankDTO> AddAPFBankAsync(CreateAPFBanksDTO apfBankRequest)
        {
            var entity = new APFBanks
            {
                Name = apfBankRequest.Name,
                Branch = apfBankRequest.Branch,
                IFSCCode = apfBankRequest.IFSCCode,
                Address = apfBankRequest.Address,
                IsActive = apfBankRequest.IsActive,
                LastUpdatedDate = DateTime.UtcNow
            };

            _context.APFBanks.Add(entity);
            await _context.SaveChangesAsync();

            if (apfBankRequest.Bankers != null && apfBankRequest.Bankers.Any())
            {
                var bankerEntities = apfBankRequest.Bankers.Select(c => new APFBankers
                {
                    BankerName = c.BankerName,
                    MobileNo = c.MobileNo,
                    BankId = entity.Id,
                    IsActive = c.IsActive,
                    LastUpdatedDate = DateTime.UtcNow
                }).ToList();

                _context.APFBankers.AddRange(bankerEntities);
                await _context.SaveChangesAsync();
            }

            var apfBank = await _context.APFBanks
                .AsNoTracking()
                .Where(x => x.Id == entity.Id)
                .Select(bank => new APFBankDTO
                {
                    Id = bank.Id,
                    Name = bank.Name,
                    Branch = bank.Branch,
                    IFSCCode = bank.IFSCCode,
                    Address = bank.Address,
                    IsActive = bank.IsActive,
                    LastUpdatedDate = bank.LastUpdatedDate,

                    Bankers = _context.APFBankers
                        .Where(b => b.BankId == bank.Id)
                        .Select(b => new APFBankerDTO
                        {
                            Id = b.Id,
                            BankerName = b.BankerName,
                            MobileNo = b.MobileNo,
                            BankId = b.BankId,
                            IsActive = b.IsActive
                        }).ToList(),

                    DocumentUrl = _context.APFBankDocuments
                        .Where(d => d.BankId == bank.Id)
                        .Select(d => d.DocumentUrl)
                        .FirstOrDefault()

                })
                .FirstOrDefaultAsync();

            return apfBank;
        }

        public async Task<(IEnumerable<APFBankDTO>, int count)> GetAPFBankAsync(string? search, int page, int pagesize)
        {
            var query = _context.APFBanks
                .AsNoTracking()
                .AsQueryable();

            // ✅ Apply Search
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.Name.Contains(search) ||
                    x.Branch.Contains(search) ||
                    x.IFSCCode.Contains(search) ||
                    x.Address.Contains(search)
                );
            }

            // ✅ Get total count BEFORE pagination
            var totalCount = await query.CountAsync();

            var apfBanks = await query
                .OrderBy(x => x.Id)
                .Skip((page - 1) * pagesize)
                .Take(pagesize)
                .Select(bank => new APFBankDTO
                {
                    Id = bank.Id,
                    Name = bank.Name,
                    Branch = bank.Branch,
                    IFSCCode = bank.IFSCCode,
                    Address = bank.Address,
                    IsActive = bank.IsActive,
                    LastUpdatedDate = bank.LastUpdatedDate,

                    Bankers = bank.Bankers
                        .Where(b => b.IsActive)
                        .Select(b => new APFBankerDTO
                        {
                            Id = b.Id,
                            BankerName = b.BankerName,
                            MobileNo = b.MobileNo,
                            BankId = b.BankId,
                            IsActive = b.IsActive
                        }).ToList(),

                    DocumentUrl = _context.APFBankDocuments
                        .Where(d => d.BankId == bank.Id)
                        .Select(d => d.DocumentUrl)
                        .FirstOrDefault()
                })
                .ToListAsync();

            return (apfBanks, totalCount);
        }

        public async Task<long> UpdateAPFBankAsync(UpdateAPFBankDTO apfBankRequest)
        {
            var entity = await _context.APFBanks
                .FirstOrDefaultAsync(x => x.Id == apfBankRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.Name = apfBankRequest.Name;
            entity.Branch = apfBankRequest.Branch;
            entity.IFSCCode = apfBankRequest.IFSCCode;
            entity.Address = apfBankRequest.Address;
            entity.IsActive = apfBankRequest.IsActive;

            await _context.SaveChangesAsync();

            foreach (var c in apfBankRequest.Bankers)
            {
                if(c.Id == 0)
                {
                    var banker_entity = new APFBankers
                    {
                        BankerName = c.BankerName,
                        MobileNo = c.MobileNo,
                        BankId = entity.Id,
                        IsActive = c.IsActive,
                        LastUpdatedDate = DateTime.UtcNow
                    };

                    _context.APFBankers.Add(banker_entity);
                    await _context.SaveChangesAsync();
                } else
                {
                    var banker_entity = await _context.APFBankers
                        .FirstOrDefaultAsync(x => x.Id == c.Id);

                            if (entity == null)
                                throw new Exception("Property not found");

                            banker_entity.BankerName = c.BankerName;
                            banker_entity.MobileNo = c.MobileNo;
                            banker_entity.BankId = c.BankId;
                            banker_entity.IsActive = c.IsActive;

                            await _context.SaveChangesAsync();
                }
            }

            return entity.Id;
        }

        public async Task<bool> SoftDeleteAPFBankAsync(long bankId, CancellationToken ct = default)
        {
            var entity = await _context.APFBanks.FirstOrDefaultAsync(x => x.Id == bankId);

            if (entity == null)
                return false;

            entity.IsActive = false;

            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<long> AddAPFBankerAsync(CreateAPFBankerDTO apfBankerRequest)
        {
            var entity = new APFBankers
            {
                BankerName = apfBankerRequest.BankerName,
                MobileNo = apfBankerRequest.MobileNo,
                BankId = apfBankerRequest.BankId,
                IsActive = apfBankerRequest.IsActive,
                LastUpdatedDate = DateTime.UtcNow
            };

            _context.APFBankers.Add(entity);
            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<IEnumerable<APFBankerDTO>> GetBankerAsync(int bankId, int page, int pagesize)
        {
            var bankers = await _context.APFBankers
                                        .AsNoTracking()
                                        .Where(x => x.BankId == bankId)
                                        .OrderBy(x => x.Id)
                                        .Skip((page - 1) * pagesize)
                                        .Take(pagesize)
                                        .Select(x => new APFBankerDTO()
                                        {
                                            Id = x.Id,
                                            BankerName = x.BankerName,
                                            MobileNo = x.MobileNo,
                                            BankId = x.BankId,
                                            IsActive = x.IsActive
                                        })
                                        .ToListAsync();

            return bankers;
        }

        public async Task<long> UpdateAPFBankerAsync(UpdateAPFBankerDTO apfBankerRequest)
        {
            var entity = await _context.APFBankers
                .FirstOrDefaultAsync(x => x.Id == apfBankerRequest.Id);

            if (entity == null)
                throw new Exception("Property not found");

            entity.BankerName = apfBankerRequest.BankerName;
            entity.MobileNo = apfBankerRequest.MobileNo;
            entity.BankId = apfBankerRequest.BankId;
            entity.IsActive = apfBankerRequest.IsActive;

            await _context.SaveChangesAsync();

            return entity.Id;
        }

        public async Task<bool> SoftDeleteBankerAsync(long bankerId, CancellationToken ct = default)
        {
            var entity = await _context.APFBankers.FirstOrDefaultAsync(x => x.Id == bankerId);

            if (entity == null)
                return false;

            entity.IsActive = false;

            await _context.SaveChangesAsync();

            return true;
        }
    }
}
