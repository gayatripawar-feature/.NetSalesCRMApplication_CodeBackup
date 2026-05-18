using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Domain.ValueObjects;
using Dapper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Common;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class AgreementRepository : IAgreementRepository
    {
        private readonly IDbConnection _dbConnection;
        public AgreementRepository(IDbConnection dbConnection) => _dbConnection = dbConnection;

        public async Task<long> AddAsync(Agreement agreement)
        {

            var parameters = new DynamicParameters();
            parameters.Add("@BookingId", agreement.BookingId);
            parameters.Add("@CreatedBy", agreement.CreatedBy);
            parameters.Add("@LastUpdatedBy", agreement.LastUpdatedBy);
            parameters.Add("@AgreementId", agreement.Id == 0 ? null : agreement.Id);

            await _dbConnection.ExecuteAsync(
               "[Sales].[sp_MergeUpsertAgreements]",
                parameters,
                commandType: CommandType.StoredProcedure
                );
            return agreement.Id;
        }


        public async Task<long> UpdateAgreementAsync(Agreement agreement)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@AgreementStatus", agreement.AgreementStatus == "null" ? null : agreement.AgreementStatus);
            parameters.Add("@AgreementDateTime", agreement.AgreementDateTime);
            parameters.Add("@ApprovedBy", agreement.ApprovedBy);
            parameters.Add("@ApprovedDate", agreement.ApprovedDate);
            parameters.Add("@AgreementLocationId", agreement.AgreementLocationId == 0 ? null : agreement.AgreementLocationId);
            parameters.Add("@AssignedPOAId", agreement.AssignedPOAId == 0 ? null : agreement.AssignedPOAId);
            parameters.Add("@Remarks", agreement.Remarks);
            parameters.Add("@LastUpdatedBy", agreement.LastUpdatedBy);
            parameters.Add("@AgreementId", agreement.Id);

            await _dbConnection.ExecuteAsync(
              "[Sales].[sp_MergeUpsertAgreements]",
               parameters,
               commandType: CommandType.StoredProcedure
               );
             return agreement.Id;
         }

        public async Task<long> UpdateChecklistAsync(long agreementId, List<AgreementChecklist> agreementChecklist)
        {
            // Updates checklist items for agreement
            const string updateChecklistSQL = @"
             UPDATE [Sales].[AgreementChecklist]
             SET IsCompleted   = @IsCompleted
             WHERE AgreementId = @AgreementId AND ChecklistId = @ChecklistId;
             ";

            // Recalculate status progress
            const string countSQL = @"
            SELECT COUNT(*) AS Total,
            SUM(CASE WHEN IsCompleted = 1 THEN 1 ELSE 0 END) AS Completed
            FROM [Sales].[AgreementChecklist]
            WHERE AgreementId = @AgreementId;
            ";


            // Update Agreement Table status
            const string updateAgreementSQL = @"
            UPDATE [Sales].[Agreement]
            SET 
            ChecklistStatus = @Status,
            LastUpdatedDate = CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
            WHERE Id= @AgreementId;
            ";

            _dbConnection.Open();

            using (var transaction = _dbConnection.BeginTransaction())
            {
                try
                {
                    //  Update checklist items
                    foreach (var item in agreementChecklist)
                    {
                        await _dbConnection.ExecuteAsync(
                        new CommandDefinition(updateChecklistSQL, new
                        {
                            AgreementId = agreementId,
                            item.ChecklistId,
                            item.IsCompleted
                        },
                        transaction)
                         );
                    }
                    // Calculate status 
                    var result = await _dbConnection.QueryFirstAsync<(int Total, int Completed)>(
                        new CommandDefinition(countSQL, new { AgreementId = agreementId }, transaction)
                    );

                    AgreementChecklistStatus status;

                    if (result.Completed == 0)
                        status = AgreementChecklistStatus.NOT_STARTED;
                    else if (result.Completed == result.Total)
                        status = AgreementChecklistStatus.COMPLETED;
                    else
                        status = AgreementChecklistStatus.IN_PROGRESS;

                    //  Update Agreement table
                    await _dbConnection.ExecuteAsync(
                        new CommandDefinition(updateAgreementSQL, new
                        {
                            AgreementId = agreementId,
                            Status = status.ToString(),
                        }, transaction)
                    );

                    transaction.Commit();
                    _dbConnection.Close();
                    return 1;
                }
                catch
                {
                    transaction.Rollback();
                    _dbConnection.Close();
                    throw;
                }

            }

        }

        public async Task<GetPagedAgreementResponse> GetAllAsync(
                   string? Search = null,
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
                    "[Sales].[sp_GetAllAgreementsWithChecklist]",
                  parameters,
                   commandType: CommandType.StoredProcedure,
                    cancellationToken: ct)
                           ).ConfigureAwait(false);

            // Resultset : Agreements
            var agreements = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Resultset : Checklist
            var checklistsRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

            // Resultset : Total count
            var total = await multi.ReadFirstOrDefaultAsync<int>().ConfigureAwait(false);

            _dbConnection.Close();

            var map = new Dictionary<long, AgreementDetails>();

            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            foreach (var row in agreements)
            {
                var agreementId = Val<long>(row.AgreementId);
                if (agreementId == default) continue;

                if (!map.TryGetValue(agreementId, out var agreement))
                {
                    agreement = new AgreementDetails
                    {
                        AgreementId = agreementId,
                        AgreementStatus = Val<string>(row.AgreementStatus),
                        AgreementDate = Val<DateTime?>(row.AgreementDate),
                        AgreementTime = Val<TimeSpan?>(row.AgreementTime),
                        AgreementNumber = Val<string>(row.AgreementNumber),
                        ApprovedBy = Val<string>(row.ApprovedBy),
                        ApprovedDate = Val<DateTime?>(row.ApprovedDate),
                        Remarks = Val<string>(row.Remarks),
                        AgreementLocationId = Val<long?>(row.AgreementLocationId),
                        AssignedPOAId = Val<long?>(row.AssignedPOAId),
                        ChecklistStatus = Val<string>(row.ChecklistStatus),
                        AgreementLocation = Val<string>(row.AgreementLocation),
                        CreatedBy = Val<string>(row.CreatedBy),
                        LastUpdatedBy = Val<string>(row.LastUpdatedBy),
                        CreatedAt = Val<DateTime>(row.CreatedAt),
                        LastUpdatedDate = Val<DateTime>(row.LastUpdatedDate),
                        BookingId = Val<long>(row.BookingId),
                        BookingDate = Val<DateTime?>(row.BookingDate),
                        AgreementValue = Val<decimal?>(row.AgreementValue),
                        Rate = Val<decimal?>(row.Rate),
                        Parking = Val<string>(row.Parking),
                        AllotteeName = Val<string>(row.AllotteeName),
                        CoAllotteeName = Val<string>(row.CoAllotteeName),
                        Email = Val<string>(row.Email),
                        Phone = Val<long>(row.Phone),
                        UnitId = Val<int?>(row.UnitId),
                        PropertyId = Val<int?>(row.PropertyId),
                        SectionId = Val<int?>(row.SectionId),
                        FlatNo = Val<string>(row.FlatNo),
                        Floor = Val<int?>(row.Floor),
                        FlatType = Val<string>(row.FlatType),
                        POAHoldersNames = new List<string>(),
                        Checklists = new List<AgreementChecklistDetails>()
                    };
                    map.Add(agreementId, agreement);
                }
                // Include all POA holders names:
                var poaName = Val<string>(row.DeveloperPOAHolder);

                if (!string.IsNullOrWhiteSpace(poaName) &&
                     !agreement.POAHoldersNames.Contains(poaName))
                {
                    agreement.POAHoldersNames.Add(poaName);
                }
            }

            // Checklist:
            foreach (var row in checklistsRows)
            {
                var agreementId = Val<long>(row.AgreementId);
                if (!map.ContainsKey(agreementId)) continue;
                var checklist = new AgreementChecklistDetails
                {
                    ChecklistId = Val<long>(row.ChecklistId),
                    Name = Val<string>(row.Name),
                    ChecklistType = Val<string>(row.ChecklistType),
                    IsCompleted = Val<bool>(row.IsCompleted)
                };
                map[agreementId].Checklists.Add(checklist);
            }
            return new GetPagedAgreementResponse()
            {
                Agreements = map.Values.ToList(),
                Count = total
            };
        }


        public async Task<AgreementDetails?> GetByIdAsync(long agreementId, CancellationToken ct = default)
        {

            const string sql = @"
          SELECT 
          a.Id, a.agreementStatus ,
          CAST(a.AgreementDateTime AS DATE) AS AgreementDate,
          CAST(a.AgreementDateTime AS TIME) AS AgreementTime,
          a.agreementNumber , 
          a.checklistStatus ,
          a.agreementLocationId, 
          a.assignedPOAId , 
          a.approvedBy,
          a.approvedDate ,
          a.remarks ,
          a.CreatedBy ,
          a.LastUpdatedBy , 
          a.CreatedAt ,
          a.LastUpdatedDate , 
          b.Id AS BookingId,
          b.PropertyId,
          b.UnitId,
          b.SectionId,
          b.BookingDate,
          b.AgreementCost AS AgreementValue,
          b.FinalSquareFtRate AS Rate,
          c1.FirstName + ' ' + ISNULL(c1.MiddleName,'') + ' ' + c1.LastName AS AllotteeName,
          c2.FirstName + ' ' + ISNULL(c2.MiddleName,'') + ' ' + c2.LastName AS CoAllotteeName,
          c1.Email,
          c1.Phone,

          ro.Name AS AgreementLocation,
          c.Id AS ChecklistId,
          c.AgreementId,
          c.IsCompleted,
          am.Name AS ChecklistName,
          am.ChecklistType
          FROM [Sales].[Agreement] a
          INNER JOIN [Sales].[Booking] b ON a.BookingId = b.Id
          LEFT JOIN [Sales].[PropertyAgreementLocation] al ON a.AgreementLocationId = al.Id
          LEFT JOIN [Sales].[Allotee] a1 ON b.Id = a1.BookingId  AND a1.AlloteeTypeId = 1 AND a1.IsActive = 1
          LEFT JOIN [Sales].[Customer] c1 ON a1.CustomerId = c1.Id
          LEFT JOIN [Sales].[Allotee] a2 ON b.Id = a2.BookingId AND a2.AlloteeTypeId = 2 AND a2.IsActive = 1
          LEFT JOIN [Sales].[Customer] c2 ON a2.CustomerId = c2.Id
          LEFT JOIN [Sales].[RegistrationOffice] ro ON al.RegOfficeId = ro.Id
          LEFT JOIN [Sales].[AgreementChecklist] c ON a.Id = c.agreementId
          LEFT JOIN [Sales].[AgreementChecklistMaster] am ON c.ChecklistId = am.Id
          WHERE a.Id = @Id
          ORDER BY c.Id DESC;
           ";

            _dbConnection.Open();

            var rows = await _dbConnection.QueryAsync(sql, new { Id = agreementId }, commandTimeout: 60);

            _dbConnection.Close();

            // no rows : agreement not found
            if (!rows.Any()) return null;

            static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

            AgreementDetails? agreement = null;
            var checklistIds = new HashSet<long>();

            foreach (var row in rows)
            {
                var rowAgreementId = Val<long>(row.Id);
                if (rowAgreementId == default) continue;
                if (agreement == null)
                {
                    agreement = new AgreementDetails
                    {
                        AgreementId = rowAgreementId,
                        AgreementStatus = row.agreementStatus,
                        AgreementDate = Val<DateTime?>(row.AgreementDate),
                        AgreementTime = Val<TimeSpan?>(row.AgreementTime),
                        AgreementNumber = row.agreementNumber,
                        ChecklistStatus = row.checklistStatus,
                        AgreementLocationId = row.agreementLocationId,
                        AgreementLocation = row.AgreementLocation,
                        AssignedPOAId = row.assignedPOAId,
                        ApprovedBy = row.approvedBy,
                        ApprovedDate = row.approvedDate,
                        Remarks = row.remarks,
                        CreatedBy = row.CreatedBy,
                        LastUpdatedBy = row.LastUpdatedBy,
                        CreatedAt = row.CreatedAt,
                        LastUpdatedDate = row.LastUpdatedDate,
                        PropertyId = row.PropertyId,
                        BookingId = row.BookingId,
                        BookingDate = row.BookingDate,
                        AgreementValue = row.AgreementValue,
                        Rate = row.Rate,
                        AllotteeName = row.AllotteeName,
                        CoAllotteeName = row.CoAllotteeName,
                        Email = row.Email,
                        Phone = row.Phone,
                        UnitId = row.UnitId,
                        SectionId = row.SectionId,
                        Checklists = new List<AgreementChecklistDetails>()
                     };
                }
                // Checklist :
                if (row.ChecklistId != null && !checklistIds.Contains((long)row.ChecklistId))
                {
                    checklistIds.Add((long)row.ChecklistId);
                     var checklist = new AgreementChecklistDetails
                    {
                        ChecklistId = row.ChecklistId,
                        Name = row.ChecklistName,
                        ChecklistType = row.ChecklistType,
                        IsCompleted = row.IsCompleted
                    };
                    agreement.Checklists.Add(checklist);
                }
            }
            return agreement;
        }

        public async Task<IEnumerable<AgreementPOANames>> GetPOAAsync(long propertyId, CancellationToken ct = default)
        {

            const string sql = @"
                SELECT 
                pa.POAId,
                CONCAT(p.FirstName, ' ', p.LastName) AS Name
                FROM [Sales].[PropertyAssignedPOA] pa
                INNER JOIN [Sales].[DeveloperPOA] p ON pa.POAId = p.Id
                WHERE pa.PropertyId = @PropertyId
                AND p.IsActive = 1;
             ";

            _dbConnection.Open();
            var result = await _dbConnection.QueryAsync<AgreementPOANames>(
        new CommandDefinition(sql, new { PropertyId = propertyId }, cancellationToken: ct)
             );

            _dbConnection.Close();

            return result;
        }


        public async Task<IEnumerable<AgreementLocationDetails>> GetLocationAsync(long propertyId, CancellationToken ct = default)
        {
            const string sql = @"
             SELECT 
             ro.Id AS LocationId,
             ro.Name,
             ro.Address
             FROM [Sales].[PropertyAgreementLocation] pal
             INNER JOIN [Sales].[RegistrationOffice] ro 
             ON pal.RegOfficeId = ro.Id
              WHERE pal.PropertyId = @PropertyId
             AND ro.IsActive = 1
          ";

            _dbConnection.Open();
            var result = await _dbConnection.QueryAsync<AgreementLocationDetails>(
                new CommandDefinition(sql, new { PropertyId = propertyId }, cancellationToken: ct));
            _dbConnection.Close();

            return result;
        }


        public async Task<IEnumerable<AgreementChecklistDetails>> GetChecklistDetailsAsync(long agreementId, CancellationToken ct = default)
        {
            const string sql = @"
             SELECT 
             c.ChecklistId,
             c.AgreementId,
             c.IsCompleted,
             am.Name,
             am.ChecklistType
             FROM [Sales].[AgreementChecklist] c
             INNER JOIN [Sales].[AgreementChecklistMaster] am 
             ON c.ChecklistId = am.Id
             AND am.IsActive = 1
             WHERE c.AgreementId = @AgreementId
             ORDER BY am.Id
          ";

            _dbConnection.Open();

            var result = await _dbConnection.QueryAsync<AgreementChecklistDetails>(
                new CommandDefinition(sql, new { AgreementId = agreementId }, cancellationToken: ct));

            _dbConnection.Close();

            return result;
        }
    }
}
    