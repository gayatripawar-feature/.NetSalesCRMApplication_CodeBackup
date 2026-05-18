CREATE PROCEDURE [Sales].[sp_UpsertBookingWithAllottees]
(
    @BookingId        BIGINT = NULL,

    @EnquiryId        BIGINT,
    @BookingDate      DATETIME = NULL,
    @BookingAmount    DECIMAL(18,2) = NULL,
    @PaymentMode      VARCHAR(50) = NULL,
    @TransactionId    VARCHAR(100) = NULL,
    @BankName         VARCHAR(100) = NULL,
    @BranchName       VARCHAR(100) = NULL,
    @ChequeNo         VARCHAR(50)  = NULL,
    @ChequeDate       DATETIME     = NULL,
    @LastUpdatedBy    VARCHAR(50),
    @PropertyId       INT,
    @SectionId        INT = NULL,
    @UnitId           INT = NULL,
    @ParkingId        INT = NULL,  
    @FinalSquareFtRate    DECIMAL(18,2) = NULL,
    @AgreementCost        DECIMAL(18,2) = NULL,
    @StampDuty            DECIMAL(18,2) = NULL,
    @RegistrationFees     DECIMAL(18,2) = NULL,
    @GSTAmount            DECIMAL(18,2) = NULL,
    @FundingType          VARCHAR(50) = NULL,

    @Customers        Sales.CustomerTVP READONLY
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE 
        @CustomerCount INT,
        @AlloteeCount  INT;

    SELECT @CustomerCount = COUNT(*) FROM @Customers;

    IF @CustomerCount = 0
    BEGIN
        RAISERROR('Booking_Error:BK_CUSTOMER_REQUIRED', 16, 1);
        RETURN;
    END


    IF EXISTS (
        SELECT 1
        FROM @Customers c
        LEFT JOIN Sales.AlloteeType at
            ON at.TypeName = c.AlloteeTypeName
        WHERE at.Id IS NULL
    )
    BEGIN
        RAISERROR('Booking_Error:BK_INVALID_ALLOTEE_TYPE', 16, 1);
        RETURN;
    END


    IF NOT EXISTS (
        SELECT 1
        FROM @Customers
        WHERE AlloteeTypeName = 'Allotee'
    )
    BEGIN
        RAISERROR('Booking_Error:BK_ALLOTEE_REQUIRED', 16, 1);
        RETURN;
    END


    SELECT @AlloteeCount = COUNT(*)
    FROM @Customers
    WHERE AlloteeTypeName = 'Allotee';

    IF @AlloteeCount > 1
    BEGIN
        RAISERROR('Booking_Error:BK_MULTIPLE_ALLOTEE_NOT_ALLOWED', 16, 1);
        RETURN;
    END

    IF EXISTS
    (
        SELECT PanNo, AadharNo
        FROM @Customers
        GROUP BY PanNo, AadharNo
        HAVING COUNT(*) > 1
    )
    BEGIN
        RAISERROR('Booking_Error:BK_DUPLICATE_CUSTOMER_INPUT', 16, 1);
        RETURN;
    END

    IF EXISTS
    (
        SELECT 1
        FROM @Customers tvp
        JOIN Sales.Customer c
            ON (c.PanNo = tvp.PanNo AND c.AadharNo <> tvp.AadharNo)
            OR (c.AadharNo = tvp.AadharNo AND c.PanNo <> tvp.PanNo)
    )
    BEGIN
        RAISERROR('Booking_Error:BK_PAN_AADHAR_MISMATCH', 16, 1);
        RETURN;
    END

    IF @PropertyId IS NOT NULL
    AND @SectionId IS NOT NULL
    AND @UnitId IS NOT NULL
    BEGIN
        IF EXISTS
        (
            SELECT 1
            FROM Sales.Booking
            WHERE PropertyId = @PropertyId
              AND SectionId  = @SectionId
              AND UnitId     = @UnitId
              AND IsCancelled = 0
              AND (@BookingId IS NULL OR Id <> @BookingId)
        )
        BEGIN
            RAISERROR('Booking_Error:BK_UNIT_ALREADY_BOOKED',16,1);
            RETURN;
        END
    END


    IF @BookingId IS NULL
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;

            IF Exists
            (
                SELECT 1 from [Sales].[Booking] where EnquiryId=@EnquiryId
            )
            BEGIN
                RAISERROR('Booking_Error:BK_ENQUIRY_ALREADY_BOOKED',16,1);
            END

            INSERT INTO Sales.Booking
            (
                EnquiryId, BookingDate, BookingAmount,
                PaymentMode, TransactionId, BankName, BranchName,
                ChequeNo, ChequeDate, IsCancelled,
                LastUpdatedBy, LastUpdatedDate,
                PropertyId, SectionId, UnitId, ParkingId,
                FinalSquareFtRate, AgreementCost, StampDuty, RegistrationFees, GSTAmount , FundingType
            )
            VALUES
            (
                @EnquiryId, @BookingDate, @BookingAmount,
                @PaymentMode, @TransactionId, @BankName, @BranchName,
                @ChequeNo, @ChequeDate, 0,
                @LastUpdatedBy, GETDATE(),
                @PropertyId, @SectionId, @UnitId,@ParkingId,
                @FinalSquareFtRate, @AgreementCost, @StampDuty, @RegistrationFees, @GSTAmount , NULL
            );

            SET @BookingId = SCOPE_IDENTITY();

            MERGE Sales.Customer AS target
            USING @Customers AS source
                ON target.PanNo = source.PanNo
               AND target.AadharNo = source.AadharNo
            WHEN MATCHED THEN
                UPDATE SET
                    FirstName       = source.FirstName,
                    MiddleName      = source.MiddleName,
                    LastName        = source.LastName,
                    DateOfBirth     = source.DateOfBirth,
                    Phone           = source.Phone,
                    AlternateNo     = source.AlternateNo,
                    Whatsapp        = source.Whatsapp,
                    Email           = source.Email,
                    Address         = source.Address,
                    City            = source.City,
                    State           = source.State,
                    PinCode         = source.PinCode,
                    Occupation      = source.Occupation,
                    LastUpdatedBy   = @LastUpdatedBy,
                    LastUpdatedDate = GETDATE()
            WHEN NOT MATCHED BY TARGET THEN
                INSERT
                (
                    FirstName, MiddleName, LastName, DateOfBirth,
                    PanNo, AadharNo, Phone, AlternateNo, Whatsapp,
                    Email, Address, City, State, PinCode, Occupation,
                    IsActive, LastUpdatedBy, LastUpdatedDate
                )
                VALUES
                (
                    source.FirstName, source.MiddleName, source.LastName, source.DateOfBirth,
                    source.PanNo, source.AadharNo, source.Phone, source.AlternateNo, source.Whatsapp,
                    source.Email, source.Address, source.City, source.State, source.PinCode, source.Occupation,
                    source.IsActive, @LastUpdatedBy, GETDATE()
                );

            INSERT INTO Sales.Allotee
            (
                BookingId,
                CustomerId,
                AlloteeTypeId,
                IsActive,
                LastUpdatedBy,
                LastUpdatedDate
            )
            SELECT
                @BookingId,
                cust.Id,
                at.Id,
                1,
                @LastUpdatedBy,
                GETDATE()
            FROM @Customers tvp
            JOIN Sales.Customer cust
                ON cust.PanNo = tvp.PanNo
               AND cust.AadharNo = tvp.AadharNo
            JOIN Sales.AlloteeType at
                ON at.TypeName = tvp.AlloteeTypeName
                WHERE NOT EXISTS (
                SELECT 1
                FROM Sales.Allotee a
                WHERE a.BookingId = @BookingId
                  AND a.CustomerId = cust.Id
            );

            COMMIT TRANSACTION;


            SELECT
                @BookingId AS BookingId,
                c.Id       AS CustomerId
             
            FROM @Customers tvp
            JOIN Sales.Customer c
                ON c.PanNo = tvp.PanNo
               AND c.AadharNo = tvp.AadharNo;

             SELECT
                @BookingId AS BookingId,
                @UnitId    AS UnitId,
                @ParkingId AS ParkingId;

            RETURN;
        END TRY
        BEGIN CATCH
            ROLLBACK TRANSACTION;
            THROW;
        END CATCH
    END



    ELSE
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM Sales.Booking WHERE Id = @BookingId)
        BEGIN
            RAISERROR('Booking_Error:BK_BOOKING_NOT_FOUND', 16, 1);
            RETURN;
        END

        BEGIN TRY
            BEGIN TRANSACTION;

            UPDATE Sales.Booking
            SET
                EnquiryId       = @EnquiryId,
                BookingDate     = @BookingDate,
                BookingAmount   = @BookingAmount,
                PaymentMode     = @PaymentMode,
                TransactionId   = @TransactionId,
                BankName        = @BankName,
                BranchName      = @BranchName,
                ChequeNo        = @ChequeNo,
                ChequeDate      = @ChequeDate,
                LastUpdatedBy   = @LastUpdatedBy,
                LastUpdatedDate = GETDATE(),
                PropertyId      = @PropertyId,
                SectionId       = @SectionId,
                UnitId          = @UnitId,
                ParkingId       = @ParkingId,
                FinalSquareFtRate  = @FinalSquareFtRate,
                AgreementCost   = @AgreementCost,
                StampDuty       = @StampDuty,
                RegistrationFees= @RegistrationFees, 
                GSTAmount       = @GSTAmount,
                FundingType     = @FundingType
               WHERE Id = @BookingId;

            MERGE Sales.Customer AS target
            USING @Customers AS source
                ON target.PanNo = source.PanNo
               AND target.AadharNo = source.AadharNo
            WHEN MATCHED THEN
                UPDATE SET
                    FirstName       = source.FirstName,
                    MiddleName      = source.MiddleName,
                    LastName        = source.LastName,
                    DateOfBirth     = source.DateOfBirth,
                    Phone           = source.Phone,
                    AlternateNo     = source.AlternateNo,
                    Whatsapp        = source.Whatsapp,
                    Email           = source.Email,
                    Address         = source.Address,
                    City            = source.City,
                    State           = source.State,
                    PinCode         = source.PinCode,
                    Occupation      = source.Occupation,
                    LastUpdatedBy   = @LastUpdatedBy,
                    LastUpdatedDate = GETDATE()
            WHEN NOT MATCHED BY TARGET THEN
                INSERT
                (
                    FirstName, MiddleName, LastName, DateOfBirth,
                    PanNo, AadharNo, Phone, AlternateNo, Whatsapp,
                    Email, Address, City, State, PinCode, Occupation,
                    IsActive, LastUpdatedBy, LastUpdatedDate
                )
                VALUES
                (
                    source.FirstName, source.MiddleName, source.LastName, source.DateOfBirth,
                    source.PanNo, source.AadharNo, source.Phone, source.AlternateNo, source.Whatsapp,
                    source.Email, source.Address, source.City, source.State, source.PinCode, source.Occupation,
                    source.IsActive, @LastUpdatedBy, GETDATE()
                );

        MERGE Sales.Allotee AS target
        USING
        (
            SELECT 
                @BookingId AS BookingId,
                c.Id AS CustomerId,
                at.Id AS AlloteeTypeId
            FROM @Customers tvp
            JOIN Sales.Customer c
                ON c.PanNo = tvp.PanNo
               AND c.AadharNo = tvp.AadharNo
            JOIN Sales.AlloteeType at
                ON at.TypeName = tvp.AlloteeTypeName
        ) AS source
        ON target.BookingId = source.BookingId
           AND target.CustomerId = source.CustomerId

        WHEN MATCHED THEN
            UPDATE SET
                AlloteeTypeId   = source.AlloteeTypeId,
                LastUpdatedBy   = @LastUpdatedBy,
                LastUpdatedDate = GETDATE()

        WHEN NOT MATCHED BY TARGET THEN
            INSERT
            (
                BookingId,
                CustomerId,
                AlloteeTypeId,
                IsActive,
                LastUpdatedBy,
                LastUpdatedDate
            )
            VALUES
            (
                source.BookingId,
                source.CustomerId,
                source.AlloteeTypeId,
                1,
                @LastUpdatedBy,
                GETDATE()
            )

        WHEN NOT MATCHED BY SOURCE 
             AND target.BookingId = @BookingId
        THEN DELETE;

        COMMIT TRANSACTION;


            SELECT
                @BookingId AS BookingId,
                c.Id       AS CustomerId
             
            FROM @Customers tvp
            JOIN Sales.Customer c
                ON c.PanNo = tvp.PanNo
               AND c.AadharNo = tvp.AadharNo;

            SELECT
                @BookingId AS BookingId,
                @UnitId    AS UnitId,
                @ParkingId AS ParkingId;

            RETURN;
        END TRY
        BEGIN CATCH
            ROLLBACK TRANSACTION;
            THROW;
        END CATCH
    END
END