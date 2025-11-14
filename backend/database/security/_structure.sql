/**
 * @schema security
 * Contains tables and logic for authentication, authorization, users, and permissions.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'security')
BEGIN
    EXEC('CREATE SCHEMA security');
END
GO

-- Drop section (in reverse order of creation)
/*
DROP TABLE IF EXISTS [security].[loginAttempt];
DROP TABLE IF EXISTS [security].[userSession];
DROP TABLE IF EXISTS [security].[user];
*/

/**
 * @table user Stores user account information, including credentials.
 * @multitenancy false
 * @softDelete true
 * @alias usr
 */
CREATE TABLE [security].[user] (
  [idUser] INT IDENTITY(1, 1) NOT NULL,
  [name] NVARCHAR(100) NOT NULL,
  [email] NVARCHAR(255) NOT NULL,
  [passwordHash] NVARCHAR(255) NOT NULL,
  [failedLoginAttempts] INT NOT NULL DEFAULT (0),
  [lockoutEndDate] DATETIME2 NULL,
  [dateCreated] DATETIME2 NOT NULL DEFAULT (GETUTCDATE()),
  [dateModified] DATETIME2 NOT NULL DEFAULT (GETUTCDATE()),
  [deleted] BIT NOT NULL DEFAULT (0)
);
GO

/**
 * @table userSession Stores active user sessions for tracking and management.
 * @multitenancy false
 * @softDelete false
 * @alias uss
 */
CREATE TABLE [security].[userSession] (
  [idUserSession] INT IDENTITY(1, 1) NOT NULL,
  [idUser] INT NOT NULL,
  [token] NVARCHAR(512) NOT NULL, -- To store a reference or hash of the JWT
  [ipAddress] VARCHAR(45) NOT NULL,
  [userAgent] NVARCHAR(255) NOT NULL,
  [dateCreated] DATETIME2 NOT NULL DEFAULT (GETUTCDATE()),
  [dateExpires] DATETIME2 NOT NULL
);
GO

/**
 * @table loginAttempt Logs all login attempts for security monitoring.
 * @multitenancy false
 * @softDelete false
 * @alias lga
 */
CREATE TABLE [security].[loginAttempt] (
  [idLoginAttempt] INT IDENTITY(1, 1) NOT NULL,
  [emailAttempt] NVARCHAR(255) NOT NULL,
  [idUser] INT NULL, -- Null if the user doesn't exist
  [ipAddress] VARCHAR(45) NOT NULL,
  [userAgent] NVARCHAR(255) NOT NULL,
  [status] VARCHAR(20) NOT NULL, -- 'success', 'failure_email', 'failure_password', 'account_locked'
  [dateAttempt] DATETIME2 NOT NULL DEFAULT (GETUTCDATE())
);
GO

-- Constraints for [security].[user]
/**
 * @primaryKey pkUser
 * @keyType Object
 */
ALTER TABLE [security].[user]
ADD CONSTRAINT [pkUser] PRIMARY KEY CLUSTERED ([idUser]);
GO

/**
 * @index uqUser_Email
 * @type Search
 * @unique true
 * @filter Ensures unique email for active users.
 */
CREATE UNIQUE NONCLUSTERED INDEX [uqUser_Email]
ON [security].[user]([email])
WHERE [deleted] = 0;
GO

-- Constraints for [security].[userSession]
/**
 * @primaryKey pkUserSession
 * @keyType Object
 */
ALTER TABLE [security].[userSession]
ADD CONSTRAINT [pkUserSession] PRIMARY KEY CLUSTERED ([idUserSession]);
GO

/**
 * @foreignKey fkUserSession_User Foreign key to the user table.
 * @target security.user
 */
ALTER TABLE [security].[userSession]
ADD CONSTRAINT [fkUserSession_User] FOREIGN KEY ([idUser])
REFERENCES [security].[user]([idUser]);
GO

/**
 * @index ixUserSession_User
 * @type ForeignKey
 */
CREATE NONCLUSTERED INDEX [ixUserSession_User]
ON [security].[userSession]([idUser]);
GO

-- Constraints for [security].[loginAttempt]
/**
 * @primaryKey pkLoginAttempt
 * @keyType Object
 */
ALTER TABLE [security].[loginAttempt]
ADD CONSTRAINT [pkLoginAttempt] PRIMARY KEY CLUSTERED ([idLoginAttempt]);
GO

/**
 * @foreignKey fkLoginAttempt_User Foreign key to the user table.
 * @target security.user
 */
ALTER TABLE [security].[loginAttempt]
ADD CONSTRAINT [fkLoginAttempt_User] FOREIGN KEY ([idUser])
REFERENCES [security].[user]([idUser]);
GO

/**
 * @check chkLoginAttempt_Status
 * @enum 'success' Successful login
 * @enum 'failure_email' Failed due to non-existent email
 * @enum 'failure_password' Failed due to incorrect password
 * @enum 'account_locked' Failed because the account is locked
 */
ALTER TABLE [security].[loginAttempt]
ADD CONSTRAINT [chkLoginAttempt_Status] CHECK ([status] IN ('success', 'failure_email', 'failure_password', 'account_locked'));
GO
