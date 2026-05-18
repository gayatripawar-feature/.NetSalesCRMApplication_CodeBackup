CREATE TABLE [Inventory].[Unit]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Property](Id),
    PropertySectionId INT NULL FOREIGN KEY REFERENCES [Inventory].[PropertySection](Id), -- optional

    UnitNumber NVARCHAR(50) NOT NULL,   -- e.g., A-101, Shop-12, Plot-5
    FloorNumber INT NULL,               -- applicable for flats/offices
    UnitType NVARCHAR(50) NOT NULL,     -- Flat, Shop, Office, Plot
    UnitConfiguration VARCHAR(50) NOT NULL,
    Bedrooms INT NULL,                  -- only for residential
    Bathrooms INT NULL,                 -- only for residential
    CarpetArea DECIMAL(18,2) NULL,
    BuiltUpArea DECIMAL(18,2) NULL,
    SuperBuiltUpArea DECIMAL(18,2) NULL,
    Dimensions NVARCHAR(100) NULL,
    Status NVARCHAR(50) NOT NULL, -- Ready, Under Construction, Available, Booked, Sold
    Price DECIMAL(18,2) NULL,
    PossessionDate DATE NULL,
    Ownership varchar(50) NOT NULL,
    CreatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time',
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
