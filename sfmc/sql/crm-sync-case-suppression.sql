/*
  ==========================================================================
  NORTHWIND LEARNING | CRM AUDIENCE WITH OPEN-CASE SUPPRESSION
  Author: Faisal Irfan | github.com/faisal8143
  ==========================================================================
  Automation Studio query on synchronized data sources (Marketing Cloud
  Connect). Builds a promotional audience from Salesforce CRM and holds back
  anyone with an open support case.

  Source      Contact_Salesforce, Account_Salesforce   (Sales Cloud)
              Case_Salesforce                          (Service Cloud)
  Target      CRM_Promo_Audience (Overwrite, PK SubscriberKey)

  Notes       The Salesforce Contact ID is the SubscriberKey, so sends and
              tracking attach to the same person in both systems.
              In a child business unit, prefix each source with ENT.
              Synchronized tables cannot be sent to directly. This query
              creates the sendable copy.
*/

SELECT
    c.Id                AS SubscriberKey,
    c.Email             AS EmailAddress,
    c.FirstName,
    a.Name              AS AccountName,
    a.Industry,
    GETDATE()           AS BuiltAt
FROM Contact_Salesforce c
LEFT JOIN Account_Salesforce a
       ON a.Id = c.AccountId
WHERE c.Email IS NOT NULL
  AND c.HasOptedOutOfEmail = 0
  AND NOT EXISTS (
      SELECT 1
      FROM Case_Salesforce k
      WHERE k.ContactId = c.Id
        AND k.IsClosed = 0
  )
