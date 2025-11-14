/**
 * @schema subscription
 * Contains tables and logic for managing accounts, subscriptions, and tenants.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'subscription')
BEGIN
    EXEC('CREATE SCHEMA subscription');
END
GO
