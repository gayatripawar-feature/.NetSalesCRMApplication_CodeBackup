CREATE TABLE [Sales].[Customer]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	FirstName VARCHAR(50) NOT NULL,
    MiddleName VARCHAR(50) NULL,
    LastName VARCHAR(50) NOT NULL,
    DateOfBirth DATE NOT NULL,
    PanNo VARCHAR(25) NOT NULL,
    AadharNo VARCHAR(15) NOT NULL,
    Phone BIGINT NOT NULL,
    AlternateNo BIGINT NULL,
    Whatsapp BIGINT NULL,
    Email VARCHAR(255) NULL,
    Address VARCHAR(255) NULL,
    City VARCHAR(100) NULL,
    State VARCHAR(100) NULL,
    PinCode INT NULL,
    Occupation VARCHAR(50) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    LastUpdatedBy VARCHAR(50) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL,
    CONSTRAINT UQ_Customer_Pan_Aadhar UNIQUE (PanNo, AadharNo)

)
