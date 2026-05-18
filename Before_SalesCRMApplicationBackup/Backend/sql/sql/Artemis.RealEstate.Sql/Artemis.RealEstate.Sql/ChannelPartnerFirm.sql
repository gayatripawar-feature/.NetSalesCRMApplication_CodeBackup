
	 Create Table [Sales].[ChannelPartnerFirm] 
	 (
	 [Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	 FirmName VARCHAR(50) NOT NULL,
	 Phone BIGINT NOT NULL,
     Email VARCHAR(255) NULL,
	 RERANO VARCHAR(30) NULL,
	 WebsiteAddress VARCHAR(50) NULL,
	 PANNo VARCHAR(20) NULL,
	 GSTNo VARCHAR(20) NULL,
	 Address VARCHAR(50) NOT NULL,
	 PinCode VARCHAR(20) NOT NULL,
	 Location VARCHAR(50)  NULL,
	 City VARCHAR(30) NOT NULL,
	 IsActive BIT DEFAULT 1,
     CreatedAt DATETIME,
	 LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
	);
