using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Repositories;
using LazyCache;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Artemis.RealEstate.Sales.Domain.CacheKeys;
using Dapper;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class LookupRepository : ILookupRepository
    {
        private readonly ILogger _logger;
        private readonly IDbConnection _dbConnection;
        private readonly IAppCache _appCache;
        public LookupRepository(ILogger<LookupRepository> logger, IDbConnection dbConnection, IAppCache appCache)
        {
            _logger = logger;
            _dbConnection = dbConnection;
            _appCache = appCache;
        }
        public async Task<List<Bank>> GetAll()
        {
            List<Bank> banks = null;
            if (!_appCache.TryGetValue<List<Bank>>(CacheKeys.Bank, out var dictBank))
            {
                const string sql = @"
                                    select Id, BankName from [Sales].[Bank];
                                    ";

                using (var dbConnection = _dbConnection)
                {
                    if (dbConnection.State == ConnectionState.Closed)
                        dbConnection.Open();
                    var response = await dbConnection.QueryAsync<Bank>(sql);
                    if (response != null)
                    {
                        banks = response.ToList();
                        _appCache.Add(CacheKeys.Bank, banks, TimeSpan.FromDays(1));
                    }

                }

            }
            else
            {
                banks = dictBank;
            }
            return banks;
        }
    }
}
