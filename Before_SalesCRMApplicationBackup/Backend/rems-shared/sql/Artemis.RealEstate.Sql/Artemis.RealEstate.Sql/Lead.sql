CREATE TABLE [Sales].[Lead]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	Name VARCHAR(150) NOT NULL,
    Phone BIGINT NOT NULL,
    Email VARCHAR(255) NULL,
    Address VARCHAR(255) NULL,
    Interest VARCHAR(100) NULL,
    Source VARCHAR(50) NOT NULL,
    SourceDetails VARCHAR(150) NULL,
    IsActive BIT DEFAULT 1,
    LastUpdatedBy VARCHAR(50) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
)
