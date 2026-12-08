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
// Black and greys only, EB Garamond (font-serif), ruled table.
const th = "px-1.5 py-1.5 text-[10px] font-semibold tracking-[0.1em] text-[#111]";
const td = "px-1.5 py-2 text-[12px]";

export default function FormalPreview({ data }: { data: QuotationData }) {
  const B = BRANDS[data.brand];
  const plainName = B.name.replace("\n", " ");
  const toLines = data.to
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const totals = data.includeTotals ? computeTotals(data.items) : null;
  const contacts = [`GSTIN ${B.gst}`, `Tel. ${B.phone}`, B.email || ""].filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[720px] bg-white px-12 py-9 font-serif text-[12px] text-[#2B2B2B] shadow-lg">
      {/* Letterhead */}
      <div className="text-center">
        <div className="text-[23px] tracking-[0.17em] text-[#111]">{plainName}</div>
        <div className="mt-1 text-[11px] tracking-[0.03em] text-[#5E5E5E]">
          {B.address.replace(/\n/g, ", ")}
        </div>
        <div className="text-[11px] tracking-[0.03em] text-[#5E5E5E]">
          {contacts.join("  ·  ")}
        </div>
      </div>
      <div className="mt-4 border-b border-[#111]" />

      {/* Title + reference */}
      <div className="mt-5 flex items-start justify-between">
        <div className="text-[14px] font-semibold tracking-[0.33em] text-[#111]">QUOTATION</div>
        <div className="text-right">
          <div>
            <b className="font-semibold text-[#111]">No.</b> {data.quotationNo || "—"}
          </div>
          <div>
            <b className="font-semibold text-[#111]">Date</b> {data.date || "—"}
          </div>
        </div>
      </div>

      {/* Addressee */}
      <div className="mt-4 leading-[1.35]">
        <div>To,</div>
        {toLines.length === 0 ? (
          <div className="text-slate-400">Client name and address will appear here…</div>
        ) : (
          toLines.map((l, i) => (
            <div key={i} className={i === 0 ? "font-semibold text-[#111]" : ""}>
              {l}
            </div>
          ))
        )}
      </div>
      <div className="mt-3.5 text-[12.5px]">
        <b className="font-semibold text-[#111]">Subject:</b>{" "}
        {data.subject.trim() || <span className="text-slate-400">Quotation for …</span>}
      </div>
      <div className="mt-3.5">Dear Sir / Madam,</div>
      <div className="mt-1">
        With reference to your enquiry, we are pleased to submit our quotation for the
        following items.
      </div>

      {/* Ruled table */}
      <table className="mt-3.5 w-full border-collapse">
        <thead>
          <tr className="border-y border-[#111]">
            <th className={`${th} w-[6%] text-center`}>NO.</th>
            <th className={`${th} w-[47%] text-left`}>DESCRIPTION</th>
            <th className={`${th} w-[8%] text-center`}>UNIT</th>
            <th className={`${th} w-[7%] text-center`}>QTY</th>
            <th className={`${th} w-[14%] text-right`}>RATE (₹)</th>
            <th className={`${th} w-[9%] text-center`}>HSN</th>
            <th className={`${th} w-[9%] text-center`}>GST</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            const last = i === data.items.length - 1 && !totals;
            return (
              <tr
                key={item.id}
                className={`align-top ${last ? "border-b border-[#111]" : "border-b border-[#C9C9C9]"}`}
              >
                <td className={`${td} text-center`}>{i + 1}</td>
                <td className={td}>
                  <div className="text-[12.5px] font-semibold leading-tight text-[#111]">
                    {title || <span className="text-slate-400">—</span>}
                  </div>
                  {details.map((d, j) => (
                    <div
                      key={j}
                      className={`mt-0.5 text-[11.5px] leading-snug ${
                        isMutedLine(d) ? "italic text-[#5E5E5E]" : ""
                      }`}
                    >
                      {d}
                    </div>
                  ))}
                </td>
                <td className={`${td} text-center`}>{item.unit.trim() || "—"}</td>
                <td className={`${td} text-center`}>{formatQty(item.qty)}</td>
                <td className={`${td} text-right`}>{formatINR(item.rate)}</td>
                <td className={`${td} text-center`}>{item.hsn.trim() || "—"}</td>
                <td className={`${td} text-center`}>{item.gst.trim() || "—"}</td>
              </tr>
            );
          })}
          {totals &&
            ([
              ["TOTAL (₹)", totals.base],
              ["GST (₹)", totals.gst],
            ] as const).map(([label, value], k) => (
              <tr key={label} className={k === 0 ? "border-t border-[#111]" : "border-b border-[#111]"}>
                <td colSpan={4} className={`${td} text-right text-[10px] font-semibold tracking-[0.1em] text-[#111]`}>
                  {label}
                </td>
                <td className={`${td} text-right text-[12.5px] font-semibold text-[#111]`}>
                  {formatINR(value)}
                </td>
                <td colSpan={2} />
              </tr>
            ))}
        </tbody>
      </table>

      {/* Terms */}
      <div className="mt-5 text-[10px] font-semibold tracking-[0.18em] text-[#111]">
        TERMS &amp; CONDITIONS
      </div>
      <ol className="mt-1.5 space-y-0.5">
        {B.terms.map((t, i) => (
          <li key={t.title} className="flex">
            <span className="w-5 shrink-0">{i + 1}.</span>
            <span>
              <b className="font-semibold text-[#111]">{t.title}.</b> {t.body}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-4">
        {B.closingNote.map((l) => (
          <div key={l}>{l}</div>
        ))}
        <div className="mt-3">Thanking you,</div>
      </div>

      {/* Bank + signatory */}
      <div className="mt-6 flex items-end justify-between gap-4">
        {data.showBankDetails && B.bank ? (
          <div className="w-1/2">
            <div className="mb-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#111]">
              BANK DETAILS
            </div>
            {[
              ["Bank", B.bank.name],
              ["Account No.", B.bank.account],
              ["IFSC", B.bank.ifsc],
            ].map(([k, v]) => (
              <div key={k} className="flex">
                <span className="w-24 shrink-0 text-[#5E5E5E]">{k}</span>
                <span className="font-semibold text-[#111]">{v}</span>
              </div>
            ))}
          </div>
        ) : (
          <div />
        )}
        <div className="text-right">
          <div>Yours faithfully,</div>
          <div className="mt-0.5 font-semibold tracking-[0.03em] text-[#111]">for {plainName}</div>
          {B.stamp ? (
            <img src={B.stamp} alt="" aria-hidden className="ml-auto mt-1 h-[70px] w-auto" />
          ) : (
            <div className="h-12" />
          )}
          <div className="ml-auto w-44 border-t border-[#111]" />
          <div className="mt-1 text-[11px] text-[#5E5E5E]">Authorised Signatory</div>
        </div>
      </div>

      <div className="mt-8 border-t border-[#C9C9C9] pt-1.5 text-center text-[10px] tracking-[0.05em] text-[#5E5E5E]">
        {B.footer} · Page 1 of 1
      </div>
    </div>
  );
}
