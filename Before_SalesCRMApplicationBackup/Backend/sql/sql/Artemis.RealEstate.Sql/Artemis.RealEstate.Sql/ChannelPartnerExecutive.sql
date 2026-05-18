CREATE TABLE [Sales].[ChannelPartnerExecutive]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	 FirmId BIGINT NOT NULL,
	 ExecutiveName VARCHAR(50) NOT NULL,
	 Designation VARCHAR(50) NULL,
	 Phone BIGINT NOT NULL,
     Email VARCHAR(255) NULL,
	 ZONE VARCHAR(100) NOT NULL,
     IsActive BIT DEFAULT 1,
	 CreatedAt DATETIME,
	 LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time',
	 CONSTRAINT fk_ChannelPartnerExecutive FOREIGN KEY (FirmId) REFERENCES [Sales].[ChannelPartnerFirm] (Id)
);
