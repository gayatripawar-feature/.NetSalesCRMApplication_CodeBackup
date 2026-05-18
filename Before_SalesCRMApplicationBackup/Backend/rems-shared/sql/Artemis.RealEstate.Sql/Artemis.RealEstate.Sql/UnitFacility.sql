CREATE TABLE [Inventory].[UnitFacility]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    UnitId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Unit](Id),
    FacilityId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Facility](Id),
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
