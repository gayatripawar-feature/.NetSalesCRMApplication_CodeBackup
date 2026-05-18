CREATE PROCEDURE [Sales].[sp_SaveUpdateLeadEngagement]
(

    @LeadId                BIGINT,
    @Status                VARCHAR(25),
    @Type                  VARCHAR(50) = NULL,
    @NextFollowUpDate      DATE = NULL,
    @VisitScheduledDate    DATETIME = NULL,
    @Remarks               VARCHAR(255) = NULL,
    @AssignedTo            VARCHAR(50) = NULL,
    @AssignedBy            VARCHAR(50) = NULL
  )
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

 INSERT INTO Sales.LeadEngagement
        (
            AssignedTo, AssignedDate, AssignedBy, LeadId,
            Type, Status, NextFollowUpDate, VisitScheduledDate, Remarks
        )
        VALUES
        (
            @AssignedTo,
            GETDATE(),
            @AssignedBy,
            @LeadId,
            @Type,
            @Status,
            @NextFollowUpDate,
            @VisitScheduledDate,
            @Remarks
        );

        DECLARE @NewId INT = SCOPE_IDENTITY();

        -- LOST logic
        
        IF UPPER(@Type) = 'LOST'
        BEGIN
        -- Insert reactivation request only if no pending approval already exists for this lead

            IF NOT EXISTS
            (
                SELECT 1
                FROM Sales.LeadReactivationRequest
                WHERE LeadId = @LeadId
                  AND Activationstatus = 'PENDING'
            )
            BEGIN
                INSERT INTO Sales.LeadReactivationRequest
                (
                    LeadId,
                    RequestedBy,
                    RequestedDate,
                    ReactivationReason,
                    Activationstatus
                 )
                VALUES
                (
                    @LeadId,
                    @AssignedBy,
                    GETDATE(),
                   ISNULL(NULLIF(@Remarks,''), 'LEAD MARKED AS LOST'),
                   'PENDING'
                   );
            END
        END

        COMMIT TRANSACTION;
         SELECT @NewId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
   

END