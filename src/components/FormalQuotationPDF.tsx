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
// Formal letterhead layout (used by brands with theme: "formal").
// Serif typography, maroon double rule, full-grid table and a classic
// Indian business-letter close. Noto Serif carries the ₹ glyph.
// ---------------------------------------------------------------------------
Font.register({
  family: "NotoSerif",
  fonts: [
    { src: "/fonts/NotoSerif-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/NotoSerif-Bold.ttf", fontWeight: 700 },
    { src: "/fonts/NotoSerif-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
  ],
});

const MAROON = "#6E1E2B";
const INK = "#1C1C1C";
const MUTED = "#5B5B5B";
const GRID = "#8F8A86";
const HEAD = "#F1EEEC";

const COL = {
  num: "6%",
  desc: "46%",
  unit: "8%",
  qty: "7%",
  rate: "14%",
  hsn: "10%",
  gst: "9%",
} as const;
const TOTAL_LABEL_WIDTH = "67%";

const s = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingHorizontal: 48,
    paddingBottom: 64,
    fontFamily: "NotoSans",
    fontSize: 9,
    color: INK,
  },

  // ---- Letterhead ------------------------------------------------------------
  letterhead: { alignItems: "center" },
  seal: { width: 40, height: 40 },
  name: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 18,
    letterSpacing: 2.4,
    color: MAROON,
    marginTop: 6,
    textAlign: "center",
  },
  addr: { fontSize: 8.5, color: MUTED, marginTop: 3, textAlign: "center" },
  contacts: { fontSize: 8.5, color: INK, marginTop: 2, textAlign: "center" },
  ruleThick: { borderBottomWidth: 1.8, borderBottomColor: MAROON, marginTop: 10 },
  ruleThin: { borderBottomWidth: 0.6, borderBottomColor: MAROON, marginTop: 1.6 },

  // ---- Reference line, title, addressee ----------------------------------------
  refRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  refText: { fontSize: 9 },
  bold: { fontWeight: 700 },
  title: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: 4,
    textAlign: "center",
    textDecoration: "underline",
    marginTop: 12,
  },
  toLabel: { marginTop: 10, fontSize: 9 },
  toFirst: { fontSize: 9.5, fontWeight: 700, lineHeight: 1.4 },
  toLine: { fontSize: 9, lineHeight: 1.4 },
  subject: { marginTop: 10, fontSize: 9.5 },
  salutation: { marginTop: 10, fontSize: 9 },
  intro: { marginTop: 4, fontSize: 9, lineHeight: 1.45 },

  // ---- Full-grid table ---------------------------------------------------------
  table: { marginTop: 10.75 },
  tr: { flexDirection: "row" },
  // Each grid row draws its own left + top edge (overlapping the row above by
  // the border width) so the grid closes cleanly at every page break.
  gridRow: {
    flexDirection: "row",
    borderLeftWidth: 0.75,
    borderTopWidth: 0.75,
    borderColor: GRID,
    marginTop: -0.75,
  },
  th: { backgroundColor: HEAD },
  cell: {
    borderRightWidth: 0.75,
    borderBottomWidth: 0.75,
    borderColor: GRID,
    paddingVertical: 6,
    paddingHorizontal: 5,
  },
  thText: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 8,
    letterSpacing: 0.3,
  },
  td: { fontSize: 8.5 },
  descTitle: { fontSize: 9, fontWeight: 700, lineHeight: 1.35 },
  descLine: { fontSize: 8, lineHeight: 1.4, marginTop: 2 },
  descMuted: { color: MUTED, fontStyle: "italic" },
  center: { textAlign: "center" },
  right: { textAlign: "right" },
  totalLabel: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 9,
    textAlign: "right",
  },
  totalValue: { fontSize: 9, fontWeight: 700, textAlign: "right" },

  // ---- Terms ---------------------------------------------------------------------
  termsHeading: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 10,
    textDecoration: "underline",
    marginTop: 16,
    marginBottom: 6,
  },
  termRow: { flexDirection: "row", marginBottom: 4 },
  termNum: { width: 16, fontSize: 9 },
  termText: { flex: 1, fontSize: 9, lineHeight: 1.45 },

  closing: { marginTop: 12, fontSize: 9, lineHeight: 1.5 },

  // ---- Bank (left) + signatory (right) ---------------------------------------------
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 18,
  },
  bankTable: {
    width: "52%",
    borderTopWidth: 0.75,
    borderLeftWidth: 0.75,
    borderColor: GRID,
  },
  bankHead: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 8.5,
    backgroundColor: HEAD,
    borderRightWidth: 0.75,
    borderBottomWidth: 0.75,
    borderColor: GRID,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  bankLabel: {
    width: "34%",
    fontSize: 8.5,
    color: MUTED,
    borderRightWidth: 0.75,
    borderBottomWidth: 0.75,
    borderColor: GRID,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  bankValue: {
    width: "66%",
    fontSize: 8.5,
    fontWeight: 700,
    borderRightWidth: 0.75,
    borderBottomWidth: 0.75,
    borderColor: GRID,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  signBlock: { alignItems: "flex-end", minWidth: 190 },
  yours: { fontSize: 9 },
  forName: {
    fontFamily: "NotoSerif",
    fontWeight: 700,
    fontSize: 9.5,
    color: MAROON,
    marginTop: 3,
  },
  stamp: { width: 70, height: 70, marginTop: 4, opacity: 0.92 },
  signSpace: { height: 46 },
  signLabel: { fontSize: 9, marginTop: 2 },

  // ---- Footer ---------------------------------------------------------------------
  footer: {
    position: "absolute",
    bottom: 26,
    left: 48,
    right: 48,
    borderTopWidth: 0.6,
    borderTopColor: MAROON,
    paddingTop: 5,
    alignItems: "center",
  },
  footerText: {
    fontFamily: "NotoSerif",
    fontStyle: "italic",
    fontSize: 7.5,
    color: MUTED,
  },
});

function Cell({
  width,
  children,
}: {
  width: `${number}%`;
  children?: React.ReactNode;
}) {
  return <View style={[s.cell, { width }]}>{children}</View>;
}

export default function FormalQuotationPDF({ data }: { data: QuotationData }) {
  const C = BRANDS[data.brand];
  const toLines = data.to
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const totals = data.includeTotals ? computeTotals(data.items) : null;
  const plainName = C.name.replace("\n", " ");

  const contactBits = [
    `GSTIN: ${C.gst}`,
    `Tel: ${C.phone}`,
    C.email ? `Email: ${C.email}` : "",
  ].filter(Boolean);

  return (
    <Document title={`Quotation ${data.quotationNo || ""} — ${plainName}`} author={plainName}>
      <Page size="A4" style={s.page}>
        {/* ---------------- Letterhead ---------------- */}
        <View style={s.letterhead}>
          {C.seal ? <Image src={C.seal} style={s.seal} /> : null}
          <Text style={s.name}>{plainName}</Text>
          <Text style={s.addr}>{C.address.replace(/\n/g, ", ")}</Text>
          <Text style={s.contacts}>{contactBits.join("    |    ")}</Text>
        </View>
        <View style={s.ruleThick} />
        <View style={s.ruleThin} />

        {/* ---------------- Ref + date ---------------- */}
        <View style={s.refRow}>
          <Text style={s.refText}>
            <Text style={s.bold}>Ref. No.: </Text>
            {data.quotationNo || "—"}
          </Text>
          <Text style={s.refText}>
            <Text style={s.bold}>Date: </Text>
            {data.date || "—"}
          </Text>
        </View>

        <Text style={s.title}>QUOTATION</Text>

        {/* ---------------- Addressee ---------------- */}
        <Text style={s.toLabel}>To,</Text>
        {toLines.length === 0 ? (
          <Text style={s.toLine}>—</Text>
        ) : (
          toLines.map((l, i) => (
            <Text key={i} style={i === 0 ? s.toFirst : s.toLine}>
              {l}
            </Text>
          ))
        )}

        <Text style={s.subject}>
          <Text style={s.bold}>Sub: </Text>
          {data.subject.trim() || "—"}
        </Text>

        <Text style={s.salutation}>Dear Sir / Madam,</Text>
        <Text style={s.intro}>
          With reference to your enquiry, we are pleased to submit our quotation
          for the following items:
        </Text>

        {/* ---------------- Table ---------------- */}
        <View style={s.table}>
          <View style={[s.gridRow, s.th]}>
            <Cell width={COL.num}><Text style={[s.thText, s.center]}>Sr.</Text></Cell>
            <Cell width={COL.desc}><Text style={s.thText}>Description of Goods</Text></Cell>
            <Cell width={COL.unit}><Text style={[s.thText, s.center]}>Unit</Text></Cell>
            <Cell width={COL.qty}><Text style={[s.thText, s.center]}>Qty</Text></Cell>
            <Cell width={COL.rate}><Text style={[s.thText, s.right]}>Rate (₹)</Text></Cell>
            <Cell width={COL.hsn}><Text style={[s.thText, s.center]}>HSN</Text></Cell>
            <Cell width={COL.gst}><Text style={[s.thText, s.center]}>GST</Text></Cell>
          </View>

          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            return (
              <View key={item.id} style={s.gridRow} wrap={false}>
                <Cell width={COL.num}><Text style={[s.td, s.center]}>{i + 1}</Text></Cell>
                <Cell width={COL.desc}>
                  <Text style={s.descTitle}>{title || "—"}</Text>
                  {details.map((d, j) => (
                    <Text key={j} style={isMutedLine(d) ? [s.descLine, s.descMuted] : s.descLine}>
                      {d}
                    </Text>
                  ))}
                </Cell>
                <Cell width={COL.unit}><Text style={[s.td, s.center]}>{item.unit.trim() || "—"}</Text></Cell>
                <Cell width={COL.qty}><Text style={[s.td, s.center]}>{formatQty(item.qty)}</Text></Cell>
                <Cell width={COL.rate}><Text style={[s.td, s.right]}>{formatINR(item.rate)}</Text></Cell>
                <Cell width={COL.hsn}><Text style={[s.td, s.center]}>{item.hsn.trim() || "—"}</Text></Cell>
                <Cell width={COL.gst}><Text style={[s.td, s.center]}>{item.gst.trim() || "—"}</Text></Cell>
              </View>
            );
          })}

          {totals &&
            ([
              ["Total (₹)", totals.base],
              ["GST (₹)", totals.gst],
            ] as const).map(([label, value]) => (
              <View key={label} style={[s.gridRow, s.th]} wrap={false}>
                <Cell width={TOTAL_LABEL_WIDTH}><Text style={s.totalLabel}>{label}</Text></Cell>
                <Cell width={COL.rate}><Text style={s.totalValue}>{formatINR(value)}</Text></Cell>
                <Cell width={COL.hsn} />
                <Cell width={COL.gst} />
              </View>
            ))}
        </View>

        {/* ---------------- Terms ---------------- */}
        <View wrap={false}>
          <Text style={s.termsHeading}>Terms &amp; Conditions:</Text>
          {C.terms.map((t, i) => (
            <View key={t.title} style={s.termRow}>
              <Text style={s.termNum}>{i + 1}.</Text>
              <Text style={s.termText}>
                <Text style={s.bold}>{t.title}:</Text> {t.body}
              </Text>
            </View>
          ))}
        </View>

        <Text style={s.closing}>
          {C.closingNote.join("\n")}
          {"\n\n"}Thanking you,
        </Text>

        {/* ---------------- Bank + signatory ---------------- */}
        <View style={s.bottomRow} wrap={false}>
          {data.showBankDetails && C.bank ? (
            <View style={s.bankTable}>
              <Text style={s.bankHead}>Bank Details</Text>
              {[
                ["Bank Name", C.bank.name],
                ["Account No.", C.bank.account],
                ["IFSC Code", C.bank.ifsc],
              ].map(([k, v]) => (
                <View key={k} style={s.tr}>
                  <Text style={s.bankLabel}>{k}</Text>
                  <Text style={s.bankValue}>{v}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View />
          )}

          <View style={s.signBlock}>
            <Text style={s.yours}>Yours faithfully,</Text>
            <Text style={s.forName}>For {plainName}</Text>
            {C.stamp ? <Image src={C.stamp} style={s.stamp} /> : <View style={s.signSpace} />}
            <Text style={s.signLabel}>Authorised Signatory</Text>
          </View>
        </View>

        {/* ---------------- Footer ---------------- */}
        <View style={s.footer} fixed>
          <Text
            style={s.footerText}
            render={({ pageNumber, totalPages }) =>
              `${C.footer}  ·  Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
