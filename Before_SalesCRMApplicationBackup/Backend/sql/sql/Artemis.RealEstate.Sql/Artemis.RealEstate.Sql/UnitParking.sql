CREATE TABLE [Inventory].[UnitParking]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    UnitId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Unit](Id),
    ParkingId INT NULL,
    ParkingNumber NVARCHAR(50),   -- e.g., B1-12
    ParkingType NVARCHAR(50),     -- Covered, Open, Stilt, Basement
    Area DECIMAL(18,2) NULL,      -- size of the slot
    IsReserved BIT DEFAULT 1,     -- reserved for the unit
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
