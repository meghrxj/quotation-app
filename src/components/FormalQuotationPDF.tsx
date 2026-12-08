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
// Clean, modern quotation layout (brands with theme: "formal").
// Inter throughout, monochrome, hairline rules, summary block for totals.
// Inter carries the ₹ glyph.
// ---------------------------------------------------------------------------
Font.register({
  family: "Inter",
  fonts: [
    { src: "/fonts/Inter-Regular.ttf", fontWeight: 400 },
    { src: "/fonts/Inter-Medium.ttf", fontWeight: 500 },
    { src: "/fonts/Inter-SemiBold.ttf", fontWeight: 600 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const INK = "#0A0A0A";
const BODY = "#262626";
const MUTED = "#737373";
const HAIR = "#E5E5E5";

const COL = {
  num: "5%",
  desc: "49%",
  unit: "8%",
  qty: "7%",
  rate: "14%",
  hsn: "9%",
  gst: "8%",
} as const;

const s = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingHorizontal: 52,
    paddingBottom: 70,
    fontFamily: "Inter",
    fontSize: 8.5,
    color: BODY,
  },

  // ---- Header ----------------------------------------------------------------
  header: { flexDirection: "row", justifyContent: "space-between" },
  docTitle: { fontSize: 22, fontWeight: 600, color: INK, letterSpacing: -0.4 },
  docNo: { fontSize: 9, color: MUTED, marginTop: 4 },
  company: { alignItems: "flex-end", maxWidth: 250 },
  companyName: { fontSize: 10, fontWeight: 600, color: INK, letterSpacing: 0.2 },
  companyLine: { fontSize: 8, color: MUTED, marginTop: 2, textAlign: "right" },

  // ---- Parties + meta -----------------------------------------------------------
  infoRow: {
    flexDirection: "row",
    marginTop: 34,
    paddingTop: 14,
    borderTopWidth: 0.6,
    borderTopColor: HAIR,
  },
  infoCol: { flex: 1, paddingRight: 16 },
  infoLabel: { fontSize: 7.5, fontWeight: 500, color: MUTED, marginBottom: 5 },
  toFirst: { fontSize: 9, fontWeight: 600, color: INK, marginBottom: 1.5 },
  toLine: { fontSize: 8.5, marginBottom: 1.5 },
  metaRow: { flexDirection: "row", marginBottom: 4 },
  metaKey: { width: 78, color: MUTED },
  metaVal: { flex: 1, fontWeight: 500, color: INK },

  subject: {
    fontSize: 13,
    fontWeight: 600,
    color: INK,
    letterSpacing: -0.2,
    marginTop: 30,
  },

  // ---- Table -----------------------------------------------------------------
  table: { marginTop: 14 },
  tr: { flexDirection: "row" },
  thRow: { borderBottomWidth: 0.8, borderBottomColor: INK },
  th: {
    fontSize: 7.5,
    fontWeight: 500,
    color: MUTED,
    paddingBottom: 6,
    paddingHorizontal: 4,
  },
  row: { borderBottomWidth: 0.5, borderBottomColor: HAIR },
  cell: { paddingVertical: 9, paddingHorizontal: 4 },
  td: { fontSize: 8.5, color: BODY },
  descTitle: { fontSize: 9, fontWeight: 600, color: INK },
  descLine: { fontSize: 8, color: BODY, marginTop: 2.5, lineHeight: 1.35 },
  descMuted: { color: MUTED },
  center: { textAlign: "center" },
  right: { textAlign: "right" },

  // ---- Totals summary -----------------------------------------------------------
  summary: { alignSelf: "flex-end", width: "42%", marginTop: 10 },
  sumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: HAIR,
  },
  sumKey: { color: MUTED },
  sumVal: { fontWeight: 600, color: INK },

  // ---- Terms + closing ------------------------------------------------------------
  block: { marginTop: 28 },
  sectionHead: { fontSize: 7.5, fontWeight: 500, color: MUTED, marginBottom: 6 },
  termRow: { flexDirection: "row", marginBottom: 3.5 },
  termTitle: { width: 62, fontWeight: 500, color: INK },
  termText: { flex: 1 },
  note: { color: MUTED, marginTop: 14 },

  // ---- Signatory ---------------------------------------------------------------------
  sign: { marginTop: 34, width: 200 },
  forName: { fontWeight: 600, color: INK },
  stamp: { width: 70, height: 70, marginTop: 4 },
  signSpace: { height: 42 },
  signLine: { borderTopWidth: 0.6, borderTopColor: INK },
  signLabel: { fontSize: 7.5, color: MUTED, marginTop: 4 },

  // ---- Footer ----------------------------------------------------------------------
  footer: {
    position: "absolute",
    bottom: 30,
    left: 52,
    right: 52,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: HAIR,
    paddingTop: 7,
  },
  footerText: { fontSize: 7, color: MUTED },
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

  return (
    <Document
      title={`Quotation ${data.quotationNo || ""} — ${plainName}`}
      author={plainName}
    >
      <Page size="A4" style={s.page}>
        {/* ---------------- Header ---------------- */}
        <View style={s.header}>
          <View>
            <Text style={s.docTitle}>Quotation</Text>
            {data.quotationNo ? <Text style={s.docNo}>No. {data.quotationNo}</Text> : null}
          </View>
          <View style={s.company}>
            <Text style={s.companyName}>{plainName}</Text>
            <Text style={s.companyLine}>{B.address.replace(/\n/g, ", ")}</Text>
            <Text style={s.companyLine}>GSTIN {B.gst}</Text>
            <Text style={s.companyLine}>{B.phone}</Text>
            {B.email ? <Text style={s.companyLine}>{B.email}</Text> : null}
          </View>
        </View>

        {/* ---------------- Parties + meta ---------------- */}
        <View style={s.infoRow}>
          <View style={s.infoCol}>
            <Text style={s.infoLabel}>Quotation to</Text>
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
          <View style={s.infoCol}>
            <Text style={s.infoLabel}>Details</Text>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Quotation no.</Text>
              <Text style={s.metaVal}>{data.quotationNo || "—"}</Text>
            </View>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Date</Text>
              <Text style={s.metaVal}>{data.date || "—"}</Text>
            </View>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Valid for</Text>
              <Text style={s.metaVal}>30 days</Text>
            </View>
          </View>
        </View>

        {data.subject.trim() ? <Text style={s.subject}>{data.subject.trim()}</Text> : null}

        {/* ---------------- Table ---------------- */}
        <View style={s.table}>
          <View style={[s.tr, s.thRow]}>
            <Text style={[s.th, { width: COL.num }]}>#</Text>
            <Text style={[s.th, { width: COL.desc }]}>Description</Text>
            <Text style={[s.th, s.center, { width: COL.unit }]}>Unit</Text>
            <Text style={[s.th, s.center, { width: COL.qty }]}>Qty</Text>
            <Text style={[s.th, s.right, { width: COL.rate }]}>Rate (₹)</Text>
            <Text style={[s.th, s.center, { width: COL.hsn }]}>HSN</Text>
            <Text style={[s.th, s.right, { width: COL.gst }]}>GST</Text>
          </View>

          {data.items.map((item, i) => {
            const { title, details } = splitDescription(item.description);
            return (
              <View key={item.id} wrap={false} style={[s.tr, s.row]}>
                <C w={COL.num}><Text style={[s.td, { color: MUTED }]}>{i + 1}</Text></C>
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
                <C w={COL.rate}><Text style={[s.td, s.right, { color: INK, fontWeight: 500 }]}>{formatINR(item.rate)}</Text></C>
                <C w={COL.hsn}><Text style={[s.td, s.center]}>{item.hsn.trim() || "—"}</Text></C>
                <C w={COL.gst}><Text style={[s.td, s.right]}>{item.gst.trim() || "—"}</Text></C>
              </View>
            );
          })}
        </View>

        {/* ---------------- Totals (optional) ---------------- */}
        {totals && (
          <View style={s.summary} wrap={false}>
            <View style={s.sumRow}>
              <Text style={s.sumKey}>Total</Text>
              <Text style={s.sumVal}>₹ {formatINR(totals.base)}</Text>
            </View>
            <View style={[s.sumRow, { borderBottomColor: INK, borderBottomWidth: 0.8 }]}>
              <Text style={s.sumKey}>GST</Text>
              <Text style={s.sumVal}>₹ {formatINR(totals.gst)}</Text>
            </View>
          </View>
        )}

        {/* ---------------- Terms ---------------- */}
        <View style={s.block} wrap={false}>
          <Text style={s.sectionHead}>Terms &amp; conditions</Text>
          {B.terms.map((t) => (
            <View key={t.title} style={s.termRow}>
              <Text style={s.termTitle}>{t.title}</Text>
              <Text style={s.termText}>{t.body}</Text>
            </View>
          ))}
          <Text style={s.note}>{B.closingNote.join(" ")}</Text>
        </View>

        {/* ---------------- Signatory ---------------- */}
        <View style={s.sign} wrap={false}>
          <Text style={s.forName}>For {plainName}</Text>
          {B.stamp ? <Image src={B.stamp} style={s.stamp} /> : <View style={s.signSpace} />}
          <View style={s.signLine} />
          <Text style={s.signLabel}>Authorised signatory</Text>
        </View>

        {/* ---------------- Footer ---------------- */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>
            {plainName}  ·  GSTIN {B.gst}
          </Text>
          <Text
            style={s.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
