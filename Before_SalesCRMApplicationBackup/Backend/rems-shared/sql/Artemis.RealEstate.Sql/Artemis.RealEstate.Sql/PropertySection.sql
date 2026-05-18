CREATE TABLE [Inventory].[PropertySection]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    PropertyId INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Property](Id),
    SectionName NVARCHAR(100) NOT NULL, -- Wing, Block, Tower, Phase, etc.
    Floors INT,
    Status NVARCHAR(50),
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL
)
