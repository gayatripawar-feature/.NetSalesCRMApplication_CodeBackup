using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Dapper;
using System.Data;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class LeadRepository : ILeadRepository
    {
        private readonly IDbConnection _dbConnection;
        public LeadRepository(IDbConnection dbConnection) => _dbConnection = dbConnection;

        public async Task<LeadWithEngagementDetails> GetByIdAsync(long id, CancellationToken ct = default)
        {
            const string sql = @"
                            SELECT
                                l.Id   AS Lead_Id,
                                l.Name AS Lead_Name,
                                l.Phone AS Lead_Phone,
                                l.Email AS Lead_Email,
                                l.Address AS Lead_Address,
                                l.Interest AS Lead_Interest,
                                l.Source AS Lead_Source,
                                l.SourceDetails AS Lead_SourceDetails,
                                l.IsActive   AS Lead_IsActive,
                                l.LastUpdatedBy AS Lead_UpdatedBy,
                                l.LastUpdatedDate AS Lead_LastUpdatedDate,

                                le.Id   AS Eng_Id,
                                le.AssignedTo AS Eng_AssignedTo,
                                le.AssignedDate AS Eng_AssignedDate,
                                le.AssignedBy AS Eng_AssignedBy,
                                le.LeadId AS Eng_LeadId,
                                le.Type AS Eng_Type,
                                le.Status AS Eng_Status,
                                le.NextFollowUpDate AS Eng_NextFollowUpDate,
                                le.VisitScheduledDate AS Eng_VisitScheduledDate,
                                le.Remarks AS Eng_Remarks,
                                le.LastUpdatedDate AS Eng_LastUpdatedDate
                            FROM [Sales].[Lead] l
                            LEFT JOIN [Sales].[LeadEngagement] le ON le.LeadId = l.Id
                            WHERE l.Id = @Id
                            ORDER BY le.LastUpdatedDate DESC, le.Id DESC;";

            _dbConnection.Open();

            var rows = await _dbConnection.QueryAsync(sql, new { Id = id }, commandTimeout: 60);

            _dbConnection.Close();

            // no rows -> lead not found
            if (!rows.Any()) return null;

            // helper to safely read values from dynamic row
            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            LeadWithEngagementDetails? lead = null;
            var engagementIds = new HashSet<int>();

            foreach (var row in rows)
            {
                var leadId = Val<long>(row.Lead_Id);
                if (leadId == default) continue;

                if (lead == null)
                {
                    lead = new LeadWithEngagementDetails
                    {
                        Id = leadId,
                        Name = Val<string>(row.Lead_Name) ?? string.Empty,
                        Phone = Val<long>(row.Lead_Phone),
                        Email = Val<string>(row.Lead_Email) ?? string.Empty,
                        Address = Val<string>(row.Lead_Address) ?? string.Empty,
                        Interest = Val<string>(row.Lead_Interest) ?? string.Empty,
                        Source = Val<string>(row.Lead_Source) ?? string.Empty,
                        SourceDetails = Val<string>(row.Lead_SourceDetails) ?? string.Empty,
                        IsActive = Val<bool>(row.Lead_IsActive),
                        UpdatedBy = Val<string>(row.Lead_UpdatedBy) ?? string.Empty,
                        LastUpdatedDate = Val<DateTime>(row.Lead_LastUpdatedDate),
                        LeadEnagagements = new List<LeadEngagementDetails>()
                    };
                }

                var engId = Val<int?>(row.Eng_Id);
                if (engId == null) continue;

                // avoid duplicate engagements caused by joins
                if (!engagementIds.Add(engId.Value)) continue;

                var engagement = new LeadEngagementDetails
                {
                    Id = engId.Value,
                    AssignedTo = Val<string>(row.Eng_AssignedTo) ?? string.Empty,
                    AssignedDate = Val<DateTime>(row.Eng_AssignedDate),
                    AssignedBy = Val<string>(row.Eng_AssignedBy) ?? string.Empty,
                    LeadId = Val<long>(row.Eng_LeadId),
                    Type = Val<string>(row.Eng_Type) ?? string.Empty,
                    Status = Val<string>(row.Eng_Status) ?? string.Empty,
                    NextFollowUpDate = Val<DateTime?>(row.Eng_NextFollowUpDate),
                    VisitScheduledDate = Val<DateTime?>(row.Eng_VisitScheduledDate),
                    Remarks = Val<string>(row.Eng_Remarks) ?? string.Empty,
                    LastUpdatedDate = Val<DateTime>(row.Eng_LastUpdatedDate)
                };

                ((List<LeadEngagementDetails>)lead.LeadEnagagements).Add(engagement);
            }

            // Derive Lead.Status from latest engagement if available
            if (lead != null)
            {
                var latest = lead.LeadEnagagements
                                .OrderByDescending(e => e.LastUpdatedDate)
                                .ThenByDescending(e => e.Id)
                                .FirstOrDefault();

                lead.Status = latest?.Status ?? string.Empty;
            }

            return lead;
        }


        public async Task<long> AddAsync(Lead lead)
        {
            const string sql = @"
                INSERT INTO [Sales].[Lead]
                (Name, Phone, Email, Address, Interest, Source, SourceDetails, LastUpdatedBy)
                VALUES
                (@Name, @Phone, @Email, @Address, @Interest, @Source, @SourceDetails, @UpdatedBy);
                SELECT CAST(SCOPE_IDENTITY() AS BIGINT);";

            _dbConnection.Open();

            var leadId = await _dbConnection.ExecuteScalarAsync<long>(
                new CommandDefinition(sql, lead, cancellationToken: default));

            _dbConnection.Close();

            return leadId;
        }

        public async Task<long> UpdateAsync(Lead lead)
        {
            const string sql = @"
                                UPDATE [Sales].[Lead]
                                SET
                                    Name = @Name,
                                    Phone = @Phone,
                                    Email = @Email,
                                    Address = @Address,
                                    Interest = @Interest,
                                    Source = @Source,
                                    SourceDetails = @SourceDetails,
                                    LastUpdatedBy = @UpdatedBy
                                WHERE Id = @Id;";

            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, lead, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows;
        }

        public async Task<bool> SoftDeleteAsync(long leadId, CancellationToken ct = default)
        {
            const string sql = @"
                                UPDATE [Sales].[Lead]
                                SET IsActive = 0
                                WHERE Id = @Id;";

            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, new { Id = leadId }, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows > 0;
        }

        public async Task<(IEnumerable<LeadWithEngagementDetails> Leads, int TotalCount)> GetAllAsync(
                                                string? search = null,
                                                string? source = null,
                                                string? status = null,
                                                string? assignedTo = null,
                                                DateTime? fromDate = null,
                                                DateTime? toDate = null,
                                                int page = 1,
                                                int pageSize = 50,
                                                CancellationToken ct = default)
        {
            var parameters = new
            {
                Search = string.IsNullOrWhiteSpace(search) ? null : search,
                Source = string.IsNullOrWhiteSpace(source) ? null : source,
                Status = status,
                AssignedTo = assignedTo,
                FromDate = fromDate,
                ToDate = toDate,
                Page = page,
                PageSize = pageSize
            };

            _dbConnection.Open();

            //// Execute stored procedure and read flattened rows
            using var multi = await _dbConnection.QueryMultipleAsync(
               new CommandDefinition(
                   "[Sales].[sp_GetLeadsWithEngagements]",
                   parameters,
                   commandType: CommandType.StoredProcedure,
                   cancellationToken: ct)
           ).ConfigureAwait(false);

            // First result set: 
            var leadsRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Second result set: rows
            var engagementRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Third result set : reactivation status:
            var reactivationRows = await multi.ReadAsync<dynamic>();

            // Fourth result set: total count
            var total = await multi.ReadFirstOrDefaultAsync<int>().ConfigureAwait(false);


            _dbConnection.Close();

            // Aggregate into Lead objects with LeadEngagement collections
            var map = new Dictionary<long, LeadWithEngagementDetails>();

            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            foreach (var row in leadsRows)
            {
                var leadId = Val<long>(row.Id);
                if (leadId == default) continue;

                if (!map.TryGetValue(leadId, out var lead))
                {
                    lead = new LeadWithEngagementDetails
                    {
                        Id = leadId,
                        Name = Val<string>(row.Name) ?? string.Empty,
                        Phone = Val<long>(row.Phone),
                        Email = Val<string>(row.Email) ?? string.Empty,
                        Address = Val<string>(row.Address) ?? string.Empty,
                        Interest = Val<string>(row.Interest) ?? string.Empty,
                        Source = Val<string>(row.Source) ?? string.Empty,
                        SourceDetails = Val<string>(row.SourceDetails) ?? string.Empty,
                        IsActive = Val<bool>(row.IsActive),
                        UpdatedBy = Val<string>(row.UpdatedBy) ?? string.Empty,
                        LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate),
                        LeadEnagagements = new List<LeadEngagementDetails>()
                    };

                    map.Add(leadId, lead);
                }
            }


            foreach (var row in engagementRows)
            {
                var engId = Val<int?>(row.Id);
                if (engId == null) continue;

                var leadId = Val<long>(row.LeadId);


                var engagement = new LeadEngagementDetails
                {
                    Id = engId.Value,
                    AssignedTo = Val<string>(row.AssignedTo) ?? string.Empty,
                    AssignedDate = Val<DateTime>(row.AssignedDate),
                    AssignedBy = Val<string>(row.AssignedBy) ?? string.Empty,
                    LeadId = Val<long>(row.LeadId),
                    Type = Val<string>(row.Type) ?? string.Empty,
                    Status = Val<string>(row.Status) ?? string.Empty,
                    NextFollowUpDate = Val<DateTime?>(row.NextFollowUpDate),
                    VisitScheduledDate = Val<DateTime?>(row.VisitScheduledDate),
                    Remarks = Val<string>(row.Remarks) ?? string.Empty,
                    LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate)
                };

                map[leadId].LeadEnagagements.Add(engagement);
            }
            foreach (var row in reactivationRows)
            {
                var leadId = Val<long>(row.LeadId);
                var activationStatus = Val<string>(row.Activationstatus);
                var reactivationId = Val<int?>(row.ReactivationId);
                if (map.TryGetValue(leadId, out var lead))
                {
                    lead.ReactivationStatus = activationStatus;
                    lead.ReactivationId = reactivationId;
                }
            }
            return (map.Values, total);
        }


        public async Task<long> AssignLeadToSalesAsync(LeadEngagement leadEngagement, CancellationToken ct = default)
        {
            //NOT NULL column always gets a valid date
            leadEngagement.AssignedDate = DateTime.UtcNow;
            const string sql = @"
                            INSERT INTO [Sales].[LeadEngagement]
                            (AssignedTo, AssignedDate, AssignedBy, LeadId, Status)
                            VALUES
                            (@AssignedTo, @AssignedDate, @AssignedBy, @LeadId, @Status);
                            SELECT CAST(SCOPE_IDENTITY() AS INT);";

            _dbConnection.Open();

            var newId = await _dbConnection.ExecuteScalarAsync<int>(new CommandDefinition(sql, leadEngagement, cancellationToken: ct));

            _dbConnection.Close();

            return newId;

        }

        public async Task<long> AddLeadEngagementAsync(LeadEngagement leadEngagement)
        {
            const string spName = "[sales].[sp_SaveUpdateLeadEngagement]";
            var parameters = new
            {
               LeadId = leadEngagement.LeadId,
                Status = leadEngagement.Status,
                Type = leadEngagement.Type,
                NextFollowUpDate = leadEngagement.NextFollowUpDate,
                VisitScheduledDate = leadEngagement.VisitScheduledDate,
                Remarks = leadEngagement.Remarks,
                AssignedTo = leadEngagement.AssignedTo,
                AssignedBy = leadEngagement.AssignedBy,
             };
              _dbConnection.Open();

            var leadId = await _dbConnection.ExecuteScalarAsync<long>(
                spName, parameters,
                commandType: CommandType.StoredProcedure
                );

            _dbConnection.Close();

            return leadId;
        }

        public async Task<long> UpdateReactivationStatusAsync(LeadReactivation reactivationStatus, CancellationToken ct = default)
        {
            // update status from same reactivation id :
            const string sql = @"
             UPDATE [Sales].[LeadReactivationRequest]
             SET 
             Activationstatus = @ActivationStatus,
             ApprovedBy = @ApprovedBy,
            ApprovedDate = @ApprovedDate,
            Remarks = @Remarks
            WHERE Id = @Id AND LeadId = @LeadId;";
            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, reactivationStatus, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows;
        }


        public async Task<long> CreateReactivatedLeadAsync(LeadReactivation leadReactivation, CancellationToken ct = default)
        {

            // If approved, create a new LeadEngagement row
            if (leadReactivation.ActivationStatus.Equals("APPROVED", StringComparison.OrdinalIgnoreCase))
            {
                // create new LeadEngagement row :
                var newEngagement = new LeadEngagement
                {
                    LeadId = leadReactivation.LeadId,
                    AssignedDate = DateTime.UtcNow,
                    AssignedTo = leadReactivation.RequestedBy,
                    AssignedBy = leadReactivation.ApprovedBy
                };
                newEngagement.SetLeadType("REACTIVATE");
                newEngagement.SetEngagementStatus("FOLLOW_UP");


                // Insert the new engagement row:
                return await AddLeadEngagementAsync(newEngagement);
            }
            // Return 0 if no engagement is created
            return 0;
        }
    }
}
