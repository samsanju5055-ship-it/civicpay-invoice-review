import React, { useMemo, useRef, useState } from "react";

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
// Default extracted data shown once a document has been uploaded.
// In production this would be returned by an OCR / document-AI service.
const northstar = {
  vendor: "Northstar Office Supplies Ltd",
  invoiceNumber: "NS-10482",
  invoiceDate: "2026-11-28",
  dueDate: "2026-12-28",
  poNumber: "PO-2026-0914",
  vat: 249.6,
  total: 1497.6,
  lines: [
    {
      description: "A4 recycled copier paper - 100 reams",
      quantity: 10,
      total: 385,
    },
    { description: "Ergonomic desk chair, black", quantity: 4, total: 863 },
  ],
};
// Demo-only extraction fixtures. Uploading a supplied PDF with one of these
// names selects the matching data set, so the validation flows are repeatable.
const samples = {
  "brightline-approved": {
    vendor: "Brightline Utilities Ltd",
    invoiceNumber: "BU-7761",
    invoiceDate: "2026-11-29",
    dueDate: "2026-12-29",
    poNumber: "PO-2026-1221",
    vat: 128,
    total: 768,
    lines: [
      {
        description: "Community centre electricity supply",
        quantity: 1,
        total: 640,
      },
    ],
  },
  "northstar-duplicate": northstar,
  "arithmetic-error": {
    ...northstar,
    invoiceNumber: "NS-10483",
    lines: [northstar.lines[0], { ...northstar.lines[1], total: 836 }],
  },
  "missing-number": { ...northstar, invoiceNumber: "" },
  "credit-note": {
    ...northstar,
    vendor: "Borough Stationery Ltd",
    invoiceNumber: "CN-2208",
    vat: -24,
    total: -144,
    lines: [
      {
        description: "Credit for returned printer cartridges",
        quantity: 1,
        total: -120,
      },
    ],
  },
};
// Demo-only records that represent invoices already held by the finance system.
// A production version would fetch this data from the council payment system.
const seedHistory = [
  {
    number: "NS-10482",
    vendor: "Northstar Office Supplies Ltd",
    total: 1497.6,
    date: "28 Nov 2026",
    status: "Paid",
    tone: "paid",
  },
  {
    number: "BU-7615",
    vendor: "Brightline Utilities Ltd",
    total: 438.2,
    date: "21 Nov 2026",
    status: "Approved",
    tone: "approved",
  },
  {
    number: "BC-1489",
    vendor: "Borough Cleaning Co.",
    total: 922.8,
    date: "19 Nov 2026",
    status: "In review",
    tone: "review",
  },
];
const Icon = ({ children }) => <span className="icon">{children}</span>;

function App() {
  const inputRef = useRef(null);
  const [invoice, setInvoice] = useState(northstar);
  const [fileName, setFileName] = useState("");
  const [uploaded, setUploaded] = useState(false);
  const [view, setView] = useState("review");
  const [approved, setApproved] = useState(false);
  const [records, setRecords] = useState(seedHistory);
  const [documentRecognised, setDocumentRecognised] = useState(true);
  const [uploadError, setUploadError] = useState("");
  // These helpers update editable structured data after the clerk reviews it.
  const update = (key, value) => setInvoice((x) => ({ ...x, [key]: value }));
  const updateLine = (index, value) =>
    setInvoice((x) => ({
      ...x,
      lines: x.lines.map((line, i) =>
        i === index ? { ...line, total: value } : line,
      ),
    }));
  // Validation 1: calculate the line-item sum.
  const calculated = useMemo(
    () => invoice.lines.reduce((sum, line) => sum + Number(line.total || 0), 0),
    [invoice.lines],
  );
  // Validation 2: a duplicate requires BOTH the vendor and invoice number
  // to match an existing record. It is a warning, not an automatic rejection.
  const duplicate = records.some(
    (x) =>
      x.number.toLowerCase() === invoice.invoiceNumber.toLowerCase() &&
      x.vendor.toLowerCase() === invoice.vendor.toLowerCase(),
  );
  // Validation 3: these are the minimum fields needed to identify an invoice.
  const complete = Boolean(
    invoice.vendor &&
      invoice.invoiceNumber &&
      invoice.invoiceDate &&
      invoice.total,
  );
  // Validation 4: the arithmetic must reconcile before approval.
  const totalsMatch =
    Math.abs(calculated + Number(invoice.vat) - Number(invoice.total)) < 0.01;
  const reasons = [
    !documentRecognised && "Unable to verify this file as an invoice",
    !complete && "Missing required data",
    !totalsMatch && "Totals do not reconcile",
    duplicate && "Possible duplicate payment",
  ].filter(Boolean);
  const isSafe = !reasons.length;
  // Upload starts the review. This prototype maps our test fixture filename to
  // example extracted data. Replace this section with real OCR/API code later.
  const upload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setUploadError("Please upload an invoice as a PDF file.");
      event.target.value = "";
      return;
    }
    setUploadError("");
    const matched = Object.keys(samples).find((key) =>
      file.name.toLowerCase().includes(key),
    );
    if (matched) {
      setInvoice(samples[matched]);
      setDocumentRecognised(true);
    } else {
      // Never retain data from a previous document when extraction fails.
      // A real OCR service would return this result after inspecting the file.
      setInvoice({
        vendor: "",
        invoiceNumber: "",
        invoiceDate: "",
        dueDate: "",
        poNumber: "",
        vat: 0,
        total: 0,
        lines: [],
      });
      setDocumentRecognised(false);
    }
    setFileName(file.name);
    setUploaded(true);
    setApproved(false);
    setView("review");
  };
  // Record the clerk's decision in the in-browser history and show the result.
  // Refreshing the browser resets this demo state; production needs a database.
  const recordDecision = (status, tone) => {
    const record = {
      number: invoice.invoiceNumber || "Missing number",
      vendor: invoice.vendor || "Unknown supplier",
      total: Number(invoice.total || 0),
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status,
      tone,
    };
    setRecords((current) => [
      record,
      ...current.filter(
        (row) =>
          !(row.number === record.number && row.vendor === record.vendor),
      ),
    ]);
    setApproved(status === "Approved");
    setView("history");
  };
  if (!uploaded)
    return (
      <div className="upload-screen">
        <div className="upload-card">
          <div className="logo dark">
            <span className="logo-mark">C</span>
            <span>
              Civic<span>Pay</span>
            </span>
          </div>
          <p className="eyebrow">ACCOUNTS PAYABLE / INVOICE REVIEW</p>
          <h1>
            Upload an invoice
            <br />
            for review.
          </h1>
          <p>
            Upload a supplier invoice and CivicPay will capture key details, run
            safety checks and prepare it for a clerk to review.
          </p>
          <button
            className="upload-action"
            onClick={() => inputRef.current?.click()}
          >
            <Icon>↑</Icon> Upload invoice
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={upload}
          />
          {uploadError && <p className="upload-error">{uploadError}</p>}
          <small>PDF only · No payment is created by this tool.</small>
          <div className="trust-row">
            <span>✓ Editable extraction</span>
            <span>✓ Duplicate-risk checks</span>
            <span>✓ Clerk remains in control</span>
          </div>
        </div>
      </div>
    );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">C</span>
          <span>
            Civic<span>Pay</span>
          </span>
        </div>
        <nav>
          <button
            className={view === "review" ? "active" : ""}
            onClick={() => setView("review")}
          >
            ▦ Invoice review
          </button>
          <button
            className={view === "history" ? "active" : ""}
            onClick={() => setView("history")}
          >
            ◫ Invoice history <b>{records.length}</b>
          </button>
        </nav>
        <div className="side-bottom">
          ⌁ Clerk workspace
          <br />
          <small>Secure review environment</small>
        </div>
      </aside>
      <main>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <button
            className={view === "review" ? "active" : ""}
            onClick={() => setView("review")}
          >
            Invoice review
          </button>
          <button
            className={view === "history" ? "active" : ""}
            onClick={() => setView("history")}
          >
            Invoice history <span>{records.length}</span>
          </button>
        </nav>
        <header className="topbar">
          <div>
            <p className="crumb">
              ACCOUNTS PAYABLE <span>/</span>{" "}
              {view === "history" ? "INVOICE HISTORY" : "INVOICE REVIEW"}
            </p>
            <h1>{view === "history" ? "Invoice history" : "Review invoice"}</h1>
          </div>
          <div className="user">
            <span className="avatar">AR</span>
            <span>
              Alex Reid
              <br />
              <small>Accounts clerk</small>
            </span>
          </div>
        </header>
        <div className="content">
          {view === "history" ? (
            <History records={records} />
          ) : (
            <>
              <section className={`decision-card ${isSafe ? "safe-card" : ""}`}>
                <div className={`decision-icon ${isSafe ? "ready" : "hold"}`}>
                  <Icon>{isSafe ? "✓" : "!"}</Icon>
                </div>
                <div className="decision-copy">
                  <p className="eyebrow">REVIEW RESULT</p>
                  <h2>
                    {approved
                      ? "Ready for approval"
                      : isSafe
                        ? "Safe to approve"
                        : "Needs a human look"}
                  </h2>
                  <p>
                    {approved
                      ? "Review recorded. A separate authorised officer must approve payment."
                      : !documentRecognised
                        ? "This file is not recognised as a supported invoice. Check the source document or upload a valid invoice."
                        : isSafe
                          ? "The required fields are present and invoice totals reconcile."
                          : reasons.join(" · ")}
                  </p>
                </div>
                <button
                  className="primary"
                  onClick={() =>
                    recordDecision(
                      isSafe ? "Approved" : "On hold",
                      isSafe ? "approved" : "review",
                    )
                  }
                >
                  {isSafe
                    ? "Approve and add to history"
                    : "Keep on hold and add to history"}
                </button>
              </section>
              <div className="workspace">
                <section className="invoice-panel">
                  <div className="panel-head">
                    <div>
                      <p className="eyebrow">SOURCE DOCUMENT</p>
                      <h2>Invoice</h2>
                    </div>
                    <button
                      className="link-button"
                      onClick={() => inputRef.current?.click()}
                    >
                      ↑ Upload new file
                    </button>
                    <input
                      ref={inputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      hidden
                      onChange={upload}
                    />
                  </div>
                  <div className="file-preview">
                    {uploadError && (
                      <p className="upload-error">{uploadError}</p>
                    )}
                    <div className="doc-page">
                      <div className="doc-brand">
                        {documentRecognised
                          ? invoice.vendor.toUpperCase()
                          : "DOCUMENT NOT VERIFIED"}
                        <br />
                        <small>SUPPLIER INVOICE</small>
                      </div>
                      <div className="doc-title">
                        {documentRecognised ? "INVOICE" : "REVIEW"}
                      </div>
                      <div className="doc-rule" />
                      <div className="doc-lines">
                        <span>Bill to: City Council</span>
                        <span>
                          Invoice no. {invoice.invoiceNumber || "[not shown]"}
                        </span>
                        <span>Invoice date: {invoice.invoiceDate}</span>
                        <span>Due date: {invoice.dueDate}</span>
                      </div>
                      <div className="doc-items">
                        <i>DESCRIPTION</i>
                        <i>AMOUNT</i>
                        {invoice.lines.map((line, i) => (
                          <>
                            <span key={`d${i}`}>{line.description}</span>
                            <b key={`t${i}`}>{money.format(line.total)}</b>
                          </>
                        ))}
                      </div>
                      <div className="doc-total">
                        TOTAL <b>{money.format(invoice.total || 0)}</b>
                      </div>
                    </div>
                    <div className="file-caption">
                      <Icon>▤</Icon>
                      <span>
                        <b>{fileName}</b>
                        <small>Page 1 of 1 · PDF</small>
                      </span>
                    </div>
                  </div>
                  <p className="source-note">
                    ⌁ Source retained for audit. Edits do not alter it.
                  </p>
                </section>
                <section className="data-panel">
                  <div className="panel-head">
                    <div>
                      <p className="eyebrow">AI EXTRACTION</p>
                      <h2>Captured data</h2>
                    </div>
                    <span className="ai-badge">✦ AI assisted</span>
                  </div>
                  <div className="review-content">
                    <p className="confidence-key">
                      <i className="dot high" /> High confidence{" "}
                      <i className="dot medium" /> Check against document
                    </p>
                    <div className="field-grid">
                      <Field
                        label="Vendor"
                        value={invoice.vendor}
                        set={(v) => update("vendor", v)}
                      />
                      <Field
                        label="Invoice number"
                        value={invoice.invoiceNumber}
                        set={(v) => update("invoiceNumber", v)}
                      />
                      <Field
                        label="Invoice date"
                        type="date"
                        value={invoice.invoiceDate}
                        set={(v) => update("invoiceDate", v)}
                      />
                      <Field
                        label="Due date"
                        type="date"
                        value={invoice.dueDate}
                        set={(v) => update("dueDate", v)}
                        medium
                      />
                      <Field
                        label="PO number"
                        value={invoice.poNumber}
                        set={(v) => update("poNumber", v)}
                        medium
                      />
                      <Field
                        label="Invoice total"
                        type="number"
                        value={invoice.total}
                        set={(v) => update("total", v)}
                      />
                    </div>
                    <div className="line-head">
                      <h3>Line items</h3>
                      <span>Amount</span>
                    </div>
                    {invoice.lines.map((line, i) => (
                      <div className="edit-line" key={i}>
                        <span>{line.description}</span>
                        <input
                          type="number"
                          value={line.total}
                          onChange={(e) => updateLine(i, e.target.value)}
                        />
                      </div>
                    ))}
                    <div className="totals">
                      <label>
                        Line item total <b>{money.format(calculated)}</b>
                      </label>
                      <label>
                        VAT{" "}
                        <input
                          type="number"
                          value={invoice.vat}
                          onChange={(e) => update("vat", e.target.value)}
                        />
                      </label>
                      <label className="grand">
                        Invoice total{" "}
                        <input
                          type="number"
                          value={invoice.total}
                          onChange={(e) => update("total", e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="checks-mini">
                      <Check ok={complete} label="Required details" />
                      <Check ok={totalsMatch} label="Totals reconcile" />
                      <Check ok={!duplicate} label="Duplicate risk" />
                    </div>
                  </div>
                </section>
              </div>
              <section className="history-preview">
                <div>
                  <p className="eyebrow">PAYMENT RECORDS</p>
                  <h2>Invoice history</h2>
                  <p>
                    Existing records are checked before an invoice can be
                    approved.
                  </p>
                </div>
                <button
                  className="link-button"
                  onClick={() => setView("history")}
                >
                  View full history →
                </button>
                <div className="history-mini">
                  {records.map((row) => (
                    <div key={`${row.number}-${row.vendor}`}>
                      <b>{row.number}</b>
                      <span>{row.vendor}</span>
                      <em className={row.tone}>{row.status}</em>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
function Field({ label, value, set, type = "text", medium }) {
  return (
    <label className="field">
      <span>
        {label}
        <i className={`dot ${medium ? "medium" : "high"}`} />
      </span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Check({ ok, label }) {
  return (
    <span className={ok ? "check-pass" : "check-fail"}>
      {ok ? "✓" : "!"} {label}
    </span>
  );
}
function History({ records }) {
  return (
    <section className="history-table">
      <div className="history-title">
        <div>
          <p className="eyebrow">PAYMENT RECORDS</p>
          <h2>Previous invoices</h2>
          <p>
            Use this record to investigate possible duplicate payments before
            approval.
          </p>
        </div>
        <span>{records.length} records</span>
      </div>
      <div className="table-head">
        <span>Invoice number</span>
        <span>Supplier</span>
        <span>Date</span>
        <span>Amount</span>
        <span>Status</span>
      </div>
      {records.map((row) => (
        <div className="table-row" key={`${row.number}-${row.vendor}`}>
          <b>{row.number}</b>
          <span>{row.vendor}</span>
          <span>{row.date}</span>
          <span>{money.format(row.total)}</span>
          <em className={row.tone}>{row.status}</em>
        </div>
      ))}
    </section>
  );
}
export default App;
