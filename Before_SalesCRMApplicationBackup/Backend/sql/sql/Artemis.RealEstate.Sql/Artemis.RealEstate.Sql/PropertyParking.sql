CREATE TABLE [Inventory].[PropertyParking]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT NOT NULL,
    ParkingType NVARCHAR(50),   -- Basement, Podium, Open, Stilt
    ParkingSlot VARCHAR(25) NOT NULL,
    Dimensions VARCHAR(25) NOT NULL,
	Status VARCHAR(25) NOT NULL,
	Description VARCHAR(25) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL,
    CONSTRAINT FK_PropertyParking_PropertyId FOREIGN KEY (PropertyId) REFERENCES [Inventory].[Property](Id)
)
