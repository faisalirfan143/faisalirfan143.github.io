# Marketing Cloud troubleshooting runbook

**Author:** Faisal Irfan · [github.com/faisal8143](https://github.com/faisal8143)

Four faults, each checked from the cheapest test to the most expensive.
First rule for all four: pick **one affected contact** and follow that person
through every step. A single contact shows where the chain breaks.

---

## 1. A contact did not get a journey email

| Check | Where | If it fails |
|---|---|---|
| Did the contact enter? | Journey history, filtered by Contact Key | Check the entry source ran, then entry filter and re-entry setting |
| Which version are they in? | Journey version list | Contacts finish on the version they entered, so a fix in a new version will not reach them |
| Where are they now? | Journey history | Still in a wait, or left through a goal or exit rule |
| Was the send attempted? | `_Sent` data view by SubscriberKey | Nothing there: look at unsubscribe status, suppression lists and the AMPscript `RaiseError` path |
| Was it delivered? | `_Bounce` data view | Read the bounce category before anyone resends |

## 2. CRM data is missing or old

1. Compare one record in Salesforce and in the synchronized table. Is it missing, or just old?
2. Check the sync status and the last run time in Contact Builder.
3. Missing field: confirm the field is selected for the sync, and that the integration user can see it.
4. Synchronized table is right but the audience is wrong: the SQL query ran before the sync finished. Move the query later.
5. Duplicate people: compare keys. A Lead ID, a Contact ID and an email address used as keys become three contacts.

## 3. The email looks broken

1. Get the exact client, version and a screenshot. "Outlook" is several different engines.
2. Test the **sent** HTML, not the template. AMPscript output is often the cause.
3. Outlook on Windows: look at missing table widths, padding on links and absent VML.
4. Gmail cut off at the bottom: check the HTML size. Gmail clips large messages, which can hide the unsubscribe link.
5. Remove blocks by half until it renders correctly. The last block removed holds the fault.

## 4. SMS, push or WhatsApp did not arrive

1. Check opt-in for **that channel**. Email consent does not cover SMS or WhatsApp.
2. Check the number has a country code and no leading zero after it.
3. Push: confirm the app registered this Contact Key and notifications are allowed on the device.
4. WhatsApp: confirm the template is approved and its variables are all filled.
5. Check quiet hours and send windows. The message may be held, not lost.

---

## Root cause note

One page at most, written after a production fault:

| Field | Example (fictional) |
|---|---|
| What people saw | 1,140 contacts got the reminder after they had applied |
| When it started and stopped | 09:00 to 11:20, 4 March |
| Cause | The application import ran at 10:00, after the 09:00 exit check |
| Why testing missed it | Test contacts were updated by hand, so timing was never tested |
| Fix | Import moved to 08:00, journey waits for the import to finish |
| Prevention | UAT now includes one contact whose data changes mid-journey |
