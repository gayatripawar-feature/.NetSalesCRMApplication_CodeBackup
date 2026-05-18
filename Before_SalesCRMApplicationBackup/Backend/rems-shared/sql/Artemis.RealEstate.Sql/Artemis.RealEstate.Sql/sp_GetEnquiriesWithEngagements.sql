CREATE PROCEDURE [Sales].[sp_GetEnquiriesWithEngagements]
(
    @Source     VARCHAR(50)  = NULL,
    @Status     VARCHAR(100)  = NULL,
    @AssignedTo   VARCHAR(50) = NULL,
    @Search     VARCHAR(35)  = NULL,
    @FromDate   DATETIME     = NULL,
    @ToDate     DATETIME     = NULL,
    @Page       INT          = 1,
    @PageSize   INT          = 50,
    @OrderBy    NVARCHAR(50) = N'LastUpdatedDate',
    @OrderDesc  BIT          = 1
)
AS
BEGIN
    SET NOCOUNT ON;

    --> handles NULL/empty strings for Full Text Search :
	SET @Search = CASE WHEN LTRIM(RTRIM(ISNULL(@Search, ''))) = '' THEN '""' ELSE LTRIM(RTRIM(@Search)) END; 


    -->Pagination
    IF @Page < 1 SET @Page = 1;
    IF @PageSize < 1 SET @PageSize = 50;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    -- Latest Engagement
    IF OBJECT_ID('tempdb..#LatestEngagement') IS NOT NULL
        DROP TABLE #LatestEngagement;

    SELECT *
    INTO #LatestEngagement
    FROM
    (
        SELECT *,
            ROW_NUMBER() OVER (
                PARTITION BY ee.EnquiryId
                ORDER BY ee.LastUpdatedDate DESC, ee.Id DESC
            ) AS rn
        FROM Sales.EnquiryEngagement ee
    ) x
    WHERE x.rn = 1;

    -->Order By Mapping
    DECLARE @OrderColumn NVARCHAR(100) =
        CASE 
            WHEN @OrderBy = 'Name'   THEN 'e.Name'
            WHEN @OrderBy = 'Phone'  THEN 'e.Phone'
            WHEN @OrderBy = 'Source' THEN 'e.Source'
            WHEN @OrderBy = 'Status' THEN 'e.Status'
            ELSE 'e.LastUpdatedDate'
        END;
    
    -->Where Clause
    DECLARE @Where NVARCHAR(MAX) = N' WHERE 1 = 1 ';

       IF @Source IS NOT NULL
        SET @Where += N' AND e.Source = @Source';

      IF @Status IS NOT NULL
     BEGIN
       SET @Where += N'
       AND (
        le.Status IS NULL OR
        UPPER(le.Status) IN (
            SELECT UPPER(LTRIM(RTRIM(value)))
            FROM STRING_SPLIT(@Status, '','')
         )
      )';
    END

     IF @AssignedTo IS NOT NULL
   BEGIN
    SET @Where += N'
    AND (
        le.AssignedTo IS NULL OR
        le.AssignedTo = @AssignedTo
    )';
END

 IF @Search <> '""'
   BEGIN
    SET @Where += N'
    AND (
    FREETEXT((e.Name, e.Email),  @Search)
    OR CAST(e.Phone AS VARCHAR) = @Search 
   )';
   END

    IF @FromDate IS NOT NULL
        SET @Where += N' AND e.LastUpdatedDate >= @FromDate';

    IF @ToDate IS NOT NULL
        SET @Where += N' AND e.LastUpdatedDate <= @ToDate';
    
    
    -->Temp Table
    IF OBJECT_ID('tempdb..#PagedEnquiry') IS NOT NULL DROP TABLE #PagedEnquiry;

    -->Dynamic SQL
    DECLARE @Sql NVARCHAR(MAX) = N'
        SELECT
            e.Id,
            e.LeadId,
            e.Name,
            e.Phone,
            e.Whatsapp,
            e.Email,
            e.Address,
            e.Occupation,
            e.Company,
            e.Interest,
            e.BudgetInLakh,
            e.IntendedPurchasePeriod,
            e.PurchaseReason,
            e.Source,
            e.Remarks,
            e.Status,
            e.LastUpdatedBy,
            e.LastUpdatedDate
        INTO #PagedEnquiry
        FROM Sales.Enquiry e
        LEFT JOIN #LatestEngagement le ON le.EnquiryId = e.Id
        ' + @Where + N'
        ORDER BY ' + @OrderColumn +
        CASE WHEN @OrderDesc = 1 THEN N' DESC' ELSE N' ASC' END + N'
        OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

        /* Result set 1: Enquiries */
        SELECT 
        Id, LeadId, Name, Phone, Whatsapp, Email, Address,
        Occupation, Company, Interest, BudgetInLakh,
        IntendedPurchasePeriod, PurchaseReason, Source,
        Remarks, Status, LastUpdatedBy, LastUpdatedDate
        FROM #PagedEnquiry;

        /* Result set 2: Engagements */
        SELECT
            le.Id AS EngagementId,
            le.EnquiryId,
            le.AssignedTo,
            le.AssignedDate,
            le.AssignedBy,
            le.Type,
            le.Status,
            le.NextFollowUpDate,
            le.LastVisitDate,
            le.NextVisitScheduledDate,
            le.Remarks,
            le.LastUpdatedDate
        FROM #LatestEngagement le
        INNER JOIN #PagedEnquiry p ON p.Id = le.EnquiryId
        ORDER BY le.LastUpdatedDate DESC, le.Id DESC;


        /* Result set 3: Reactivation status per Enquiry */
 SELECT 
    rr.Id AS ReactivationId,
    rr.EnquiryId,
    rr.ActivationStatus
FROM (
    SELECT 
        Id,
        EnquiryId,
        ActivationStatus,
        ROW_NUMBER() OVER ( PARTITION BY EnquiryId ORDER BY Id DESC) AS rn
    FROM Sales.EnquiriesReactivationRequest
) rr
INNER JOIN #PagedEnquiry p
    ON p.Id = rr.EnquiryId
WHERE rr.rn = 1;


        /* Result set 4: Total Count */
        SELECT COUNT(1) AS TotalCount
        FROM Sales.Enquiry e
        LEFT JOIN #LatestEngagement le ON le.EnquiryId = e.Id
        ' + @Where + N';
    ';



    EXEC sp_executesql
        @Sql,
        N'  @Source VARCHAR(50),
          @Status VARCHAR(100),@Search VARCHAR(35),@AssignedTo VARCHAR(50), @FromDate DATETIME, @ToDate DATETIME,
          @Offset INT, @PageSize INT',
        @Source=@Source,
        @Status=@Status,
        @Search=@Search,
        @AssignedTo=@AssignedTo,
        @FromDate=@FromDate,
        @ToDate=@ToDate,
        @Offset=@Offset,
        @PageSize=@PageSize;
END