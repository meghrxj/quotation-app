import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import {
  BRANDS,
  QuotationData,
  computeTotals,
  formatINR,
  formatQty,
  splitDescription,
  isMutedLine,
} from "@/lib/company";

// ---------------------------------------------------------------------------
// Formal letterhead layout (brands with theme: "formal").
// Typographic only: EB Garamond throughout, black and greys, ruled table with
// no vertical lines. EB Garamond carries the ₹ glyph.
// ---------------------------------------------------------------------------
Font.register({
  family: "Garamond",
  fonts: [
    { src: "/fonts/EBGaramond-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/EBGaramond-SemiBold.ttf", fontWeight: 600 },
    { src: "/fonts/EBGaramond-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const INK = "#111111";
const BODY = "#2B2B2B";
const MUTED = "#5E5E5E";
const HAIR = "#C9C9C9";

const COL = {
  num: "6%",
  desc: "47%",
  unit: "8%",
  qty: "7%",
  rate: "14%",
  hsn: "9%",
  gst: "9%",
} as const;
const TOTAL_LABEL_WIDTH = "68%";

const s = StyleSheet.create({
  page: {
    paddingTop: 44,
    paddingHorizontal: 56,
    paddingBottom: 68,
    fontFamily: "Garamond",
    fontSize: 10,
    color: BODY,
  },

  // ---- Letterhead ------------------------------------------------------------
  name: {
    fontSize: 21,
    letterSpacing: 3.6,
    color: INK,
    textAlign: "center",
  },
  addr: {
    fontSize: 9.5,
    color: MUTED,
    letterSpacing: 0.4,
    textAlign: "center",
    marginTop: 5,
  },
  contacts: {
    fontSize: 9.5,
    color: MUTED,
    letterSpacing: 0.4,
    textAlign: "center",
    marginTop: 1.5,
  },
  rule: { borderBottomWidth: 0.6, borderBottomColor: INK, marginTop: 14 },

  // ---- Document head --------------------------------------------------------
  headRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 20,
  },
  docTitle: {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: 4,
    color: INK,
  },
  meta: { alignItems: "flex-end" },
  metaLine: { fontSize: 10 },
  label: { fontWeight: 600, color: INK },

  toBlock: { marginTop: 16 },
  toFirst: { fontSize: 10.5, fontWeight: 600, color: INK, lineHeight: 1.35 },
  toLine: { fontSize: 10, lineHeight: 1.35 },
  subject: { marginTop: 14, fontSize: 10.5 },
  salutation: { marginTop: 14 },
  intro: { marginTop: 4 },

  // ---- Ruled table ------------------------------------------------------------
  table: { marginTop: 14 },
  tr: { flexDirection: "row" },
  thRow: {
    borderTopWidth: 0.8,
    borderBottomWidth: 0.5,
    borderColor: INK,
  },
  th: {
    fontSize: 8.5,
    fontWeight: 600,
    letterSpacing: 0.9,
    color: INK,
    paddingVertical: 6,
    paddingHorizontal: 5,
  },
  row: { borderBottomWidth: 0.4, borderBottomColor: HAIR },
  rowLast: { borderBottomWidth: 0.8, borderBottomColor: INK },
  cell: { paddingVertical: 8, paddingHorizontal: 5 },
  td: { fontSize: 10 },
  descTitle: { fontSize: 10.5, fontWeight: 600, color: INK, lineHeight: 1.3 },
  descLine: { fontSize: 9.5, lineHeight: 1.4, marginTop: 2 },
  descMuted: { color: MUTED, fontStyle: "italic" },
  center: { textAlign: "center" },
  right: { textAlign: "right" },
  totalFirst: { borderTopWidth: 0.8, borderTopColor: INK },
  totalLabel: {
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: 0.9,
    color: INK,
    textAlign: "right",
  },
  totalValue: { fontSize: 10.5, fontWeight: 600, color: INK, textAlign: "right" },

  // ---- Terms --------------------------------------------------------------------
  sectionHead: {
    fontSize: 8.5,
    fontWeight: 600,
    letterSpacing: 1.6,
    color: INK,
    marginBottom: 6,
  },
  terms: { marginTop: 20 },
  termRow: { flexDirection: "row", marginBottom: 3.5 },
  termNum: { width: 16 },
  termText: { flex: 1 },

  closing: { marginTop: 14 },

  // ---- Bank (left) + signatory (right) ---------------------------------------------
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 22,
  },
  bank: { width: "50%" },
  bankRow: { flexDirection: "row", marginTop: 2 },
  bankLabel: { width: 82, color: MUTED },
  bankValue: { flex: 1, fontWeight: 600, color: INK },
  sign: { alignItems: "flex-end" },
  forName: { fontWeight: 600, color: INK, marginTop: 3, letterSpacing: 0.4 },
  stamp: { width: 70, height: 70, marginTop: 4 },
  signSpace: { height: 44 },
  signLine: { width: 150, borderTopWidth: 0.5, borderTopColor: INK, marginTop: 2 },
  signLabel: { marginTop: 3, fontSize: 9.5, color: MUTED },

  // ---- Footer ---------------------------------------------------------------------
  footer: {
    position: "absolute",
    bottom: 28,
    left: 56,
    right: 56,
    borderTopWidth: 0.4,
    borderTopColor: HAIR,
    paddingTop: 6,
    alignItems: "center",
  },
  footerText: { fontSize: 8, letterSpacing: 0.6, color: MUTED },
});

function C({
  w,
  children,
}: {
  w: `${number}%`;
  children?: React.ReactNode;
}) {
  return <View style={[s.cell, { width: w }]}>{children}</View>;
}

export default function FormalQuotationPDF({ data }: { data: QuotationData }) {
  const B = BRANDS[data.brand];
  const plainName = B.name.replace("\n", " ");
  const toLines = data.to
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const totals = data.includeTotals ? computeTotals(data.items) : null;
  const contacts = [
    `GSTIN ${B.gst}`,
    `Tel. ${B.phone}`,
    B.email ? B.email : "",
  ].filter(Boolean);

  return (
    <Document
      title={`Quotation ${data.quotationNo || ""} — ${plainName}`}
      author={plainName}
    >
      <Page size="A4" style={s.page}>
        {/* ---------------- Letterhead ---------------- */}
        <Text style={s.name}>{plainName}</Text>
        <Text style={s.addr}>{B.address.replace(/\n/g, ", ")}</Text>
        <Text style={s.contacts}>{contacts.join("   ·   ")}</Text>
        <View style={s.rule} />

        {/* ---------------- Title + reference ---------------- */}
        <View style={s.headRow}>
          <Text style={s.docTitle}>QUOTATION</Text>
          <View style={s.meta}>
            <Text style={s.metaLine}>
              <Text style={s.label}>No. </Text>
              {data.quotationNo || "—"}
            </Text>
            <Text style={s.metaLine}>
              <Text style={s.label}>Date </Text>
              {data.date || "—"}
            </Text>
          </View>
        </View>

        {/* ---------------- Addressee ---------------- */}
        <View style={s.toBlock}>
          <Text style={s.toLine}>To,</Text>
          {toLines.length === 0 ? (
            <Text style={s.toLine}>—</Text>
          ) : (
            toLines.map((l, i) => (
              <Text key={i} style={i === 0 ? s.toFirst : s.toLine}>
                {l}
              </Text>
            ))
          )}
        </View>

        <Text style={s.subject}>
          <Text style={s.label}>Subject: </Text>
          {data.subject.trim() || "—"}
        </Text>

        <Text style={s.salutation}>Dear Sir / Madam,</Text>
        <Text style={s.intro}>
          With reference to your enquiry, we are pleased to submit our quotation
          for the following items.
        </Text>

        {/* ---------------- Table ---------------- */}
        <View style={s.table}>
          <View style={[s.tr, s.thRow]}>
            <Text style={[s.th, s.center, { width: COL.num }]}>NO.</Text>
            <Text style={[s.th, { width: COL.desc }]}>DESCRIPTION</Text>
            <Text style={[s.th, s.center, { width: COL.unit }]}>UNIT</Text>
            <Text style={[s.th, s.center, { width: COL.qty }]}>QTY</Text>
            <Text style={[s.th, s.right, { width: COL.rate }]}>RATE (₹)</Text>
            <Text style={[s.th, s.center, { width: COL.hsn }]}>HSN</Text>
            <Text style={[s.th, s.center, { width: COL.gst }]}>GST</Text>
          </View>

          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            const last = i === data.items.length - 1 && !totals;
            return (
              <View
                key={item.id}
                wrap={false}
                style={[s.tr, last ? s.rowLast : s.row]}
              >
                <C w={COL.num}><Text style={[s.td, s.center]}>{i + 1}</Text></C>
                <C w={COL.desc}>
                  <Text style={s.descTitle}>{title || "—"}</Text>
                  {details.map((d, j) => (
                    <Text
                      key={j}
                      style={isMutedLine(d) ? [s.descLine, s.descMuted] : s.descLine}
                    >
                      {d}
                    </Text>
                  ))}
                </C>
                <C w={COL.unit}><Text style={[s.td, s.center]}>{item.unit.trim() || "—"}</Text></C>
                <C w={COL.qty}><Text style={[s.td, s.center]}>{formatQty(item.qty)}</Text></C>
                <C w={COL.rate}><Text style={[s.td, s.right]}>{formatINR(item.rate)}</Text></C>
                <C w={COL.hsn}><Text style={[s.td, s.center]}>{item.hsn.trim() || "—"}</Text></C>
                <C w={COL.gst}><Text style={[s.td, s.center]}>{item.gst.trim() || "—"}</Text></C>
              </View>
            );
          })}

          {totals && (
            <View wrap={false}>
            {([
              ["TOTAL (₹)", totals.base],
              ["GST (₹)", totals.gst],
            ] as const).map(([label, value], k) => (
              <View
                key={label}
                style={[s.tr, k === 0 ? s.totalFirst : {}, k === 1 ? s.rowLast : {}]}
              >
                <C w={TOTAL_LABEL_WIDTH}><Text style={s.totalLabel}>{label}</Text></C>
                <C w={COL.rate}><Text style={s.totalValue}>{formatINR(value)}</Text></C>
              </View>
            ))}
            </View>
          )}
        </View>

        {/* ---------------- Terms ---------------- */}
        <View style={s.terms} wrap={false}>
          <Text style={s.sectionHead}>TERMS &amp; CONDITIONS</Text>
          {B.terms.map((t, i) => (
            <View key={t.title} style={s.termRow}>
              <Text style={s.termNum}>{i + 1}.</Text>
              <Text style={s.termText}>
                <Text style={s.label}>{t.title}.</Text> {t.body}
              </Text>
            </View>
          ))}
        </View>

        <View style={s.closing} wrap={false}>
          {B.closingNote.map((l) => (
            <Text key={l}>{l}</Text>
          ))}
          <Text style={{ marginTop: 10 }}>Thanking you,</Text>
        </View>

        {/* ---------------- Bank + signatory ---------------- */}
        <View style={s.bottomRow} wrap={false}>
          {data.showBankDetails && B.bank ? (
            <View style={s.bank}>
              <Text style={s.sectionHead}>BANK DETAILS</Text>
              {[
                ["Bank", B.bank.name],
                ["Account No.", B.bank.account],
                ["IFSC", B.bank.ifsc],
              ].map(([k, v]) => (
                <View key={k} style={s.bankRow}>
                  <Text style={s.bankLabel}>{k}</Text>
                  <Text style={s.bankValue}>{v}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View />
          )}

          <View style={s.sign}>
            <Text>Yours faithfully,</Text>
            <Text style={s.forName}>for {plainName}</Text>
            {B.stamp ? <Image src={B.stamp} style={s.stamp} /> : <View style={s.signSpace} />}
            <View style={s.signLine} />
            <Text style={s.signLabel}>Authorised Signatory</Text>
          </View>
        </View>

        {/* ---------------- Footer ---------------- */}
        <View style={s.footer} fixed>
          <Text
            style={s.footerText}
            render={({ pageNumber, totalPages }) =>
              `${B.footer}   ·   Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
