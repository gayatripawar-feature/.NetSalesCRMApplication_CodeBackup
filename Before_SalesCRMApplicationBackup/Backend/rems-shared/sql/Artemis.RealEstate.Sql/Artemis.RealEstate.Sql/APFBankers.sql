CREATE TABLE [Inventory].[APFBankers]
(
[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
[BankerName] VARCHAR(500) NOT NULL,
[MobileNo] VARCHAR(500) NOT NULL,
[BankId] INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[APFBanks](Id), 
[IsActive] BIT NULL,        
[LastUpdatedDate] DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
);