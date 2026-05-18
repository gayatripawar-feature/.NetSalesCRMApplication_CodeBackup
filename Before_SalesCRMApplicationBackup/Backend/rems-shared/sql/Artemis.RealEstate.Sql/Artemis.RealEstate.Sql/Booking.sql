CREATE TABLE [Sales].[Booking]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	EnquiryId BIGINT NOT NULL,
	PropertyId INT NOT NULL,
	BookingDate DATETIME NULL,
	BookingAmount DECIMAL(18,2) NULL,
	PaymentMode VARCHAR(50) NULL,
	TransactionId VARCHAR(100) NULL,
	BankName VARCHAR(100) NULL,
	BranchName VARCHAR(100) NULL,
	ChequeNo VARCHAR(50) NULL,
	ChequeDate DATETIME NULL,
	IsCancelled BIT NOT NULL DEFAULT 0,
	CancellationDate DATETIME NULL,
	CancellationReason VARCHAR(255) NULL,
	FundingType VARCHAR(50) NULL,
	LastUpdatedBy VARCHAR(50) NOT NULL,
	LastUpdatedDate DATETIME NULL,
	[SectionId] INT NULL, 
    [UnitId] INT NULL,
	[ParkingId] INT NULL,
    [FinalSquareFtRate] DECIMAL(18, 2) NULL, 
    [AgreementCost] DECIMAL(18, 2) NULL, 
    [StampDuty] DECIMAL(18, 2) NULL, 
    [RegistrationFees] DECIMAL(18, 2) NULL, 
    [GSTAmount] DECIMAL(18, 2) NULL, 
    CONSTRAINT FK_Booking_Enquiry FOREIGN KEY (EnquiryId) REFERENCES [Sales].Enquiry(id),
	CONSTRAINT UQ_Booking_Enquiry UNIQUE (EnquiryId)
)
GO

CREATE UNIQUE NONCLUSTERED INDEX UQ_Booking_Property_Section_Unit
ON [Sales].[Booking] (PropertyId, SectionId, UnitId)
WHERE IsCancelled = 0;

GO
