# Questions & Assumptions

## Questions for the council

1. Which invoice types and formats must be supported at launch (PDFs, photos, emailed PDFs, credit notes, multi-page invoices)?
2. What data source is authoritative for suppliers, purchase orders and previous payments?
3. What must block approval, what needs a warning, and what can be overridden?
4. How should duplicate detection work for invoice-number variations, credit notes and repeat supplier invoices?
5. Which roles may upload, correct, approve and release payments?
6. What are the retention, hosting, UK GDPR, security and audit-log requirements?
7. Is there a current accessibility standard, browser/device estate and target processing time?

## Assumptions used in this prototype

- The UI is for an internal council clerk using a desktop browser.
- Uploading and reviewing must not automatically create a payment.
- The reference invoice is in GBP and has standard VAT.
- A duplicate candidate requires human confirmation before processing.
- PO matching and supplier verification require an authoritative data source and are future integrations.
