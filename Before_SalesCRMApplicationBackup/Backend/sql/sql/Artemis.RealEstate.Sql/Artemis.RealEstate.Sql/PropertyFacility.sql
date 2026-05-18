CREATE TABLE [Inventory].[PropertyFacility]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Property](Id),
    FacilityId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Facility](Id),
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
