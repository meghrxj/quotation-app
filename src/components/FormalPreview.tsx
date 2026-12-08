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
// Inter, monochrome, hairline rules.
const th = "px-1 pb-2 text-[10px] font-medium text-[#737373]";
const td = "px-1 py-2.5 text-[11px] text-[#262626]";

export default function FormalPreview({ data }: { data: QuotationData }) {
  const B = BRANDS[data.brand];
  const plainName = B.name.replace("\n", " ");
  const toLines = data.to
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const totals = data.includeTotals ? computeTotals(data.items) : null;

  return (
    <div className="mx-auto w-full max-w-[720px] bg-white px-12 py-11 font-inter text-[11px] text-[#262626] shadow-lg">
      {/* Header */}
      <div className="flex justify-between gap-6">
        <div>
          <div className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#0A0A0A]">
            Quotation
          </div>
          {data.quotationNo && (
            <div className="mt-1.5 text-[12px] text-[#737373]">No. {data.quotationNo}</div>
          )}
        </div>
        <div className="text-right text-[10.5px] leading-[1.55] text-[#737373]">
          <div className="text-[13px] font-semibold tracking-[0.02em] text-[#0A0A0A]">{plainName}</div>
          <div>{B.address.replace(/\n/g, ", ")}</div>
          <div>GSTIN {B.gst}</div>
          <div>{B.phone}</div>
          {B.email && <div>{B.email}</div>}
        </div>
      </div>

      {/* Parties + meta */}
      <div className="mt-9 grid grid-cols-2 gap-4 border-t border-[#E5E5E5] pt-4">
        <div>
          <div className="mb-1.5 text-[10px] font-medium text-[#737373]">Quotation to</div>
          {toLines.length === 0 ? (
            <div className="text-slate-400">Client address will appear here…</div>
          ) : (
            toLines.map((l, i) => (
              <div key={i} className={i === 0 ? "font-semibold text-[#0A0A0A]" : ""}>
                {l}
              </div>
            ))
          )}
        </div>
        <div>
          <div className="mb-1.5 text-[10px] font-medium text-[#737373]">Details</div>
          {[
            ["Quotation no.", data.quotationNo || "—"],
            ["Date", data.date || "—"],
            ["Valid for", "30 days"],
          ].map(([k, v]) => (
            <div key={k} className="flex">
              <span className="w-28 text-[#737373]">{k}</span>
              <span className="font-medium text-[#0A0A0A]">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 text-[17px] font-semibold tracking-[-0.01em] text-[#0A0A0A]">
        {data.subject.trim() || <span className="text-slate-300">Quotation for …</span>}
      </div>

      {/* Table */}
      <table className="mt-3 w-full border-collapse">
        <thead>
          <tr className="border-b border-[#0A0A0A]">
            <th className={`${th} w-[5%] text-left`}>#</th>
            <th className={`${th} w-[49%] text-left`}>Description</th>
            <th className={`${th} w-[8%] text-center`}>Unit</th>
            <th className={`${th} w-[7%] text-center`}>Qty</th>
            <th className={`${th} w-[14%] text-right`}>Rate (₹)</th>
            <th className={`${th} w-[9%] text-center`}>HSN</th>
            <th className={`${th} w-[8%] text-right`}>GST</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            return (
              <tr key={item.id} className="border-b border-[#E5E5E5] align-top">
                <td className={`${td} text-[#737373]`}>{i + 1}</td>
                <td className={td}>
                  <div className="text-[11.5px] font-semibold text-[#0A0A0A]">
                    {title || <span className="text-slate-400">—</span>}
                  </div>
                  {details.map((d, j) => (
                    <div
                      key={j}
                      className={`mt-0.5 text-[10.5px] leading-snug ${
                        isMutedLine(d) ? "text-[#737373]" : ""
                      }`}
                    >
                      {d}
                    </div>
                  ))}
                </td>
                <td className={`${td} text-center`}>{item.unit.trim() || "—"}</td>
                <td className={`${td} text-center`}>{formatQty(item.qty)}</td>
                <td className={`${td} text-right font-medium text-[#0A0A0A]`}>{formatINR(item.rate)}</td>
                <td className={`${td} text-center`}>{item.hsn.trim() || "—"}</td>
                <td className={`${td} text-right`}>{item.gst.trim() || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      {totals && (
        <div className="ml-auto mt-3 w-[42%]">
          <div className="flex justify-between border-b border-[#E5E5E5] py-1.5">
            <span className="text-[#737373]">Total</span>
            <span className="font-semibold text-[#0A0A0A]">₹ {formatINR(totals.base)}</span>
          </div>
          <div className="flex justify-between border-b border-[#0A0A0A] py-1.5">
            <span className="text-[#737373]">GST</span>
            <span className="font-semibold text-[#0A0A0A]">₹ {formatINR(totals.gst)}</span>
          </div>
        </div>
      )}

      {/* Terms */}
      <div className="mt-8">
        <div className="mb-1.5 text-[10px] font-medium text-[#737373]">Terms &amp; conditions</div>
        {B.terms.map((t) => (
          <div key={t.title} className="flex">
            <span className="w-20 shrink-0 font-medium text-[#0A0A0A]">{t.title}</span>
            <span>{t.body}</span>
          </div>
        ))}
        <div className="mt-3 text-[#737373]">{B.closingNote.join(" ")}</div>
      </div>

      {/* Signatory */}
      <div className="mt-9 w-56">
        <div className="font-semibold text-[#0A0A0A]">For {plainName}</div>
        {B.stamp ? (
          <img src={B.stamp} alt="" aria-hidden className="mt-1 h-[70px] w-auto" />
        ) : (
          <div className="h-12" />
        )}
        <div className="border-t border-[#0A0A0A]" />
        <div className="mt-1 text-[10px] text-[#737373]">Authorised signatory</div>
      </div>

      <div className="mt-9 flex justify-between border-t border-[#E5E5E5] pt-2 text-[9.5px] text-[#737373]">
        <span>
          {plainName} · GSTIN {B.gst}
        </span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
