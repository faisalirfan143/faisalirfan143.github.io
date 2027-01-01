# Faisal Irfan | Senior Marketing Cloud & Pardot Developer

Senior **Salesforce Marketing Cloud (SFMC)** and **Pardot (Account Engagement)** developer with 7 years building personalised, responsive emails and automated journeys, mostly for enterprise brands in Australia.

**Live portfolio:** https://faisalirfan143.github.io/
**LinkedIn:** https://www.linkedin.com/in/faisalirfan-sfmc
**Location:** Karachi, Pakistan. Open to remote work and relocation.

---

## Email builds

| Template | Platform | Highlights | Preview |
|---|---|---|---|
| [`unitingworld-master-template.html`](emails/unitingworld-master-template.html) | SFMC | UnitingWorld client template, 13 sections, Outlook fixes, stacked mobile layout. Shown with permission | [View](https://faisalirfan143.github.io/emails/previews/unitingworld-master.html) |
| [`nuix-executive-briefing.html`](emails/nuix-executive-briefing.html) | Pardot | Nuix client eDM, repeatable rows and editable regions. Shown with permission | [View](https://faisalirfan143.github.io/emails/previews/nuix-executive-briefing.html) |
| [`pardot-master-template.html`](emails/pardot-master-template.html) | Pardot | 11-block drag-and-drop library, `pardot-repeatable` / `pardot-region`, dark mode, VML buttons | [View](https://faisalirfan143.github.io/emails/previews/pardot-master.html) |
| [`webinar-edm-dark.html`](emails/webinar-edm-dark.html) | Pardot | Dark-by-design campaign, two-session layout that restacks on mobile, images-off safe CTAs | [View](https://faisalirfan143.github.io/emails/previews/webinar-dark.html) |
| [`responsive-master-template.html`](emails/responsive-master-template.html) | SFMC | AMPscript personalisation, hybrid layout, alias-tracked links, system-string footer | [View](https://faisalirfan143.github.io/emails/previews/sfmc-master.html) |
| [`braze-course-progress.html`](emails/braze-course-progress.html) | Braze | Liquid personalisation with defaults, `abort_message` guard, attribute-driven progress bar | [View](https://faisalirfan143.github.io/emails/previews/braze-course-progress.html) |
| [`marketo-webinar-invite.html`](emails/marketo-webinar-invite.html) | Marketo | Email 2.0 `mktoContainer` / `mktoModule`, string, colour and boolean variables, `{{my.}}` program tokens | [View](https://faisalirfan143.github.io/emails/previews/marketo-webinar-invite.html) |
| [`klaviyo-abandoned-checkout.html`](emails/klaviyo-abandoned-checkout.html) | Klaviyo | Checkout Started flow email, `event.extra.line_items` loop, preference and unsubscribe tags | [View](https://faisalirfan143.github.io/emails/previews/klaviyo-abandoned-checkout.html) |
| [`mailchimp-newsletter.html`](emails/mailchimp-newsletter.html) | Mailchimp | `mc:edit` regions, repeatable articles, `*\|IF:FNAME\|*` fallback greeting, compliance footer | [View](https://faisalirfan143.github.io/emails/previews/mailchimp-newsletter.html) |

Every template is tested for Outlook desktop and 365, Gmail web and app, Apple Mail and iOS, dark mode, and mobile widths from 320px.

## Case studies

| Program | Platform | What it shows |
|---|---|---|
| [Enrolment nurture journey](sfmc/journeys/enrolment-nurture-journey.md) | SFMC | Architecture, data model, Journey Builder splits, exit criteria, Sales Cloud hand-off |
| [B2B nurture + scoring & grading](pardot/programs/engagement-studio-nurture.md) | Pardot | Engagement Studio flow, scoring and grading tables, automation rules, MQL definition |

## Marketing Cloud & Pardot code

| File | What it shows |
|---|---|
| [`sfmc/ampscript/personalization.amp`](sfmc/ampscript/personalization.amp) | Ordered DE lookups, safe fallbacks, localised dates, UTM-tagged CTAs, conditional content |
| [`sfmc/ssjs/cloudpage-form-handler.ssjs`](sfmc/ssjs/cloudpage-form-handler.ssjs) | CloudPage POST handler: validation, honeypot spam trap, DE upsert, error logging, JSON response |
| [`sfmc/cloudpages/landing-page.html`](sfmc/cloudpages/landing-page.html) | CloudPage with a self-posting form: SSJS checks, consent record, upsert, error log ([live demo](https://faisalirfan143.github.io/sfmc/cloudpages/landing-page-demo.html)) |
| [`sfmc/cloudpages/nuix-landing-page-demo.html`](sfmc/cloudpages/nuix-landing-page-demo.html) | Nuix landing page template, converted from Pardot to a CloudPage. Shown with permission ([live demo](https://faisalirfan143.github.io/sfmc/cloudpages/nuix-landing-page-demo.html)) |
| [`sfmc/cloudpages/preference-center.html`](sfmc/cloudpages/preference-center.html) | CloudPage preference centre: UpsertData, LogUnsubEvent global unsubscribe, accessible form |
| [`sfmc/ssjs/wsproxy-triggered-send.ssjs`](sfmc/ssjs/wsproxy-triggered-send.ssjs) | WSProxy triggered send with retry and logging |
| [`sfmc/sql/dedupe-latest-enquiry.sql`](sfmc/sql/dedupe-latest-enquiry.sql) | ROW_NUMBER dedupe keeping the latest enquiry per person |
| [`sfmc/sql/engaged-subscribers-90d.sql`](sfmc/sql/engaged-subscribers-90d.sql) | Automation Studio engagement scoring on `_Open`, `_Click`, `_Bounce` and `_Subscribers` |
| [`sfmc/integration/mc-client.js`](sfmc/integration/mc-client.js) | REST and SOAP client: token renewal, batching, retries, paging ([tests](sfmc/integration/mc-client.test.js)) |
| [`sfmc/sql/crm-sync-case-suppression.sql`](sfmc/sql/crm-sync-case-suppression.sql) | Synchronized Sales Cloud and Service Cloud data, open cases held back |
| [`sfmc/sql/channel-eligibility.sql`](sfmc/sql/channel-eligibility.sql) | One channel per contact across WhatsApp, SMS, push and email |
| [`sfmc/operations/troubleshooting-runbook.md`](sfmc/operations/troubleshooting-runbook.md) | Fault finding for journeys, data sync, rendering and delivery |
| [`sfmc/operations/uat-deployment-checklist.md`](sfmc/operations/uat-deployment-checklist.md) | UAT, go-live, rollback and first 24 hours |
| [`pardot/form-styles.css`](pardot/form-styles.css) | Accessible, responsive styles for Pardot's default form markup |
| [`pardot/landing-pages/layout-template.html`](pardot/landing-pages/layout-template.html) | Pardot layout template with editable regions and branded form card |
| [`pardot/form-handler-integration.js`](pardot/form-handler-integration.js) | Custom form to Pardot form handler with attribution capture and validation |

## Repository structure

```
faisalirfan143.github.io/
├── index.html                  Portfolio site (GitHub Pages)
├── assets/img/                 Brand images used by the emails
├── emails/
│   ├── pardot-master-template.html
│   ├── webinar-edm-dark.html
│   ├── responsive-master-template.html
│   └── previews/               Same emails with sample data filled in
├── sfmc/
│   ├── ampscript/
│   ├── ssjs/
│   ├── sql/
│   ├── integration/            REST and SOAP client with tests
│   └── operations/             Troubleshooting runbook, UAT checklist
└── pardot/
```

## Skills

**Salesforce Marketing Cloud:** Journey Builder · Automation Studio · Email Studio · Content Builder · CloudPages · Contact Builder · AMPscript · SSJS · SQL · Data Extensions · REST and SOAP APIs · Marketing Cloud Next

**Pardot / Account Engagement:** Email and landing page templates · Forms and form handlers · Engagement Studio · Lists and segmentation · Scoring and grading

**Email development:** Hand-coded HTML/CSS emails · Hybrid responsive layouts · Outlook/MSO fixes · Dark mode · Accessibility · Rendering QA

**Certifications:** 7 active Salesforce credentials, including Marketing Cloud Engagement Developer and Marketing Cloud Next Consultant

## Experience

- **Monks** (formerly Media.Monks), Marketing Cloud Developer: SFMC and Pardot builds for Australian enterprise clients in higher education, healthcare, manufacturing, software and non-profit.
- **Destined** (2019–2022): Frontend Developer: Salesforce marketing emails, landing pages and forms for Australian clients.

## A note on the samples

Nuix and UnitingWorld work is shown with permission. All other templates use **Northwind Learning**, a fictional brand. Other client work is under NDA, so these builds show the same patterns and standards I ship in production without any client code, copy or assets.

## Contact

Open to full-time roles and freelance SFMC / Pardot / email development projects. Reach me on [LinkedIn](https://www.linkedin.com/in/faisalirfan-sfmc).
