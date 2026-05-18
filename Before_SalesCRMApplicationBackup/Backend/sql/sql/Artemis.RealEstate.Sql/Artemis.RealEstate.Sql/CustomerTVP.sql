CREATE TYPE [Sales].[CustomerTVP] AS TABLE(
	[FirstName] [varchar](50) NOT NULL,
	[MiddleName] [varchar](50) NULL,
	[LastName] [varchar](50) NOT NULL,
	[DateOfBirth] [date] NOT NULL,
	[PanNo] [varchar](25) NOT NULL,
	[AadharNo] [varchar](12) NOT NULL,
	[Phone] [bigint] NOT NULL,
	[AlternateNo] [bigint] NULL,
	[Whatsapp] [bigint] NULL,
	[Email] [varchar](255) NULL,
	[Address] [varchar](255) NULL,
	[City] [varchar](100) NULL,
	[State] [varchar](100) NULL,
	[PinCode] [int] NULL,
	[Occupation] [varchar](50) NULL,
	[IsActive] [bit] NULL,
	[LastUpdatedBy] [varchar](50) NOT NULL,
	[AlloteeTypeName] [varchar](50) NOT NULL
)
GO