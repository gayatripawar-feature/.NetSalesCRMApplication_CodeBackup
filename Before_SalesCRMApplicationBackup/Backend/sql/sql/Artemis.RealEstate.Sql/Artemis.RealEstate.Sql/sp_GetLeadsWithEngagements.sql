CREATE PROCEDURE [Sales].[sp_GetLeadsWithEngagements]
    @Source VARCHAR(50) = NULL,
    @Status VARCHAR(100) = NULL,
    @Search VARCHAR(35) = NULL,
    @AssignedTo VARCHAR(50) = NULL,  
	
    @FromDate DATETIME = NULL,
    @ToDate DATETIME = NULL,
    @Page INT = 1,
    @PageSize INT = 50
AS
BEGIN
    SET NOCOUNT ON;
    --handles NULL/empty strings
    SET @Search = CASE WHEN LTRIM(RTRIM(ISNULL(@Search, ''))) = '' THEN '""' ELSE LTRIM(RTRIM(@Search)) END; 
   
    IF @Page IS NULL OR @Page < 1 SET @Page = 1;
    IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 50;

    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    -- GET LATEST ENGAGEMENT INTO TEMP TABLE
    IF OBJECT_ID('tempdb..#LatestEngagement') IS NOT NULL DROP TABLE #LatestEngagement;

    -- Latest Engagement 
     SELECT *
    INTO #LatestEngagement
    FROM (
        SELECT 
            le.*,
            ROW_NUMBER() OVER (
                PARTITION BY le.LeadId 
                ORDER BY le.LastUpdatedDate DESC, le.Id DESC
            ) AS rn
        FROM Sales.LeadEngagement le
    ) x
    WHERE x.rn = 1;


    -- Materialize paged leads into a temp table
    IF OBJECT_ID('tempdb..#PagedLeads') IS NOT NULL DROP TABLE #PagedLeads;

    SELECT l.Id, l.Name, l.Phone, l.Email, l.Address, l.Interest,
           l.Source, l.LastUpdatedBy, l.LastUpdatedDate
    INTO #PagedLeads
    FROM [Sales].[Lead] l
    LEFT JOIN #LatestEngagement le ON le.LeadId = l.Id
    WHERE
        (
        @Search = '""'
        OR ( FREETEXT((l.Name, l.Email), @Search))
        OR CAST(l.Phone AS VARCHAR) = @Search )
        AND (@Source IS NULL OR UPPER(l.Source) = UPPER(@Source))
        AND (@FromDate IS NULL OR l.LastUpdatedDate >= @FromDate)
        AND (@ToDate IS NULL OR l.LastUpdatedDate <= @ToDate)
        AND (
             @Status IS NULL 
              OR UPPER(ISNULL(le.Status, '')) IN (
                SELECT UPPER(LTRIM(RTRIM(value)))
                FROM STRING_SPLIT(@Status, ',')
            )
        )
         AND (
            
			 @AssignedTo IS NULL
            OR le.AssignedTo = @AssignedTo
        )
        	AND (IsActive IS NULL OR l.IsActive =  1)
    ORDER BY l.LastUpdatedDate DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

    -- Resultset 1: unique leads
    SELECT *
    FROM #PagedLeads
    ORDER BY LastUpdatedDate DESC;

   -- RESULTSET 2: LATEST ENGAGEMENT ONLY INSTEAD OF ALL ENGAGEMENTS
     SELECT le.*
    FROM #LatestEngagement le
    INNER JOIN #PagedLeads p ON le.LeadId = p.Id
    ORDER BY le.LastUpdatedDate DESC,le.Id DESC;


    --Resultset 3 :  reactivation status per Lead
    SELECT 
    rr.Id AS ReactivationId,
    rr.LeadId,
    rr.Activationstatus
FROM (
    SELECT 
      Id,
        LeadId,
        Activationstatus,
        ROW_NUMBER() OVER (PARTITION BY LeadId ORDER BY Id DESC) AS rn
    FROM Sales.LeadReactivationRequest
) rr
INNER JOIN #PagedLeads p 
    ON p.Id = rr.LeadId
WHERE rr.rn = 1;

	-- Resultset 4: total count of leads matching filters (ignores paging)
    SELECT COUNT(1) AS TotalCount
    FROM [Sales].[Lead] l
    LEFT JOIN #LatestEngagement le ON le.LeadId = l.Id
    WHERE
        (
      @Search = '""'
        OR ( FREETEXT((l.Name, l.Email), @Search))
        OR CAST(l.Phone AS VARCHAR) = @Search )
        AND (@Source IS NULL OR UPPER(l.Source) = UPPER(@Source))
        AND (@FromDate IS NULL OR l.LastUpdatedDate >= @FromDate)
        AND (@ToDate IS NULL OR l.LastUpdatedDate <= @ToDate)
        AND (@Status IS NULL
			     OR UPPER(ISNULL(le.Status, '')) IN (
               SELECT UPPER(LTRIM(RTRIM(value)))
               FROM STRING_SPLIT(@Status, ',')
            )
           )
           AND (
		  
            @AssignedTo IS NULL
           OR le.AssignedTo = @AssignedTo
      
        )
        AND (IsActive IS NULL OR l.IsActive =  1)
END
