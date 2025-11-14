/**
 * @schema functional
 * Contains tables and logic related to the core business features and entities.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'functional')
BEGIN
    EXEC('CREATE SCHEMA functional');
END
GO
