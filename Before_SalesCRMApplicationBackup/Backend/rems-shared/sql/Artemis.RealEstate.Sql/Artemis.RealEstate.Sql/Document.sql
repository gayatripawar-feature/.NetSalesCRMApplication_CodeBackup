CREATE TABLE [Sales].[Document]
(
    [Id] BIGINT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    [CustomerId] BIGINT NOT NULL 
        FOREIGN KEY REFERENCES [Sales].[Customer](Id),
    [DocumentTypeId] BIGINT NOT NULL 
        FOREIGN KEY REFERENCES [Sales].[DocumentType](Id),
    [DocumentURL] VARCHAR(500) NOT NULL,
    [UploadedDate] DATETIME NOT NULL 
        DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
);
