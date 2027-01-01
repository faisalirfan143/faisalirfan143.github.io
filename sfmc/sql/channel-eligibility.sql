/*
  ==========================================================================
  NORTHWIND LEARNING | ONE CHANNEL PER CONTACT (WHATSAPP, SMS, PUSH, EMAIL)
  Author: Faisal Irfan | github.com/faisal8143
  ==========================================================================
  Automation Studio query. Decides which single channel each contact gets for
  a reminder, so nobody receives the same message four times.

  Source      Campaign_Audience (one row per contact)
              Channel_Consent   (one row per contact + channel, PK on both)
  Target      Reminder_Channel  (Overwrite, PK SubscriberKey)
  Used by     a decision split in Journey Builder on SendChannel

  Rules       1. No opt-in on a channel, no message on that channel.
              2. An address that hard-failed is treated as no address.
              3. The contact's own preferred channel wins when it is usable.
              4. Otherwise: WhatsApp, then SMS, then push, then email.
              5. No usable channel: keep the row as 'None' so it is counted.
*/

SELECT
    r.SubscriberKey,
    ISNULL(r.Channel, 'None')    AS SendChannel,
    r.Address                    AS SendAddress,
    GETDATE()                    AS BuiltAt
FROM (
    SELECT
        a.SubscriberKey,
        c.Channel,
        c.Address,
        ROW_NUMBER() OVER (
            PARTITION BY a.SubscriberKey
            ORDER BY
                CASE WHEN c.Channel = a.PreferredChannel THEN 0 ELSE 1 END,
                CASE c.Channel
                    WHEN 'WhatsApp' THEN 1
                    WHEN 'SMS'      THEN 2
                    WHEN 'Push'     THEN 3
                    WHEN 'Email'    THEN 4
                    ELSE 9
                END
        ) AS rn
    FROM Campaign_Audience a
    LEFT JOIN Channel_Consent c
           ON c.SubscriberKey = a.SubscriberKey
          AND c.OptedIn = 1
          AND c.HardFailed = 0
          AND c.Address IS NOT NULL
) r
WHERE r.rn = 1
