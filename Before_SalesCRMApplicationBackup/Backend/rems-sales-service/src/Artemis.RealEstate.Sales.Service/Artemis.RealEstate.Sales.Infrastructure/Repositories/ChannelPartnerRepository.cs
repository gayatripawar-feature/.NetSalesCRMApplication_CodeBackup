

using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Dapper;
using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Security.Cryptography;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class ChannelPartnerRepository : IChannelPartnerRepository
    {
        private readonly IDbConnection _dbConnection;
        public ChannelPartnerRepository(IDbConnection dbConnection) => _dbConnection = dbConnection;


        public async Task<long> AddAsync(ChannelPartnerFirm channelPartnerFirm)
        {
            const string sql = @"
              INSERT INTO [Sales].[ChannelPartnerFirm]
              (FirmName, Phone,Email, RERANO , WebsiteAddress,PANNo ,GSTNo, Address,Pincode ,Location , City)
               VALUES
              (@FirmName ,@Phone , @Email,@RERANO, @WebsiteAddress ,@PANNo, @GSTNo,  @Address ,@Pincode ,@Location ,@City);
              SELECT CAST(SCOPE_IDENTITY() AS BIGINT);";

            _dbConnection.Open();

            var FirmId = await _dbConnection.ExecuteScalarAsync<long>(
                new CommandDefinition(sql, channelPartnerFirm , cancellationToken: default));

            _dbConnection.Close();

            return FirmId;
        }

        public async Task<long> UpdateAsync(ChannelPartnerFirm channelPartnerFirm)
        {
            const string sql = @"
             UPDATE [Sales].[ChannelPartnerFirm]
             SET
             FirmName = @FirmName,
             Phone =    @Phone,
             Email =    @Email,
             RERANO =   @RERANO,
             WebsiteAddress = @WebsiteAddress,
             PANNo          = @PANNo,
             GSTNo     =     @GSTNo,
             Address  = @Address,
             Pincode  = @Pincode,
             Location  = @Location,
             City   = @City
              WHERE Id = @Id;";

            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, channelPartnerFirm, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows;
        }

        public async Task<(IEnumerable<ChannelPartnerFirmDetails> ChannelPartner, int TotalCount)> GetAllAsync(
                                            string ? Search = null ,
                                            DateTime? fromDate = null,
                                            DateTime? toDate = null,
                                            int page = 1,
                                            int pageSize = 50,
                                            CancellationToken ct = default)
            {
            var parameters = new
            {
                Search = string.IsNullOrWhiteSpace(Search) ? null : Search,
                FromDate = fromDate,
                ToDate = toDate,
                Page = page,
                PageSize = pageSize
            };

            _dbConnection.Open();

            using var multi = await _dbConnection.QueryMultipleAsync(
                new CommandDefinition(
                    "[Sales].[sp_GetChannelPartnerFirmsWithExecutives]",
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken:ct)
                           ).ConfigureAwait(false);

            // First ResultSet :
            var firmRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            //Second resultSet :
            var executiveRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Third result set :
            var total = await multi.ReadFirstOrDefaultAsync<int>().ConfigureAwait(false);


            _dbConnection.Close();

            var map = new Dictionary<long, ChannelPartnerFirmDetails>();

            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            // Map Firms
            foreach (var row in firmRows)
            {
                var firmId = Val<long>(row.Id);
                if (firmId == default) continue;

                if (!map.TryGetValue(firmId, out var firm))
                {
                    firm = new ChannelPartnerFirmDetails
                    {
                        Id = firmId,
                        FirmName = Val<string>(row.FirmName) ?? string.Empty,
                        Phone = Val<long>(row.Phone),
                        Email = Val<string>(row.Email) ?? string.Empty,
                        RERANO = Val<string>(row.RERANO) ?? string.Empty,
                        WebsiteAddress = Val<string>(row.WebsiteAddress) ?? string.Empty,
                        PANNo = Val<string>(row.PANNo) ?? string.Empty,
                        GSTNo = Val<string>(row.GSTNo) ?? string.Empty,
                        Address = Val<string>(row.Address) ?? string.Empty,
                        PinCode = Val<string>(row.PinCode) ?? string.Empty,
                        Location = Val<string>(row.Location) ?? string.Empty,
                        City = Val<string>(row.City) ?? string.Empty,
                        IsActive = Val<bool>(row.IsActive),
                        CreatedAt = Val<DateTime>(row.CreatedAt),
                        LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate),
                        Executives = new List<ChannelPartnerExecutiveDetails>()
                    };

                    map.Add(firmId, firm);
                }
            }
                // Map Executives
                foreach (var row in executiveRows)
                {
                var execId = Val<long?>(row.Id);
                if (execId == null) continue;
                var firmId = Val<long>(row.FirmId);

                    var executive = new ChannelPartnerExecutiveDetails
                    {
                        Id = execId.Value,
                        FirmId = firmId,
                        ExecutiveName = Val<string>(row.ExecutiveName) ?? string.Empty,
                        Designation = Val<string>(row.Designation) ?? string.Empty,
                        Phone = Val<long>(row.Phone),
                        Email = Val<string>(row.Email) ?? string.Empty,
                        Zone = Val<string>(row.Zone) ?? string.Empty,
                        IsActive = Val<bool>(row.IsActive),
                        CreatedAt = Val<DateTime>(row.CreatedAt),
                        LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate)
                    };

                    map[firmId].Executives.Add(executive);
                }

                return (map.Values, total);
            }
         

            
        public async Task<ChannelPartnerFirmDetails?> GetByIdAsync(long firmId, CancellationToken ct = default)
        {
            const string sql = @"
            SELECT 
             f.Id, f.FirmName,  f.Phone, f.Email,  f.RERANO,   f.WebsiteAddress,  f.PANNo,  f.GSTNo,  f.Address,
             f.PinCode,  f.Location,  f.City,  f.IsActive,  f.CreatedAt,  f.LastUpdatedDate,
      
             e.Id AS Exec_Id,
             e.FirmId As Firm_Id,
             e.ExecutiveName,
             e.Designation,
             e.Phone AS Exec_Phone,
             e.Email AS Exec_Email,
             e.Zone,
             e.CreatedAt AS Exec_CreatedAt,
             e.LastUpdatedDate
            FROM [Sales].[ChannelPartnerFirm] f
            LEFT JOIN [Sales].[ChannelPartnerExecutive] e ON f.Id = e.firmId
            WHERE f.Id = @Id
            ORDER BY e.Id DESC;
               ";

            _dbConnection.Open();

            var rows = await _dbConnection.QueryAsync(sql, new { Id = firmId }, commandTimeout: 60);

            _dbConnection.Close();

            // no rows -> firm not found
            if (!rows.Any()) return null;


            // Helper to safely read values from dynamic row
            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            ChannelPartnerFirmDetails? firm = null;
            var executiveIds = new HashSet<long>();

            foreach(var row in rows)
            {
                var rowfirmId = Val<long>(row.Id);
                if (rowfirmId == default) continue;

                if(firm == null)
                {
                    firm = new ChannelPartnerFirmDetails
                    {
                        Id = rowfirmId,
                        FirmName = Val<string>(row.FirmName) ?? string.Empty,
                        Phone = Val<long>(row.Phone),
                        Email = Val<string>(row.Email) ?? string.Empty,
                        RERANO = Val<string>(row.RERANO) ?? string.Empty,
                        WebsiteAddress = Val<string>(row.WebsiteAddress) ?? string.Empty,
                        PANNo = Val<string>(row.PANNo) ?? string.Empty,
                        GSTNo = Val<string>(row.GSTNo) ?? string.Empty,
                        Address = Val<string>(row.Address) ?? string.Empty,
                        PinCode = Val<string>(row.PinCode) ?? string.Empty,
                        Location = Val<string>(row.Location) ?? string.Empty,
                        City = Val<string>(row.City) ?? string.Empty,
                        IsActive = Val<bool>(row.IsActive),
                        CreatedAt = Val<DateTime>(row.CreatedAt),
                        LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate),
                        Executives = new List<ChannelPartnerExecutiveDetails>()
                    };
                 }
                var execId = Val<long?>(row.Exec_Id);
                if (execId == null) continue;

                // Avoid duplicate executives
                if (!executiveIds.Add(execId.Value)) continue;

                var exec = new ChannelPartnerExecutiveDetails
                {
                    Id = execId.Value,
                    FirmId = Val<long>(row.Exec_FirmId),
                    ExecutiveName = Val<string>(row.ExecutiveName) ?? string.Empty,
                    Designation = Val<string>(row.Designation) ?? string.Empty,
                    Phone = Val<long>(row.Exec_Phone) ,
                    Email = Val<string>(row.Exec_Email) ?? string.Empty,
                    Zone = Val<string>(row.Zone) ?? string.Empty,
                    CreatedAt = Val<DateTime>(row.Exec_CreatedAt),
                    LastUpdatedDate = Val<DateTime>(row.Exec_LastUpdatedDate)
                };
                firm.Executives.Add(exec);
            }

            return firm;
        }


        public async Task<bool> SoftDeleteAsync(long firmId , CancellationToken ct = default)
        {
            const string sql = @"
                 UPDATE [Sales].[ChannelPartnerFirm]
                 SET IsActive = 0
                 WHERE Id = @Id;";

            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, new { Id = firmId }, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows > 0;


        }

        public async Task<long> AddExecutiveAsync(ChannelPartnerExecutive channelPartnerExecutive)
        {
            const string sql = @"
                INSERT INTO [Sales].[ChannelPartnerExecutive]
                 (FirmId , ExecutiveName, Designation,Phone,Email,Zone)
                 VALUES (@FirmId , @ExecutiveName , @Designation, @Phone , @Email , @Zone);
                SELECT CAST(SCOPE_IDENTITY() AS BIGINT);";

            _dbConnection.Open();

            var ExecutiveId = await _dbConnection.ExecuteScalarAsync<long>(
                  new CommandDefinition(sql, channelPartnerExecutive, cancellationToken: default));

            _dbConnection.Close();

            return ExecutiveId;

        }

        public async Task<long> UpdateExecutiveAsync(ChannelPartnerExecutive channelPartnerExecutive)
        {
            const string sql = @"
             UPDATE [Sales].[ChannelPartnerExecutive]
             SET
             FirmId = @FirmId,
             ExecutiveName = @ExecutiveName,
             Designation = @Designation,
             Phone = @Phone,
             Email = @Email,
             Zone = @Zone,
             IsActive = @IsActive
             WHERE Id = @Id;";

            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, channelPartnerExecutive, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows;

        }

      
         public async Task<bool> SoftDeleteExecutivesAsync(long firmId, long executiveId , CancellationToken ct = default)
        {
            const string sql = @"
                 UPDATE [Sales].[ChannelPartnerExecutive]
                 SET IsActive = 0
                 WHERE Id = @Id AND FirmId = @FirmId;";

                 _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, new { Id = executiveId, FirmId = firmId }, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows > 0;

        }
    }
}
