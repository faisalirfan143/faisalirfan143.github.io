# UAT and production deployment checklist

**Author:** Faisal Irfan · [github.com/faisal8143](https://github.com/faisal8143)

Written for a journey with email, SMS and CRM data. Each line has an owner and a
pass or fail. A journey goes live when every line passes, or the business
owner accepts the failure in writing.

## 1. Before UAT

- [ ] Requirements list agreed, each with one way to prove it works
- [ ] Test contacts cover every path, including one with missing data
- [ ] Test sends can only reach internal addresses and numbers

## 2. UAT

- [ ] Every path walked from entry to exit, with the contact's history saved
- [ ] One contact's data changed mid-journey: split and exit rule respond
- [ ] Same contact entered twice: re-entry rule behaves as agreed
- [ ] Blank first name, blank product, unknown language: fallback text shows
- [ ] Emails checked in Outlook, Gmail, Apple Mail, dark mode and mobile
- [ ] Every link clicked, tracking parameters present, unsubscribe works
- [ ] Opted-out contact receives nothing on that channel
- [ ] Audience count matches the count the business expects
- [ ] Business owner signs off

## 3. Deployment

- [ ] Assets moved to production: content, Data Extensions, queries, automations, journey
- [ ] External keys, sender profile, send classification and URLs point to production
- [ ] Automation schedule checked in the account time zone
- [ ] Rollback written down: what to stop, in which order, and who can do it
- [ ] Journey activated with a small first audience

## 4. First 24 hours

- [ ] Entry count matches the source count
- [ ] Sends, bounces and errors reviewed after the first hour
- [ ] One real contact followed end to end
- [ ] Full audience released
- [ ] Handover note sent: what it does, where it lives, who to call
