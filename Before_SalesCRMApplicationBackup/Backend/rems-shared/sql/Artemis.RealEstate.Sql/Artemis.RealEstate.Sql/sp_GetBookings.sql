CREATE PROCEDURE [Sales].[sp_GetBookings]
(
    @Search          NVARCHAR(50) = NULL,
    @BookingFromDate DATETIME = NULL,
    @BookingToDate   DATETIME = NULL,
    @Page            INT      = 1,
    @PageSize        INT      = 50,
    @OrderBy         NVARCHAR(50) = N'b.Id',
    @OrderDesc       BIT      = 1
)
AS
BEGIN
    SET NOCOUNT ON;

    /* ---------------- Pagination ---------------- */
    IF @Page < 1 SET @Page = 1;
    IF @PageSize < 1 SET @PageSize = 50;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    /* ---------------- Order By Mapping ---------------- */
    DECLARE @OrderColumn NVARCHAR(100) =
        CASE 
            WHEN @OrderBy = 'BookingAmount'  THEN 'b.BookingAmount'
            WHEN @OrderBy = 'BookingDate'    THEN 'b.BookingDate'
            WHEN @OrderBy = 'AgreementCost'  THEN 'b.AgreementCost' 
            ELSE 'b.Id'
        END;

    /* ---------------- Where Clause ---------------- */
    DECLARE @Where NVARCHAR(MAX) = N' WHERE b.IsCancelled = 0 ';

    IF @BookingFromDate IS NOT NULL
        SET @Where += N' AND b.BookingDate >= @BookingFromDate';

    IF @BookingToDate IS NOT NULL
        SET @Where += N' AND b.BookingDate <= @BookingToDate';

    IF @Search IS NOT NULL AND LTRIM(RTRIM(@Search)) <> ''
    BEGIN
        IF TRY_CONVERT(BIGINT, @Search) IS NOT NULL
        BEGIN
            SET @Where += N' AND b.Id = TRY_CONVERT(BIGINT, @Search)';
        END
        ELSE
        BEGIN
            SET @Where += N'
            AND (
                    b.BankName   LIKE ''%'' + @Search + ''%''
                OR  b.BranchName LIKE ''%'' + @Search + ''%''
            )';
        END
    END


    /* ---------------- Temp Table ---------------- */
    IF OBJECT_ID('tempdb..#PagedBooking') IS NOT NULL
        DROP TABLE #PagedBooking;

    /* ---------------- Dynamic SQL ---------------- */
    DECLARE @Sql NVARCHAR(MAX) = N'

        /* ===== Step 1: Filter & paginate only Booking ===== */
        SELECT
            b.Id,
            b.EnquiryId,
            b.BookingDate,
            b.BookingAmount,
            b.PaymentMode,
            b.TransactionId,
            b.BankName,
            b.BranchName,
            b.ChequeNo,
            b.ChequeDate,
            b.PropertyId,
            b.SectionId,
            b.UnitId,
            b.FinalSquareFtRate,
            b.AgreementCost,
            b.StampDuty,
            b.RegistrationFees,
            b.GSTAmount,
            b.FundingType,
            b.LastUpdatedBy,
            b.LastUpdatedDate
        INTO #PagedBooking
        FROM Sales.Booking b
        ' + @Where+' ' + N'
        ORDER BY ' + @OrderColumn +
        CASE WHEN @OrderDesc = 1 THEN N' DESC' ELSE N' ASC' END + N'
        OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

        /* ===== Result Set 1: Paged Bookings ===== */
        SELECT 
            Id,
            EnquiryId,
            BookingDate,
            BookingAmount,
            PaymentMode,
            TransactionId,
            BankName,
            BranchName,
            ChequeNo,
            ChequeDate,
            PropertyId,
            SectionId,
            UnitId,
            FinalSquareFtRate,
            AgreementCost,
            StampDuty,
            RegistrationFees,
            GSTAmount,
            FundingType,
            LastUpdatedBy,
            LastUpdatedDate
        FROM #PagedBooking;

        /* ===== Result Set 2: Full Hierarchical Data ===== */
        SELECT
            -- Booking
            b.Id                AS BookingId,

            -- Enquiry
            e.Id                AS EnquiryId,
            e.Source,

            -- Allotee
            a.Id                AS AlloteeId,
            atype.Id            AS AlloteeTypeId,
            atype.TypeName      AS AlloteeTypeName,

            -- Customer
            c.Id                AS CustomerId,
            c.FirstName,
            c.MiddleName,
            c.LastName,
            c.DateOfBirth,
            c.PanNo,
            c.AadharNo,
            c.Phone,
            c.AlternateNo,
            c.Email,
            c.Whatsapp,
            c.Address,
            c.City,
            c.State,
            c.PinCode,
            c.IsActive,
            c.Occupation,
            c.LastUpdatedBy,
            c.LastUpdatedDate,

            -- Document
            d.Id                AS DocumentId,
            d.DocumentURL,
            d.UploadedDate,

            -- Document Type
            dtype.Id            AS DocumentTypeId,
            dtype.DocumentName

        FROM #PagedBooking pb
        INNER JOIN Sales.Booking b         ON b.Id = pb.Id
        LEFT JOIN Sales.Enquiry e          ON e.Id = b.EnquiryId
        LEFT JOIN Sales.Allotee a          ON a.BookingId = b.Id
        LEFT JOIN Sales.AlloteeType atype  ON atype.Id = a.AlloteeTypeId
        LEFT JOIN Sales.Customer c         ON c.Id = a.CustomerId
        LEFT JOIN Sales.Document d         ON d.CustomerId = c.Id
        LEFT JOIN Sales.DocumentType dtype ON dtype.Id = d.DocumentTypeId;


        /* === Resultset 3 :HomeLoan ,Bank and Banker Details === */

            SELECT 
             b.Id As BookingId,

         --HomeLoan 
            hl.LoanAccountNo,
            hl.LoanAmount,
            hl.SanctionLetterUrl,

            --Bank
           bank.Name       AS BankName,

           -- Banker
            br.BankerName  AS BankerName,
            br.MobileNo    AS BankerMobileNo

            FROM #PagedBooking pb
            INNER JOIN Sales.Booking b ON b.Id = pb.Id
           LEFT JOIN (
               SELECT *,
                ROW_NUMBER() OVER (PARTITION BY UnitId ORDER BY LastUpdatedDate DESC, Id DESC) AS rn
                FROM Sales.HomeLoanManagement
                ) hl ON hl.UnitId = b.UnitId AND hl.rn = 1
            LEFT JOIN  Inventory.APFBanks bank ON bank.Id = hl.BankId
            LEFT JOIN Inventory.APFBankers br ON br.Id = hl.BankerId;

        /* ===== Result Set 4: Total Count ===== */
        SELECT COUNT(1) AS TotalCount
        FROM Sales.Booking b
        ' + @Where + N';
    ';

    EXEC sp_executesql
        @Sql,
        N'@BookingFromDate DATETIME,
          @BookingToDate DATETIME,
          @Offset INT,
          @PageSize INT,
          @Search NVARCHAR(50)',
          
        @BookingFromDate = @BookingFromDate,
        @BookingToDate   = @BookingToDate,
        @Offset          = @Offset,
        @PageSize        = @PageSize,
        @Search          = @Search
END