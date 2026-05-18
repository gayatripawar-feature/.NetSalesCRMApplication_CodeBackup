CREATE TABLE [Sales].[LeadReactivationRequest]
(
	[Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
	 LeadId BIGINT NOT NULL,
	 RequestedBy VARCHAR(50) NOT NULL,
	 RequestedDate DATETIME NOT NULL,
	 ReactivationReason VARCHAR(255) NOT NULL,
	 Activationstatus VARCHAR(20) NOT NULL DEFAULT 'Pending',
	 ApprovedBy VARCHAR(50)  NULL,
	 ApprovedDate DATETIME  NULL,
	Remarks VARCHAR(50) NULL,
	 LastUpdatedDate DATETIME NOT NULL DEFAULT CONVERT(datetimeoffset, GETDATE()) AT TIME ZONE 'India Standard Time',
	 CONSTRAINT fk_LeadReactivationRequest FOREIGN KEY (LeadId) REFERENCES [Sales].Lead(Id)
)
