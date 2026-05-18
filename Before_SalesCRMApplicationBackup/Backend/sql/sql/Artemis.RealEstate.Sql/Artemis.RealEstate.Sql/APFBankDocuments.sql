CREATE TABLE [Inventory].[APFBankDocuments]
(
[Id] INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
[BankId] INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[APFBanks](Id),
[PropertyId] INT NOT NULL FOREIGN KEY REFERENCES [Inventory].[Property](Id),
[DocumentUrl] VARCHAR(500) NOT NULL, 
[IsActive] BIT NULL,        
[LastUpdatedDate] DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
);