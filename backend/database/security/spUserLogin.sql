/**
 * @summary
 * Handles the user login process. It validates credentials, checks for account locks,
 * tracks login attempts, and manages session creation.
 *
 * @procedure spUserLogin
 * @schema security
 * @type stored-procedure
 *
 * @endpoints
 * - POST /api/v1/external/security/login
 *
 * @parameters
 * @param {NVARCHAR(255)} email
 *   - Required: Yes
 *   - Description: The user's email address.
 * @param {NVARCHAR(255)} passwordHash
 *   - Required: Yes
 *   - Description: The bcrypt hash of the password provided by the user.
 * @param {VARCHAR(45)} ipAddress
 *   - Required: Yes
 *   - Description: The IP address of the user making the login request.
 * @param {NVARCHAR(255)} userAgent
 *   - Required: Yes
 *   - Description: The user agent string from the user's browser.
 * @param {DATETIME2} sessionExpires
 *   - Required: Yes
 *   - Description: The expiration date for the new session token.
 *
 * @testScenarios
 * - Valid login with correct credentials.
 * - Login with incorrect email.
 * - Login with incorrect password.
 * - Login attempt on a locked account.
 * - Account gets locked after 5 failed attempts.
 * - Successful login resets failed attempts counter.
 * - Login fails if max active sessions (5) is reached.
 */
CREATE OR ALTER PROCEDURE [security].[spUserLogin]
    @email NVARCHAR(255),
    @passwordHash NVARCHAR(255),
    @ipAddress VARCHAR(45),
    @userAgent NVARCHAR(255),
    @sessionExpires DATETIME2
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @idUser INT;
    DECLARE @dbPasswordHash NVARCHAR(255);
    DECLARE @failedLoginAttempts INT;
    DECLARE @lockoutEndDate DATETIME2;
    DECLARE @activeSessions INT;

    -- Find the user by email
    SELECT
        @idUser = [usr].[idUser],
        @dbPasswordHash = [usr].[passwordHash],
        @failedLoginAttempts = [usr].[failedLoginAttempts],
        @lockoutEndDate = [usr].[lockoutEndDate]
    FROM [security].[user] [usr]
    WHERE [usr].[email] = @email AND [usr].[deleted] = 0;

    -- 1. User not found
    IF @idUser IS NULL
    BEGIN
        INSERT INTO [security].[loginAttempt] ([emailAttempt], [ipAddress], [userAgent], [status])
        VALUES (@email, @ipAddress, @userAgent, 'failure_email');

        THROW 51000, 'InvalidCredentials', 1;
        RETURN;
    END

    -- 2. Account is locked
    IF @lockoutEndDate IS NOT NULL AND @lockoutEndDate > GETUTCDATE()
    BEGIN
        INSERT INTO [security].[loginAttempt] ([idUser], [emailAttempt], [ipAddress], [userAgent], [status])
        VALUES (@idUser, @email, @ipAddress, @userAgent, 'account_locked');

        THROW 51001, 'AccountLocked', 1;
        RETURN;
    END

    -- 3. Password does not match
    IF @passwordHash <> @dbPasswordHash
    BEGIN
        SET @failedLoginAttempts = @failedLoginAttempts + 1;

        UPDATE [security].[user]
        SET [failedLoginAttempts] = @failedLoginAttempts,
            [lockoutEndDate] = CASE
                                   WHEN @failedLoginAttempts >= 5 THEN DATEADD(MINUTE, 15, GETUTCDATE())
                                   ELSE NULL
                               END
        WHERE [idUser] = @idUser;

        INSERT INTO [security].[loginAttempt] ([idUser], [emailAttempt], [ipAddress], [userAgent], [status])
        VALUES (@idUser, @email, @ipAddress, @userAgent, 'failure_password');

        THROW 51000, 'InvalidCredentials', 1;
        RETURN;
    END

    -- 4. Check active session limit
    SELECT @activeSessions = COUNT(*)
    FROM [security].[userSession] [uss]
    WHERE [uss].[idUser] = @idUser AND [uss].[dateExpires] > GETUTCDATE();

    IF @activeSessions >= 5
    BEGIN
        THROW 51002, 'SessionLimitExceeded', 1;
        RETURN;
    END

    -- 5. Success
    BEGIN TRY
        BEGIN TRAN;

        -- Reset failed attempts and unlock account
        UPDATE [security].[user]
        SET [failedLoginAttempts] = 0,
            [lockoutEndDate] = NULL,
            [dateModified] = GETUTCDATE()
        WHERE [idUser] = @idUser;

        -- Log successful attempt
        INSERT INTO [security].[loginAttempt] ([idUser], [emailAttempt], [ipAddress], [userAgent], [status])
        VALUES (@idUser, @email, @ipAddress, @userAgent, 'success');

        -- Create new session (token is a placeholder, will be updated by backend with JWT hash)
        INSERT INTO [security].[userSession] ([idUser], [token], [ipAddress], [userAgent], [dateExpires])
        VALUES (@idUser, 'pending', @ipAddress, @userAgent, @sessionExpires);

        COMMIT TRAN;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRAN;
        THROW;
    END CATCH

    /**
    * @output {UserDetails, 1, 1}
    * @column {INT} idUser
    * - Description: The unique identifier for the user.
    * @column {NVARCHAR(100)} name
    * - Description: The name of the user.
    * @column {NVARCHAR(255)} email
    * - Description: The email of the user.
    */
    SELECT
        [usr].[idUser],
        [usr].[name],
        [usr].[email]
    FROM [security].[user] [usr]
    WHERE [usr].[idUser] = @idUser;

END;
GO
