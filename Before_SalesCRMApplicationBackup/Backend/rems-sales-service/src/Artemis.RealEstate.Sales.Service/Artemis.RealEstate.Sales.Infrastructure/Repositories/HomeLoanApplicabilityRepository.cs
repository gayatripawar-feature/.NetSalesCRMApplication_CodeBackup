using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Dapper;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class HomeLoanApplicabilityRepository : IHomeLoanApplicabilityRepository
    {
        private readonly IDbConnection _dbConnection;
        public HomeLoanApplicabilityRepository(IDbConnection dbConnection) => _dbConnection = dbConnection;

        public async Task<long> AddOrUpdateAsync(HomeLoanApplicability homeLoanApplicability)
        {
            using (var con = _dbConnection)
            {
                if (con.State != ConnectionState.Open)
                    con.Open();

                long homeLoanApplicabilityId;
                if (homeLoanApplicability.Id == null || homeLoanApplicability.Id == 0)
                {
                    const string sql = @"
                        INSERT INTO [Sales].[HomeLoanManagement]
                        (UnitId, BankId, BankerId, LoanAccountNo, LoanAmount, HardCopyCollected, SanctionLetterUrl)
                        VALUES
                        (@UnitId, @BankId, @BankerId, @LoanAccountNo, @LoanAmount, @HardCopyCollected, @SanctionLetterUrl);
                        SELECT CAST(SCOPE_IDENTITY() AS INT);";

                    homeLoanApplicabilityId = await _dbConnection.ExecuteScalarAsync<long>(
                        new CommandDefinition(sql, homeLoanApplicability, cancellationToken: default));
                } else
                {
                    const string sql = @"
                                UPDATE [Sales].[HomeLoanManagement]
                                SET
                                    UnitId = @UnitId,
                                    BankId = @BankId,
                                    BankerId = @BankerId,
                                    LoanAccountNo = @LoanAccountNo,
                                    LoanAmount = @LoanAmount,
                                    HardCopyCollected = @HardCopyCollected,
                                    SanctionLetterUrl = @SanctionLetterUrl
                                WHERE Id = @Id;";

                    var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, homeLoanApplicability, cancellationToken: default));
                    homeLoanApplicabilityId = (long)homeLoanApplicability.Id;
                }

                con.Close();

                return homeLoanApplicabilityId;
            }
        }

        public async Task<HomeLoanApplicability> GetByIdAsync(long unitId)
        {
            const string sql = @"
                            SELECT *
                            FROM [Sales].[HomeLoanManagement]
                            WHERE unitId = @Id
                            ORDER BY LastUpdatedDate DESC, Id DESC;";

            _dbConnection.Open();

            var result = await _dbConnection.QueryFirstOrDefaultAsync<HomeLoanApplicability>(
                sql,
                new { Id = unitId },
                commandTimeout: 60
            );

            _dbConnection.Close();

            return result;
        }

    }
}
