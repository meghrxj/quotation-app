/* eslint-disable @next/next/no-img-element */
import {
  BRANDS,
  QuotationData,
  computeTotals,
  formatINR,
  formatQty,
  isMutedLine,
  splitDescription,
} from "@/lib/company";

// HTML mirror of FormalQuotationPDF.tsx for the live preview panel.
const MAROON = "#6E1E2B";
const GRID = "#8F8A86";
const HEAD = "#F1EEEC";

const cell = "border px-1.5 py-1.5";

export default function FormalPreview({ data }: { data: QuotationData }) {
  const C = BRANDS[data.brand];
  const plainName = C.name.replace("\n", " ");
  const toLines = data.to
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const totals = data.includeTotals ? computeTotals(data.items) : null;
  const contactBits = [
    `GSTIN: ${C.gst}`,
    `Tel: ${C.phone}`,
    C.email ? `Email: ${C.email}` : "",
  ].filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[720px] bg-white px-10 py-7 text-[#1C1C1C] shadow-lg">
      {/* Letterhead */}
      <div className="text-center">
        {C.seal && <img src={C.seal} alt="" aria-hidden className="mx-auto h-11 w-11" />}
        <div
          className="mt-1.5 font-serif text-[19px] font-bold tracking-[0.14em]"
          style={{ color: MAROON }}
        >
          {plainName}
        </div>
        <div className="mt-0.5 text-[10px] text-[#5B5B5B]">
          {C.address.replace(/\n/g, ", ")}
        </div>
        <div className="text-[10px]">{contactBits.join("  |  ")}</div>
      </div>
      <div className="mt-3 border-b-2" style={{ borderColor: MAROON }} />
      <div className="mt-[2px] border-b" style={{ borderColor: MAROON }} />

      {/* Ref + date */}
      <div className="mt-3 flex justify-between text-[11px]">
        <span>
          <b>Ref. No.:</b> {data.quotationNo || "—"}
        </span>
        <span>
          <b>Date:</b> {data.date || "—"}
        </span>
      </div>

      <div className="mt-3 text-center font-serif text-[15px] font-bold tracking-[0.3em] underline underline-offset-4">
        QUOTATION
      </div>

      {/* Addressee */}
      <div className="mt-3 text-[11px] leading-5">
        <div>To,</div>
        {toLines.length === 0 ? (
          <div className="text-slate-400">Client name and address will appear here…</div>
        ) : (
          toLines.map((l, i) => (
            <div key={i} className={i === 0 ? "font-bold" : ""}>
              {l}
            </div>
          ))
        )}
      </div>
      <div className="mt-3 text-[11px]">
        <b>Sub:</b>{" "}
        {data.subject.trim() || <span className="text-slate-400">Subject will appear here…</span>}
      </div>
      <div className="mt-3 text-[11px]">Dear Sir / Madam,</div>
      <div className="mt-1 text-[11px] leading-5">
        With reference to your enquiry, we are pleased to submit our quotation for
        the following items:
      </div>

      {/* Table */}
      <table className="mt-3 w-full border-collapse text-[10px]" style={{ borderColor: GRID }}>
        <thead>
          <tr className="font-serif text-[10px] font-bold" style={{ background: HEAD }}>
            {[
              ["Sr.", "w-[6%] text-center"],
              ["Description of Goods", "w-[46%] text-left"],
              ["Unit", "w-[8%] text-center"],
              ["Qty", "w-[7%] text-center"],
              ["Rate (₹)", "w-[14%] text-right"],
              ["HSN", "w-[10%] text-center"],
              ["GST", "w-[9%] text-center"],
            ].map(([h, c]) => (
              <th key={h} className={`${cell} ${c}`} style={{ borderColor: GRID }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            const b = { borderColor: GRID };
            return (
              <tr key={item.id} className="align-top">
                <td className={`${cell} text-center`} style={b}>{i + 1}</td>
                <td className={cell} style={b}>
                  <div className="text-[11px] font-bold leading-4">
                    {title || <span className="text-slate-400">—</span>}
                  </div>
                  {details.map((d, j) => (
                    <div
                      key={j}
                      className={`mt-0.5 leading-4 ${isMutedLine(d) ? "italic text-[#5B5B5B]" : ""}`}
                    >
                      {d}
                    </div>
                  ))}
                </td>
                <td className={`${cell} text-center`} style={b}>{item.unit.trim() || "—"}</td>
                <td className={`${cell} text-center`} style={b}>{formatQty(item.qty)}</td>
                <td className={`${cell} text-right`} style={b}>{formatINR(item.rate)}</td>
                <td className={`${cell} text-center`} style={b}>{item.hsn.trim() || "—"}</td>
                <td className={`${cell} text-center`} style={b}>{item.gst.trim() || "—"}</td>
              </tr>
            );
          })}
          {totals &&
            ([
              ["Total (₹)", totals.base],
              ["GST (₹)", totals.gst],
            ] as const).map(([label, value]) => (
              <tr key={label} style={{ background: HEAD }}>
                <td colSpan={4} className={`${cell} text-right font-serif font-bold`} style={{ borderColor: GRID }}>
                  {label}
                </td>
                <td className={`${cell} text-right font-bold`} style={{ borderColor: GRID }}>
                  {formatINR(value)}
                </td>
                <td colSpan={2} className={cell} style={{ borderColor: GRID }} />
              </tr>
            ))}
        </tbody>
      </table>

      {/* Terms */}
      <div className="mt-5 font-serif text-[12px] font-bold underline">Terms &amp; Conditions:</div>
      <ol className="mt-1.5 space-y-1 text-[11px] leading-5">
        {C.terms.map((t, i) => (
          <li key={t.title} className="flex">
            <span className="w-5 shrink-0">{i + 1}.</span>
            <span>
              <b>{t.title}:</b> {t.body}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-4 whitespace-pre-line text-[11px] leading-5">
        {C.closingNote.join("\n")}
        {"\n\n"}Thanking you,
      </div>

      {/* Bank + signatory */}
      <div className="mt-5 flex items-end justify-between gap-4">
        {data.showBankDetails && C.bank ? (
          <table className="w-[52%] border-collapse text-[10px]">
            <tbody>
              <tr>
                <td colSpan={2} className={`${cell} font-serif font-bold`} style={{ borderColor: GRID, background: HEAD }}>
                  Bank Details
                </td>
              </tr>
              {[
                ["Bank Name", C.bank.name],
                ["Account No.", C.bank.account],
                ["IFSC Code", C.bank.ifsc],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td className={`${cell} w-[34%] text-[#5B5B5B]`} style={{ borderColor: GRID }}>{k}</td>
                  <td className={`${cell} font-bold`} style={{ borderColor: GRID }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div />
        )}
        <div className="text-right text-[11px]">
          <div>Yours faithfully,</div>
          <div className="mt-0.5 font-serif font-bold" style={{ color: MAROON }}>
            For {plainName}
          </div>
          {C.stamp ? (
            <img src={C.stamp} alt="" aria-hidden className="ml-auto mt-1 h-[70px] w-auto opacity-90" />
          ) : (
            <div className="h-12" />
          )}
          <div>Authorised Signatory</div>
        </div>
      </div>

      <div
        className="mt-6 border-t pt-1.5 text-center font-serif text-[9px] italic text-[#5B5B5B]"
        style={{ borderColor: MAROON }}
      >
        {C.footer} · Page 1 of 1
      </div>
    </div>
  );
}
