CREATE TABLE [Sales].[Allotee]
(
	[Id] BIGINT NOT NULL PRIMARY KEY IDENTITY(1,1),
	BookingId BIGINT NOT NULL,
    CustomerId BIGINT NOT NULL,
    AlloteeTypeId INT NOT NULL,
	IsActive BIT NOT NULL DEFAULT 1,
	LastUpdatedBy VARCHAR(50) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL
	CONSTRAINT FK_Allottee_Booking FOREIGN KEY (BookingId) REFERENCES [Sales].Booking(Id),
	CONSTRAINT FK_Allottee_Customer FOREIGN KEY (CustomerId) REFERENCES [Sales].Customer(Id),
	CONSTRAINT FK_Allottee_AlloteeType FOREIGN KEY (AlloteeTypeId) REFERENCES [Sales].AlloteeType(Id)
)
