CREATE TABLE [Sales].[LeadEngagement]
(
	[Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
	AssignedTo VARCHAR(50) NOT NULL,
    AssignedDate DATETIME NOT NULL,
    AssignedBy VARCHAR(50) NOT NULL,
    LeadId BIGINT NOT NULL,
    Type VARCHAR(50) NULL,
    Status VARCHAR(25) NOT NULL,
    NextFollowUpDate DATE NULL,
    VisitScheduledDate DATETIME NULL,
    Remarks VARCHAR(255) NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
    CONSTRAINT FK_LeadEngagement_Lead FOREIGN KEY (LeadId) REFERENCES [Sales].Lead(Id)
)
