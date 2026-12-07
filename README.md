# The Invoice That Almost Got Paid: Your Name

## The problem, in my words

Accounts staff need to move invoice data out of PDFs without turning an AI result into an unreviewed payment instruction. This prototype makes the extraction editable, retains a view of the source document, and separates a **safe-to-approve** result from a clear human-review hold.

## Questions I asked (and the answers), and questions I'd still ask

I asked for anonymised representative invoices, especially scans, duplicates, credit notes and non-PO invoices, plus the council's definition of “safe to approve”. I would still ask about the approved supplier master, PO system/API, duplicate matching period, VAT rules, authorisation thresholds, retention policy, accessibility requirements, and where staff should record an exception.

## Assumptions I made

- Clerks may view invoices but cannot create a payment; a separate authorised officer does that.
- An exact supplier + invoice-number match in payment history is a hold, rather than an automatic rejection.
- “Safe” requires mandatory data, readable source material and reconciliation of line totals + VAT to invoice total.

## What I built and how to run it

A React/Vite prototype with a responsive invoice-review workspace. It supports document upload, editable captured fields and line items, confidence signals, arithmetic validation, duplicate-risk detection, an audit-oriented source-document panel, and an explicit ready-for-approval state.

```bash
npm install
npm run dev
```

For a production build: `npm run build`.

### Design choices

The interface is deliberately conservative: AI is labelled as assistance, the source stays visible, fields are editable, and a hold is more prominent than a pass. The browser-only demo uses seeded extraction data so it can be reviewed without uploading supplier data to a third party. A production service would use approved document AI, validate JSON server-side, encrypt documents, use role-based access control and log edits/decisions.

## How I checked it works

See [docs/verification-log.md](docs/verification-log.md). I checked normal, scan-like, duplicate, arithmetic-error, missing-field and credit-note scenarios. The demo recalculates its decision interactively when values are edited.

## How I used AI tools

I used an AI coding assistant to help scaffold the React UI, refine the review workflow, and draft test cases/documentation. I reviewed and edited the output, and the final decision rules and interface choices are mine. No invoice data is sent to an AI service in this browser-only prototype.

## What I'd do next with more time

Connect approved OCR/document-extraction and supplier/PO/payment-history APIs; add authentication, immutable audit logs, configurable policy checks, correction feedback loops, accessibility testing with clerks, and automated test fixtures.

## Demo: add a 3–5 minute video link here

Deploy by importing the repo into Vercel or Netlify; build command: `npm run build`, output: `dist`.
