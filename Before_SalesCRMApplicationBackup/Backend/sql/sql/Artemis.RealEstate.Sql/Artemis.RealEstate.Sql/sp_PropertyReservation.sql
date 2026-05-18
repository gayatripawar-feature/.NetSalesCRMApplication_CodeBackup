CREATE PROCEDURE [Inventory].[sp_PropertyReservation]
(
    @BookingId bigint,
    @UnitId INT = NULL,
    @ParkingId INT = NULL,
    @IsCancelled BIT = 0,
    @LastUpdatedBy NVARCHAR(50)
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE
        @OldUnitId INT = NULL,
        @OldParkingId INT = NULL;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- fetch existing records and use lock for concurrency
        SELECT 
            @OldUnitId = UnitId,
            @OldParkingId = ParkingId
        FROM Inventory.UnitReserved WITH (UPDLOCK, HOLDLOCK)
        WHERE BookingId = @BookingId;

        -- Cancellation 
        IF @IsCancelled = 1
        BEGIN
            -- check booking id is present in unit reserved or not
            IF NOT EXISTS(Select 1 from [Inventory].[UnitReserved] where BookingId=@BookingId)
            BEGIN
                RAISERROR('Inventory_Error:INVALID_BOOKING',16,1);
                RETURN;
            END

            IF @OldUnitId IS NOT NULL
            BEGIN
                -- Release Unit
                UPDATE Inventory.Unit
                SET Status = 'Available',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @OldUnitId;

                -- Release Parking
                IF @OldParkingId IS NOT NULL
                BEGIN
                    UPDATE Inventory.PropertyParking
                    SET Status = 'Available',
                        LastUpdatedDate = GETDATE()
                    WHERE Id = @OldParkingId;
                END

                -- Delete reservation row
                DELETE FROM Inventory.UnitReserved
                WHERE BookingId = @BookingId;
            END

            COMMIT TRANSACTION;
            RETURN;
        END
        
        -- validations
        IF @UnitId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Inventory.Unit WHERE Id = @UnitId)
        BEGIN
            RAISERROR('Inventory_Error:INVALID_UNIT',16, 1);
            RETURN;
        END

        IF @ParkingId IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM Inventory.PropertyParking WHERE Id = @ParkingId)
        BEGIN
            RAISERROR('Inventory_Error:INVALID_PARKING',16, 1);
            RETURN;
        END

        -- Prevents double booking
        IF @UnitId IS NOT NULL
        AND EXISTS (
            SELECT 1
            FROM Inventory.Unit
            WHERE Id = @UnitId
              AND Status = 'Unavailable'
              AND (@OldUnitId IS NULL OR @OldUnitId <> @UnitId)
        )
        BEGIN
            RAISERROR('Inventory_Error:UNIT_ALREADY_RESERVED',16, 1);
            RETURN;
        END

        IF @ParkingId IS NOT NULL
        AND EXISTS (
            SELECT 1
            FROM Inventory.PropertyParking
            WHERE Id = @ParkingId
              AND Status = 'Unavailable'
              AND (@OldParkingId IS NULL OR @OldParkingId <> @ParkingId)
        )
        BEGIN
            RAISERROR('Inventory_Error:PARKING_ALREADY_RESERVED',16, 1);
            RETURN;
        END

        -- Unit reservation handling

        -- New reservation
        IF @UnitId IS NOT NULL
        BEGIN
            IF @OldUnitId IS NULL
            BEGIN
                UPDATE Inventory.Unit
                SET Status = 'Unavailable',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @UnitId;
            END
            ELSE IF @OldUnitId <> @UnitId
            BEGIN
                UPDATE Inventory.Unit
                SET Status = 'Available',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @OldUnitId;

                UPDATE Inventory.Unit
                SET Status = 'Unavailable',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @UnitId;
            END
        END
        
        -- Parking status handling

        IF (
            (@OldParkingId IS NULL AND @ParkingId IS NOT NULL)
            OR (@OldParkingId IS NOT NULL AND @ParkingId IS NULL)
            OR (@OldParkingId <> @ParkingId)
        )
        BEGIN
            -- Release old parking
            IF @OldParkingId IS NOT NULL
            BEGIN
                UPDATE Inventory.PropertyParking
                SET Status = 'Available',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @OldParkingId;
            END

            -- Reserve new parking
            IF @ParkingId IS NOT NULL
            BEGIN
                UPDATE Inventory.PropertyParking
                SET Status = 'Unavailable',
                    LastUpdatedDate = GETDATE()
                WHERE Id = @ParkingId;
            END
        END

        -- upsert unit reservation

        IF @OldUnitId IS NULL
        BEGIN
            INSERT INTO Inventory.UnitReserved
            (
                BookingId,
                UnitId,
                ParkingId,
                LastUpdatedDate,
                LastUpdatedBy
            )
            VALUES
            (
                @BookingId,
                @UnitId,
                @ParkingId,
                GETDATE(),
                @LastUpdatedBy
            );
        END
        ELSE
        BEGIN
            UPDATE Inventory.UnitReserved
            SET UnitId = @UnitId,
                ParkingId = @ParkingId,
                LastUpdatedDate = GETDATE(),
                LastUpdatedBy = @LastUpdatedBy
            WHERE BookingId = @BookingId;
        END

        COMMIT TRANSACTION;

    END TRY
    BEGIN CATCH
            ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END