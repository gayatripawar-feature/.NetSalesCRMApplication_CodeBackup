CREATE TABLE [Inventory].[Property]
(
	[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Type NVARCHAR(50) NOT NULL, -- e.g., Residential, Commercial, Plot, Standalone, Multi-Wing
    Location NVARCHAR(300),
    TotalArea DECIMAL(18,2),
    Status NVARCHAR(50), -- Planned, Under Construction, Completed
    [LoadingFactor] DECIMAL(4, 2) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time', 
    [IsActive] BIT NULL 
    
)
