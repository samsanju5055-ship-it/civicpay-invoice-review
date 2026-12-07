# The Invoice That Almost Got Paid: Ramaiah Sanjeev

## The problem, in my words

Council accounts teams receive many supplier invoices as PDFs and scans. Manually retyping details is slow and can cause costly mistakes, including duplicate payments. The tool should help a clerk extract key invoice data while making it clear what is safe to approve and what needs human investigation.

This prototype treats AI output as a draft for review, not as a payment instruction. The clerk can see the source summary, edit the captured values, inspect checks, and record either an approval or a hold.

## Questions I asked (and the answers), and questions I'd still ask

I asked for anonymised representative invoices, including scans, duplicates, credit notes, multi-page invoices and non-PO invoices. I also asked how the council defines “safe to approve”. I have not received answers yet, so I carried on with the assumptions below.

Questions I would still ask the council:

- Which formats must be supported at launch: text PDFs, scanned PDFs, photos, credit notes and multi-page invoices?
- What is the authoritative source for approved suppliers, purchase orders and previous payments?
- Which checks are hard blockers, which are warnings, and who may override them?
- What duplicate-matching rules should apply to invoice-number variations, supplier aliases and credit notes?
- Which users may upload, correct, approve and release payments?
- What are the council's hosting, retention, UK GDPR, accessibility and audit-log requirements?

## Assumptions I made

- A clerk can review and record a decision, but cannot create or release a payment.
- Invoice files must be PDFs. The UI rejects other file types.
- A matching supplier **and** invoice number in history is a duplicate-risk hold, not an automatic rejection.
- An invoice is only safe to approve when mandatory fields are present and `line items + VAT = invoice total`.
- Unknown or unrecognised documents are held and their previous extracted data is cleared; the tool must never reuse data from an earlier invoice.
- History is temporary browser state in this demo. A real council implementation would use the finance/payment system as the source of truth.

## What I built and how to run it

I built a responsive React/Vite prototype named **CivicPay**.

### Main workflow

1. The clerk starts at a PDF-only **Upload invoice** screen.
2. A recognised test invoice displays structured invoice data: vendor, invoice number, dates, PO number, line items, VAT and total.
3. The clerk can correct fields and line-item amounts.
4. The tool runs required-field, arithmetic and duplicate-risk checks.
5. The clerk records either **Approve and add to history** or **Keep on hold and add to history**.
6. The invoice-history view shows invoice number, supplier, date, amount and status. It is also reachable from mobile navigation.

### Safety behaviour

- Uploads are restricted to PDFs; non-PDF attempts show a clear error.
- Unknown PDFs clear captured fields and show **Unable to verify this file as an invoice**.
- A duplicate is detected by comparing the uploaded vendor and invoice number with existing history records.
- A hold is more visually prominent than an approval.
- The history table records the clerk's decision in the active browser session.

### Run locally

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite. To create a production build:

```bash
npm run build
```

The built files are written to `dist/`.

### Test invoices

Five PDF fixtures are in [`test-invoices/`](test-invoices/):

- `brightline-approved.pdf` - clean invoice; it can be approved.
- `northstar-duplicate.pdf` - matches a seeded paid invoice; it is held for duplicate risk.
- `arithmetic-error.pdf` - its line items and total do not reconcile; it is held.
- `missing-number.pdf` - missing invoice number; it is held.
- `credit-note.pdf` - negative values; it should be routed for human review.

This browser-only prototype maps those test-fixture names to predictable extracted data. It does **not** claim to perform real OCR on arbitrary PDFs; an unrecognised file is safely held instead.

## How I checked it works

I checked the build with:

```bash
npm run build
```

I manually tested PDF-only upload validation, each of the five supplied test invoices, editable fields, totals recalculation, duplicate detection, decision recording, history updates and mobile history navigation.

The detailed results, including known errors and limits, are in [`docs/verification-log.md`](docs/verification-log.md). The council questions and assumptions are also available in [`docs/questions-and-assumptions.md`](docs/questions-and-assumptions.md).

## How I used AI tools

I used an AI coding assistant to help scaffold and refine the React interface, create example PDF fixtures, draft documentation and identify safety cases. I reviewed, edited and tested the code myself. The decision rules, test scenarios and final design choices are mine.

No supplier data is sent to an AI provider in this browser-only prototype.

## What I'd do next with more time

- Integrate an approved OCR/document-AI service to classify real PDFs and return validated structured JSON.
- Add supplier-master, PO and payment-history integrations from council systems.
- Replace browser-only history with an encrypted database and immutable audit log.
- Add authentication, role-based permissions, approval thresholds and an exception/override flow.
- Support scans, multi-page documents, credit notes and supplier-name matching.
- Add automated unit, integration and accessibility tests with council-provided anonymised fixtures.

## Demo: [Live CivicPay prototype](https://civicpay-invoice-review.vercel.app/)

GitHub repository: [civicpay-invoice-review](https://github.com/samsanju5055-ship-it/civicpay-invoice-review)

Live deployment: [https://civicpay-invoice-review.vercel.app/](https://civicpay-invoice-review.vercel.app/)

Live demo video recording: https://drive.google.com/file/d/1HlyFPeoiUmCFA8ie44v1LT8OzbDtmNEN/view?usp=sharing
