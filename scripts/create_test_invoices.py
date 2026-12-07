from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

OUT = Path('test-invoices')
OUT.mkdir(exist_ok=True)

INVOICES = [
    ('brightline-approved.pdf', 'Brightline Utilities Ltd', 'BU-7761', '29 Nov 2026', '29 Dec 2026', [('Community centre electricity supply', 1, 640.00)], 640.00, 128.00, 768.00, 'Clean invoice - should be safe to approve.'),
    ('northstar-duplicate.pdf', 'Northstar Office Supplies Ltd', 'NS-10482', '28 Nov 2026', '28 Dec 2026', [('A4 recycled copier paper - 100 reams', 10, 385.00), ('Ergonomic desk chair, black', 4, 863.00)], 1248.00, 249.60, 1497.60, 'Duplicate candidate - should be held.'),
    ('arithmetic-error.pdf', 'Northstar Office Supplies Ltd', 'NS-10483', '28 Nov 2026', '28 Dec 2026', [('A4 recycled copier paper - 100 reams', 10, 385.00), ('Ergonomic desk chair, black', 4, 836.00)], 1248.00, 249.60, 1497.60, 'Line items do not match total - should be held.'),
    ('missing-number.pdf', 'Northstar Office Supplies Ltd', '', '28 Nov 2026', '28 Dec 2026', [('Office supplies', 1, 1248.00)], 1248.00, 249.60, 1497.60, 'Missing invoice number - should be held.'),
    ('credit-note.pdf', 'Borough Stationery Ltd', 'CN-2208', '30 Nov 2026', '30 Dec 2026', [('Credit for returned printer cartridges', 1, -120.00)], -120.00, -24.00, -144.00, 'Credit note - clerk should route to the credit-note workflow.'),
]

def gbp(value):
    return f"{'-' if value < 0 else ''}GBP {abs(value):,.2f}"

for filename, vendor, number, date, due, lines, subtotal, vat, total, note in INVOICES:
    path = OUT / filename
    c = canvas.Canvas(str(path), pagesize=A4)
    width, height = A4
    c.setFillColor(colors.HexColor('#173D66'))
    c.rect(0, height - 48 * mm, width, 48 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont('Helvetica-Bold', 20)
    c.drawString(20 * mm, height - 23 * mm, vendor)
    c.setFont('Helvetica', 9)
    c.drawString(20 * mm, height - 30 * mm, 'Supplier invoice for City Council')
    c.setFont('Helvetica-Bold', 22)
    c.drawRightString(width - 20 * mm, height - 23 * mm, 'INVOICE')
    c.setFillColor(colors.HexColor('#172236'))
    c.setFont('Helvetica-Bold', 11)
    c.drawString(20 * mm, height - 67 * mm, 'Bill to')
    c.setFont('Helvetica', 10)
    c.drawString(20 * mm, height - 74 * mm, 'City Council Accounts Payable')
    c.drawString(20 * mm, height - 81 * mm, 'Civic Centre, High Street')
    x = width - 85 * mm
    rows = [('Invoice number', number or '[not shown]'), ('Invoice date', date), ('Due date', due), ('Purchase order', 'PO-2026-0914')]
    for i, (label, value) in enumerate(rows):
        y = height - (67 + i * 8) * mm
        c.setFont('Helvetica-Bold', 9); c.drawString(x, y, label)
        c.setFont('Helvetica', 9); c.drawRightString(width - 20 * mm, y, value)
    top = height - 110 * mm
    c.setFillColor(colors.HexColor('#EAF0F6')); c.rect(20 * mm, top, width - 40 * mm, 9 * mm, fill=1, stroke=0)
    c.setFillColor(colors.HexColor('#172236')); c.setFont('Helvetica-Bold', 9)
    c.drawString(23 * mm, top + 3.3 * mm, 'DESCRIPTION'); c.drawRightString(width - 57 * mm, top + 3.3 * mm, 'QTY'); c.drawRightString(width - 20 * mm, top + 3.3 * mm, 'AMOUNT')
    y = top - 9 * mm
    c.setFont('Helvetica', 9)
    for description, qty, amount in lines:
        c.drawString(23 * mm, y, description); c.drawRightString(width - 57 * mm, y, str(qty)); c.drawRightString(width - 20 * mm, y, gbp(amount)); y -= 9 * mm
    y -= 8 * mm
    for label, value, bold in [('Subtotal', subtotal, False), ('VAT', vat, False), ('TOTAL DUE', total, True)]:
        c.setFont('Helvetica-Bold' if bold else 'Helvetica', 10 if bold else 9)
        c.drawRightString(width - 57 * mm, y, label); c.drawRightString(width - 20 * mm, y, gbp(value)); y -= 9 * mm
    c.setStrokeColor(colors.HexColor('#AEBCCD')); c.line(20 * mm, 27 * mm, width - 20 * mm, 27 * mm)
    c.setFont('Helvetica-Oblique', 8); c.setFillColor(colors.HexColor('#526174'))
    c.drawString(20 * mm, 20 * mm, f'Test fixture: {note}')
    c.save()

print(f'Created {len(INVOICES)} PDFs in {OUT.resolve()}')
