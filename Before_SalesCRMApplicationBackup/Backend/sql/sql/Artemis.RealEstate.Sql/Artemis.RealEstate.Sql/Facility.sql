CREATE TABLE [Inventory].[Facility]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    FacilityName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(300),
    Area DECIMAL(18,2) NULL, -- total area (sq ft/m)
    Facing NVARCHAR(50) NULL,        -- e.g., East, Garden-facing
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
