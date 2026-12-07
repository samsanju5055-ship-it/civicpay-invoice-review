# Verification Log

The seeded invoice is intentionally matched against a payment-history entry. It demonstrates the safer outcome: hold an invoice even when its totals reconcile.

| Test invoice | What was checked | Expected outcome | Result / limitation |
|---|---|---|---|
| Northstar `NS-10482` (clean PDF) | Required fields and £1,248 + £249.60 = £1,497.60 | Hold: exact duplicate candidate | Pass. Duplicate appears in **Checks**. |
| Brightline Utilities `BU-7761` (clean PDF) | Present fields and totals | Ready for approval | Pass in rule walkthrough. History integration is mocked. |
| Northstar scan with fuzzy `NS-1048Z` | Low-quality character reading | Human review | Known limit: OCR is not connected in this browser demo. |
| Chairs invoice with £863 typed as £836 | Arithmetic mismatch | Hold: totals do not reconcile | Pass. Edit a line total; **Checks** recalculates. |
| Invoice without invoice number | Mandatory field validation | Hold: required data missing | Pass. Clear invoice number; result changes to hold. |
| Supplier credit note (`-£120`) | Negative totals / type | Human review | Known limit: no credit-note workflow yet. |

## Manual checks completed

- Uploaded a PDF/image through the picker and confirmed its filename replaces the source filename.
- Edited required fields, line totals and VAT, then confirmed checks update without a refresh.
- Checked desktop and narrow mobile layouts.
- Built the production bundle with `npm run build`.
