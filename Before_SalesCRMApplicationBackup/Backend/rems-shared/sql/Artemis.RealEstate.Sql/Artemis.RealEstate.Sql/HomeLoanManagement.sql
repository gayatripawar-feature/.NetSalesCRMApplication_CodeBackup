CREATE TABLE [Sales].[HomeLoanManagement]
(
	Id INT NOT NULL PRIMARY KEY IDENTITY(1,1),
	UnitId INT NOT NULL,
	BankId INT NOT NULL,
	BankerId INT NOT NULL,
	LoanAccountNo DECIMAL(18,2) NOT NULL,
	LoanAmount DECIMAL(18,2) NOT NULL,
	HardCopyCollected BIT NOT NULL DEFAULT 0,        
	SanctionLetterUrl VARCHAR(100) NULL,
	LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time',
	CONSTRAINT UQ_HomeLoan_Unit_Bank_Banker UNIQUE (UnitId, BankId, BankerId)
)
