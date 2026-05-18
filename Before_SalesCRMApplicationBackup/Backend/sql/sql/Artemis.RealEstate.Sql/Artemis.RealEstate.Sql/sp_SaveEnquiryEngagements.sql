CREATE PROCEDURE [Sales].[sp_SaveEnquiryEngagements]
(
    @EnquiryId               BIGINT,
    @Status                  VARCHAR(25),
    @Type                   VARCHAR(50) = NULL,
    @NextFollowUpDate         DATE = NULL,
    @LastVisitDate             DATETIME = NULL,
    @NextVisitScheduledDate    DATETIME = NULL,
    @Remarks               VARCHAR(255) = NULL,
    @AssignedTo            VARCHAR(50) = NULL,
    @AssignedBy            VARCHAR(50) = NULL
  )
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
 INSERT INTO Sales.EnquiryEngagement
        (
            AssignedTo, AssignedDate, AssignedBy, EnquiryId,
            Type, Status, NextFollowUpDate, LastVisitDate , NextVisitScheduledDate, Remarks
        )
        VALUES
        (
            @AssignedTo,
            GETDATE(),
            @AssignedBy,
            @EnquiryId,
            @Type,
            @Status,
            @NextFollowUpDate,
            @LastVisitDate,
           @NextVisitScheduledDate,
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
                FROM Sales.EnquiriesReactivationRequest
                WHERE EnquiryId = @EnquiryId
                  AND Activationstatus = 'PENDING'
            )
            BEGIN
                INSERT INTO Sales.EnquiriesReactivationRequest
                (
                   EnquiryId,
                    RequestedBy,
                    RequestedDate,
                    ReactivationReason,
                    Activationstatus
                 )
                VALUES
                (
                    @EnquiryId,
                    @AssignedBy,
                    GETDATE(),
                   ISNULL(NULLIF(@Remarks,''), 'ENQUIRY MARKED AS LOST'),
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