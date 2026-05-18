using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Dapper;
using System.Data;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class EnquiryRepository : IEnquiryRepository
    {
        private readonly IDbConnection _dbConnection;
        public EnquiryRepository(IDbConnection dbConnection) => _dbConnection = dbConnection;

        public async Task<(IEnumerable<EnquiryWithEngagementDetails> Items, int TotalCount)> GetAllAsync( 
                                                                                    string? source = null, string? status = null,string? search = null, string? assignedTo = null, DateTime? fromDate = null,
                                                                                    DateTime? toDate = null, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            if (page < 1) page = 1;
            if (pageSize < 1) pageSize = 50;

            var parameters = new DynamicParameters();
            parameters.Add("Source", source);
            parameters.Add("Status", status);
            parameters.Add("Search", search);
            parameters.Add("AssignedTo", assignedTo);
            parameters.Add("FromDate", fromDate);
            parameters.Add("ToDate", toDate);
            parameters.Add("Page", page);
            parameters.Add("PageSize", pageSize);
            parameters.Add("OrderBy", "LastUpdatedDate");
            parameters.Add("OrderDesc", 1);

            _dbConnection.Open();

            using var multi = await _dbConnection.QueryMultipleAsync(
                new CommandDefinition(
                    "[Sales].[sp_GetEnquiriesWithEngagements]",
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: ct)
            ).ConfigureAwait(false);

            // First result set: enquiry rows
            var enquiryRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Second result set: rows
            var engagementRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // 3. Reactivation
            var reactivationRows = await multi.ReadAsync<dynamic>();

            // Fourth result set: total count
            var total = await multi.ReadFirstOrDefaultAsync<int>().ConfigureAwait(false);

            var lookup = new Dictionary<long, EnquiryWithEngagementDetails>();

            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            foreach (var r in enquiryRows)
            {
                // map enquiry fields (use the exact column names returned by the stored proc)
                long enquiryId = Val<long>(r.Id);

                if (enquiryId==default) continue;

                if(!lookup.TryGetValue(enquiryId,out var enquiry))
                {

                    enquiry = new EnquiryWithEngagementDetails
                    {
                        Id = enquiryId,
                        LeadId = Val<long>(r.LeadId),
                        Name = Val<string>(r.Name) ?? string.Empty,
                        Phone = Val<long>(r.Phone),
                        Whatsapp = Val<long>(r.Whatsapp),
                        Email = Val<string>(r.Email) ?? string.Empty,
                        Address = Val<string>(r.Adddress) ?? string.Empty,
                        Occupation = Val<string>(r.Occupation) ?? string.Empty,
                        Company = Val<string>(r.Company) ?? string.Empty,
                        Interest = Val<string>(r.Interest) ?? string.Empty,
                        BudgetInLakh = Val<int>(r.BudgetInLakh),
                        IntendedPurchasePeriod = Val<string>(r.IntendedPurchasePeriod) ?? string.Empty,
                        PurchaseReason = Val<string>(r.PurchaseReason) ?? string.Empty,
                        Source = Val<string>(r.Source) ?? string.Empty,
                        Remarks = Val<string>(r.Remarks) ?? string.Empty,
                        Status = Val<string>(r.Status) ?? string.Empty,
                        LastUpdatedBy = Val<string>(r.LastUpdatedBy) ?? string.Empty,
                        LastUpdatedDate = Val<DateTime>(r.LastUpdatedDate),
                        EnquiryEnagagements = new List<EnquiryEngagementDetails>()
                    };
                }
                lookup.Add(enquiryId, enquiry);

            }
            foreach (var er in engagementRows)
            {
                int engId = Val<int>(er.EngagementId);
                long? enquiryId = Val<long>(er.EnquiryId);
                if (enquiryId==default) continue;
                var engagement = new EnquiryEngagementDetails
                {
                    Id = Val<int>(er.EngagementId),
                    AssignedTo = Val<string>(er.AssignedTo) ?? string.Empty,
                    AssignedDate = Val<DateTime>(er.AssignedDate),
                    AssignedBy = Val<string>(er.AssignedBy) ?? string.Empty,
                    EnquiryId = Val<long>(er.EnquiryId),
                    Type = Val<string>(er.Type) ?? string.Empty,
                    Status = Val<string>(er.Status) ?? string.Empty,
                    NextFollowUpDate = Val<DateTime>(er.NextFollowUpDate),
                    LastVisitDate = Val<DateTime>(er.LastVisitDate),
                    NextVisitScheduledDate = Val<DateTime>(er.NextVisitScheduledDate),
                    Remarks = Val<string>(er.Remarks) ?? string.Empty,
                    LastUpdatedDate = Val<DateTime>(er.LastUpdatedDate)
                };
                lookup[enquiryId.Value].EnquiryEnagagements.Add(engagement);
              }
            foreach (var rr in reactivationRows)
            {
                long enquiryId = Val<long>(rr.EnquiryId);
                if (enquiryId == default) continue;

                if (lookup.TryGetValue(enquiryId, out var enquiry))
                {
                    enquiry.ReactivationId = Val<int>(rr.ReactivationId);
                    enquiry.ReactivationStatus = Val<string>(rr.ActivationStatus) ?? string.Empty;
                }
            }

            return (lookup.Values, total);
        }

        public async Task<EnquiryWithEngagementDetails?> GetByIdAsync(long id, CancellationToken ct = default)
        {
            if (id <= 0) throw new ArgumentOutOfRangeException(nameof(id));

            const string sqlEnquiry = @"
                                        SELECT
                                            Id, LeadId, Name, Phone, Whatsapp, Email, Address, Occupation, Company, Interest,
                                            BudgetInLakh, IntendedPurchasePeriod, PurchaseReason, Source, Remarks, Status, LastUpdatedBy, LastUpdatedDate
                                        FROM Sales.Enquiry
                                        WHERE Id = @Id;
                                        ";

            const string sqlEngagements = @"
                                        SELECT
                                            Id, AssignedTo, AssignedDate, AssignedBy, EnquiryId, Type, Status, NextFollowUpDate, LastVisitDate, NextVisitScheduledDate, Remarks
                                        FROM Sales.EnquiryEngagement
                                        WHERE EnquiryId = @Id
                                        ORDER BY AssignedDate DESC, Id DESC;
";

            _dbConnection.Open();

            // Use QueryMultiple: first result = single enquiry row, second = zero-or-more engagements
            using var multi = await _dbConnection.QueryMultipleAsync(new CommandDefinition(sqlEnquiry + sqlEngagements, new { Id = id }, cancellationToken: ct)
            ).ConfigureAwait(false);

            var enquiry = await multi.ReadSingleOrDefaultAsync<EnquiryWithEngagementDetails>().ConfigureAwait(false);
            if (enquiry == null)
            {
                // no enquiry found
                return null;
            }

            var engagements = (await multi.ReadAsync<EnquiryEngagementDetails>().ConfigureAwait(false)).ToList();
            enquiry.EnquiryEnagagements = engagements;

            _dbConnection.Close();

            return enquiry;
        }


        public async Task<long> CreateAsync(Enquiry enquiry)
        {
            const string sql = @"
                INSERT INTO [Sales].[Enquiry]
                (LeadId, Name, Phone, Whatsapp, Email, Address, Occupation, Company, Interest, BudgetInLakh, IntendedPurchasePeriod, PurchaseReason, Source, Remarks, Status, LastUpdatedBy, LastUpdatedDate)
                VALUES
                (@LeadId, @Name, @Phone, @Whatsapp, @Email, @Address, @Occupation, @Company, @Interest, @BudgetInLakh, @IntendedPurchasePeriod, @PurchaseReason, @Source, @Remarks, @Status, @LastUpdatedBy, @LastUpdatedDate);
                SELECT CAST(SCOPE_IDENTITY() AS BIGINT);";

            _dbConnection.Open();

            enquiry.LastUpdatedBy = "system";
            enquiry.LastUpdatedDate = DateTime.Now;

            var enquiryId = await _dbConnection.ExecuteScalarAsync<long>(
                new CommandDefinition(sql, enquiry, cancellationToken: default));

            _dbConnection.Close();

            return enquiryId;
        }

        public async Task<bool> UpdateAsync(Enquiry enquiry, CancellationToken ct)
        {
            const string sql = @"
                    UPDATE [Sales].[Enquiry]
                    SET Name = @Name,
                        Phone = @Phone,
                        Whatsapp = @Whatsapp,
                        Email = @Email,
                        Address = @Address,
                        Occupation = @Occupation,
                        Company = @Company,
                        Interest = @Interest,
                        BudgetInLakh = @BudgetInLakh,
                        IntendedPurchasePeriod = @IntendedPurchasePeriod,
                        PurchaseReason = @PurchaseReason,
                        Source = @Source,
                        Remarks = @Remarks,
                        Status = @Status,
                        LastUpdatedBy = @LastUpdatedBy,
                        LastUpdatedDate = @LastUpdatedDate
                    WHERE Id = @Id;";

            _dbConnection.Open();

            enquiry.LastUpdatedBy = "system";
            enquiry.LastUpdatedDate = DateTime.Now;

            var affected = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, enquiry, cancellationToken: ct));

            _dbConnection.Close();

            return affected > 0;
        }

        public async Task<long> CreateEngagementAsync(EnquiryEngagement engagement, CancellationToken ct = default)
        {
            const string spName = "[sales].[sp_SaveEnquiryEngagements]";
            var parameters = new
            {
                EnquiryId = engagement.EnquiryId,
                Status = engagement.Status,
                Type = engagement.Type,
                NextFollowUpDate = engagement.NextFollowUpDate,
                LastVisitDate = engagement.LastVisitDate,
                NextVisitScheduledDate = engagement.NextVisitScheduledDate,
                Remarks = engagement.Remarks,
                AssignedTo = engagement.AssignedTo,
                AssignedBy = engagement.AssignedBy,
            };

            _dbConnection.Open();

            var engagementId = await _dbConnection.ExecuteScalarAsync<long>(
               spName, parameters,
               commandType: CommandType.StoredProcedure);

            _dbConnection.Close();

            return engagementId;
        }

        public async Task<long> UpdateReactivationStatusAsync(EnquiriesReactivation reactivationStatus, CancellationToken ct = default)
        {
            // update status from same reactivation id :
            const string sql = @"
             UPDATE [Sales].[EnquiriesReactivationRequest]
             SET 
             Activationstatus = @ActivationStatus,
             ApprovedBy = @ApprovedBy,
            ApprovedDate = @ApprovedDate,
            Remarks = @Remarks
            WHERE Id = @Id AND EnquiryId = @EnquiryId;";
            _dbConnection.Open();

            var affectedRows = await _dbConnection.ExecuteAsync(new CommandDefinition(sql, reactivationStatus, cancellationToken: default));

            _dbConnection.Close();

            return affectedRows;
        }

        public async Task<long> CreateReactivatedEnquiriesAsync(EnquiriesReactivation enquiriesReactivation, CancellationToken ct = default)
        {

            // If approved, create a new EnquiryEngagement row
            if (enquiriesReactivation.ActivationStatus.Equals("APPROVED", StringComparison.OrdinalIgnoreCase))
            {
                // create new EnquiryEngagement row :
                var newEngagement = new EnquiryEngagement
                {
                    EnquiryId = enquiriesReactivation.EnquiryId,
                    AssignedDate = DateTime.UtcNow,
                    AssignedTo = enquiriesReactivation.RequestedBy,
                    AssignedBy = enquiriesReactivation.ApprovedBy,
                    Remarks = "Enquiry Reactivated"

                };
                newEngagement.Type = "REACTIVATE";
                newEngagement.Status= "Visit done";


                // Insert the new engagement row:
                return await CreateEngagementAsync(newEngagement);
            }
            // Return 0 if no engagement is created
            return 0;
        }
    }
}
