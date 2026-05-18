CREATE TABLE [Inventory].[UnitReserved]
(
	[Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1), 
    [BookingId] INT NOT NULL, 
    [UnitId] INT NOT NULL, 
    [ParkingId] INT NULL, 
    [LastUpdatedDate] DATETIME NOT NULL DEFAULT GETDATE(), 
    [LastUpdatedBy] NVARCHAR(50) NOT NULL,
    CONSTRAINT FK_UnitReserved_UnitId FOREIGN KEY (UnitId) REFERENCES [Inventory].[Unit](Id),
    CONSTRAINT FK_UnitReserved_ParkingId FOREIGN KEY (ParkingId) REFERENCES [Inventory].[PropertyParking](Id),
    CONSTRAINT UQ_UnitReserved_BookingId UNIQUE (BookingId),
    CONSTRAINT UQ_UnitReserved_ParkingId UNIQUE (ParkingId),
    CONSTRAINT UQ_UnitReserved_UnitId UNIQUE (UnitId)

)
