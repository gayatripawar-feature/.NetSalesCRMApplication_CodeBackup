CREATE TABLE [Sales].[Enquiry]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
    [LeadId] BIGINT NOT NULL,
	Name VARCHAR(150) NOT NULL,
    Phone BIGINT NOT NULL,
    Whatsapp BIGINT NULL,
    Email VARCHAR(255) NULL,
    Address VARCHAR(255) NULL,
    Occupation VARCHAR(50) NULL,
    Company VARCHAR(50) NULL,
    Interest VARCHAR(100) NULL,
    BudgetInLakh INT NULL,
    IntendedPurchasePeriod VARCHAR(50) NULL,
    PurchaseReason VARCHAR(25) NULL,
    Source VARCHAR(50) NOT NULL,
    Remarks VARCHAR(MAX) NULL,
    Status VARCHAR(25) NOT NULL,
    LastUpdatedBy VARCHAR(50) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
    CONSTRAINT FK_Enquiry_LeadId FOREIGN KEY (LeadId) REFERENCES [Sales].Lead(Id)
)
