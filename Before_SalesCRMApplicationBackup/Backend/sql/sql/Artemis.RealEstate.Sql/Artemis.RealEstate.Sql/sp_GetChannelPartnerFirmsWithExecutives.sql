CREATE PROCEDURE [Sales].[sp_GetChannelPartnerFirmsWithExecutives]
(
  
    @Search VARCHAR(80) =NULL,
    @FromDate DATETIME = NULL,
    @ToDate DATETIME = NULL,
    @Page INT = 1,
    @PageSize INT = 50
)
AS
BEGIN
    SET NOCOUNT ON;

    IF @Page IS NULL OR @Page < 1 SET @Page = 1;
    IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 50;

    DECLARE @Offset INT = (@Page - 1) * @PageSize;

   -- Create temp table for paged firms
    
 IF OBJECT_ID('tempdb..#PagedFirms') IS NOT NULL DROP TABLE #PagedFirms;
        
 SELECT 
        f.Id, f.FirmName, f.Phone,f.Email,f.RERANO,f.WebsiteAddress,f.PANNo,f.GSTNo,f.Address,
        f.PinCode,f.Location,f.City,f.IsActive, f.CreatedAt,f.LastUpdatedDate
    INTO #PagedFirms
    FROM Sales.ChannelPartnerFirm f
    WHERE
            (@Search IS NULL OR f.FirmName LIKE '%' + @Search + '%')
        AND (@FromDate IS NULL OR f.LastUpdatedDate >= @FromDate)
        AND (@ToDate IS NULL OR f.LastUpdatedDate <= @ToDate)
        AND f.IsActive = 1
    ORDER BY f.LastUpdatedDate DESC 
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

    -- Resultset 1 : Firms
  
    SELECT *
    FROM #PagedFirms
    ORDER BY LastUpdatedDate DESC;

   -- Resultset 2 : Executives
    SELECT 
        e.Id, e.FirmId,e.ExecutiveName,  e.Designation,  e.Phone,   e.Email,
        e.Zone,  e.IsActive,e.CreatedAt, e.LastUpdatedDate
       FROM Sales.ChannelPartnerExecutive e
    INNER JOIN #PagedFirms f 
        ON e.FirmId = f.Id
    WHERE e.IsActive = 1
    ORDER BY e.LastUpdatedDate DESC

-- Resultset 3 : Total Count
 SELECT COUNT(1) AS TotalCount
    FROM Sales.ChannelPartnerFirm f
    WHERE
      (@Search IS NULL OR f.FirmName LIKE '%' + @Search + '%')
        AND (@FromDate IS NULL OR f.LastUpdatedDate >= @FromDate)
        AND (@ToDate IS NULL OR f.LastUpdatedDate <= @ToDate)
        AND f.IsActive = 1;

END