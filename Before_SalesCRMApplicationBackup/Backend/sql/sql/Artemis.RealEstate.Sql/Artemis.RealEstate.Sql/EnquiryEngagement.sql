CREATE TABLE [Sales].[EnquiryEngagement]
(
	[Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
	AssignedTo VARCHAR(50) NOT NULL,
    AssignedDate DATETIME NOT NULL,
    AssignedBy VARCHAR(50) NOT NULL,
    EnquiryId BIGINT NOT NULL,
    Type VARCHAR(50) NULL,
    Status VARCHAR(25) NOT NULL,
    NextFollowUpDate DATE NULL,
    LastVisitDate DATETIME NULL,
    NextVisitScheduledDate DATETIME NULL,
    Remarks VARCHAR(255) NOT NULL,
    LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time'
    CONSTRAINT FK_EnquiryEnagagement_Enquiry FOREIGN KEY (EnquiryId) REFERENCES [Sales].Enquiry(Id)
)
