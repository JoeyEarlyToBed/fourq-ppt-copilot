import PptxGenJS from "pptxgenjs";
import type { FourQReport } from "@/types/fourq";

const KUKA_ORANGE = "FF6B00";

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Done: { bg: "D1FAE5", text: "065F46" },
  Ongoing: { bg: "DBEAFE", text: "1E40AF" },
  Delay: { bg: "FEE2E2", text: "991B1B" },
  TBC: { bg: "F1F5F9", text: "475569" },
  待确认: { bg: "FEF3C7", text: "92400E" },
};

// ── Font-size helper ──────────────────────────────────────────────
// PptxGenJS fontSize is in POINTS (pt). 1 pt = 1.333 px.
// The web preview shows ~800 px wide; the PPT slide is 13.333 in = 1280 px
// at 96 dpi.  So the web→PPT scale is ~800/1280 = 0.625.
// Therefore:  pptPt ≈ webPx * 0.75 * 0.625  →  a simple empirical
// mapping works best: just use the same numeric value (pt ≈ px).
// ------------------------------------------------------------------
function fitFontSize(
  text: string,
  availW_pt: number,
  availH_pt: number,
  maxPt = 11
): number {
  const lines = text.split("\n");
  let lo = 6;
  let hi = maxPt;
  let best = lo;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    // CJK chars are ~0.6 × fontSize in width; Latin ~0.5
    const charW = mid * 0.58;
    const lineH = mid * 1.45; // line-height
    const maxChars = Math.floor(availW_pt / charW);
    let totalLines = 0;
    for (const line of lines) {
      totalLines += Math.max(1, Math.ceil(line.length / maxChars));
    }
    if (totalLines * lineH <= availH_pt) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

// ── Load image as base64 ──────────────────────────────────────────
async function imgToBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ── Main export ───────────────────────────────────────────────────
export async function exportFourQPptx(report: FourQReport): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "16x9", width: 13.333, height: 7.5 });
  pptx.layout = "16x9";

  const slide = pptx.addSlide();

  // ===== DIMENSIONS (inches → pt conversion: 1 in = 72 pt) =====
  const SLIDE_W_PT = 13.333 * 72; // 960 pt
  const HEADER_H = 0.45;           // inches
  const TITLE_H  = 0.65;           // inches (title + refNo)
  const FOOTER_H = 0.35;           // inches
  const MID_Y    = (HEADER_H + TITLE_H + (7.5 - HEADER_H - TITLE_H - FOOTER_H) / 2) / 1; // 3.72

  // Quadrant sizes
  const qPad = 0.12;               // inner padding
  const qX1 = 0.20;
  const qX2 = 6.67 + qPad;
  const qY1 = HEADER_H + TITLE_H;
  const qY2 = MID_Y + qPad;
  const qW  = 6.47 - qPad * 2;     // (13.333/2 - 0.2) - padding
  const qH  = (7.5 - HEADER_H - TITLE_H - FOOTER_H) / 2 - qPad * 2; // ~2.45

  // Convert to pt for font-size helper
  const qWpt = qW * 72;
  const qHpt = qH * 72;

  // ===== HEADER BAR =====
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: "100%", h: HEADER_H,
    fill: { color: KUKA_ORANGE },
    line: { color: KUKA_ORANGE, width: 0 },
  });
  slide.addText("KUKA", {
    x: 0.30, y: 0.08, w: 1.0, h: 0.30,
    fontSize: 15, color: "FFFFFF", bold: true, fontFace: "Arial",
  });
  // Subtitle: match web style (text-xs = ~12px → 9pt, white/70%)
  slide.addText("Review OPS Quality | D. Knodel | www.kuka.com", {
    x: 1.50, y: 0.14, w: 5.5, h: 0.20,
    fontSize: 9, color: "FFFFFFB3", fontFace: "Arial",
  });

  // ===== TITLE =====
  const titleText = report.qualityIssue.title.value || "待输入标题";
  slide.addText([
    { text: "Quality Issue:  ", options: { fontSize: 13, color: "555555", bold: false } },
    { text: titleText, options: { fontSize: 15, color: KUKA_ORANGE, bold: true } },
  ], {
    x: 0.30, y: 0.55, w: "90%", h: 0.35,
    fontFace: "Arial",
  });

  if (report.qualityIssue.referenceNo.value) {
    slide.addText(`Reference No.: ${report.qualityIssue.referenceNo.value}`, {
      x: 0.30, y: 0.88, w: "90%", h: 0.18,
      fontSize: 9, color: "888888", fontFace: "Arial",
    });
  }

  // ===== TITLE SEPARATOR (between title and 4-quadrant body) =====
  slide.addShape(pptx.ShapeType.line, {
    x: 0.15, y: qY1 - 0.05, w: SLIDE_W_PT / 72 - 0.30, h: 0,
    line: { color: KUKA_ORANGE, width: 2.5 },
  });

  // ===== CROSS LINES (4-quadrant internal dividers) =====
  // Horizontal middle line
  slide.addShape(pptx.ShapeType.line, {
    x: 0.15, y: MID_Y, w: SLIDE_W_PT / 72 - 0.30, h: 0,
    line: { color: KUKA_ORANGE, width: 2.0 },
  });
  // Vertical middle line
  slide.addShape(pptx.ShapeType.line, {
    x: 6.67, y: qY1 - 0.05, w: 0, h: qH * 2 + qPad * 4 + 0.10,
    line: { color: KUKA_ORANGE, width: 2.0 },
  });

  // ===== TOP LEFT: Complaint =====
  const complaintText = report.complaint.description.value || "待补充客诉描述";
  const hasImages = report.complaint.images.length > 0;
  // Reserve ~0.7 in for images if present
  const imgReserve = hasImages ? 0.70 : 0;
  const complaintTextH_pt = qHpt - imgReserve * 72 - 22; // 22 pt for section title

  const complaintFs = fitFontSize(complaintText, qWpt - 10, complaintTextH_pt, 11);

  // Section label
  slide.addText("Complaint", {
    x: qX1, y: qY1, w: qW, h: 0.22,
    fontSize: 12, color: "CC0000", bold: true, fontFace: "Arial",
  });

  // Bullet text
  slide.addText(complaintText, {
    x: qX1 + 0.05, y: qY1 + 0.22, w: qW - 0.10,
    h: qH - 0.22 - imgReserve - 0.05,
    fontSize: complaintFs, color: "333333", fontFace: "Arial",
    paraSpaceAfter: 2, lineSpacing: 16,
    bullet: true,
    valign: "top",
  });

  // Embed images
  if (hasImages) {
    const imgW = 1.1;
    const imgH = 0.65;
    const gap = 0.08;
    for (let i = 0; i < Math.min(report.complaint.images.length, 3); i++) {
      const img = report.complaint.images[i];
      try {
        const b64 = await imgToBase64(img.fileName);
        slide.addImage({
          data: b64,
          x: qX1 + i * (imgW + gap),
          y: qY1 + qH - imgH - 0.02,
          w: imgW,
          h: imgH,
          sizing: { type: "contain", w: imgW, h: imgH },
        });
      } catch {
        // Fallback: placeholder text
        slide.addText(`[${img.fileName}]`, {
          x: qX1 + i * (imgW + gap),
          y: qY1 + qH - imgH - 0.02,
          w: imgW, h: imgH,
          fontSize: 7, color: "999999", align: "center", valign: "middle",
        });
      }
    }
  }

  // ===== TOP RIGHT: Key Data =====
  const keyDataFields = [
    { label: "Date(s) of incident:", value: report.keyData.dateOfIncident.value },
    { label: "Product Name:", value: report.keyData.productName.value },
    { label: "Manufacturing Date:", value: report.keyData.manufacturingDate.value },
    { label: "Customer:", value: report.keyData.customer.value },
    { label: "Failure Rate at customer:", value: report.keyData.failureRate.value },
    { label: "Runtime:", value: report.keyData.runtime.value },
    { label: "Serial number:", value: report.keyData.serialNumber.value },
    { label: "是否存在过载:", value: report.keyData.overloadStatus.value },
  ];
  const keyDataText = keyDataFields
    .map((f) => `${f.label}  ${f.value || "待确认"}`)
    .join("\n");

  const keyDataFs = fitFontSize(keyDataText, qWpt - 10, qHpt - 22, 11);

  slide.addText("Key Data", {
    x: qX2, y: qY1, w: qW, h: 0.22,
    fontSize: 12, color: "0066CC", bold: true, fontFace: "Arial",
  });
  slide.addText(keyDataText, {
    x: qX2 + 0.05, y: qY1 + 0.22, w: qW - 0.10,
    h: qH - 0.22 - 0.05,
    fontSize: keyDataFs, color: "333333", fontFace: "Arial",
    paraSpaceAfter: 1, lineSpacing: 16,
    bullet: true,
    valign: "top",
  });

  // ===== BOTTOM LEFT: Root Cause =====
  const rcSections = [
    { label: "售后现场排查", value: report.rootCause.serviceAnalysis.value },
    { label: "厂内/PQ排查", value: report.rootCause.pqAnalysis.value },
    { label: "供应商/SQE分析", value: report.rootCause.sqeSupplierAnalysis.value },
    { label: "研发/TSS分析", value: report.rootCause.rdAnalysis.value },
    { label: "CQE客户方案", value: report.rootCause.cqeCustomerSolution.value },
    { label: "当前结论", value: report.rootCause.currentConclusion.value },
  ];
  const rcText = rcSections
    .map((s) => `${s.label}: ${s.value || "待补充"}`)
    .join("\n") + `\n根因状态: ${report.rootCause.rootCauseStatus.value || "待分析"}`;

  const rcFs = fitFontSize(rcText, qWpt - 10, qHpt - 22, 10);

  slide.addText("Root Cause", {
    x: qX1, y: qY2, w: qW, h: 0.22,
    fontSize: 12, color: "6633CC", bold: true, fontFace: "Arial",
  });
  slide.addText(rcText, {
    x: qX1 + 0.05, y: qY2 + 0.22, w: qW - 0.10,
    h: qH - 0.22 - 0.05,
    fontSize: rcFs, color: "333333", fontFace: "Arial",
    paraSpaceAfter: 1, lineSpacing: 16,
    bullet: true,
    valign: "top",
  });

  // ===== BOTTOM RIGHT: Actions =====
  slide.addText("Actions", {
    x: qX2, y: qY2, w: qW, h: 0.22,
    fontSize: 12, color: "009933", bold: true, fontFace: "Arial",
  });

  const actionsTblY = qY2 + 0.22;
  const actionsTblH = qH - 0.22 - 0.05;
  const colW = [qW * 0.44, qW * 0.22, qW * 0.15, qW * 0.19];

  // Build table
  const tableRows: PptxGenJS.TableRow[] = [];

  // Header
  const hdrFill: PptxGenJS.ShapeFillProps = { color: "F8FAFC" };
  tableRows.push([
    { text: "Actions", options: { fill: hdrFill, color: "333333", bold: true, fontSize: 9, fontFace: "Arial" } },
    { text: "Responsible", options: { fill: hdrFill, color: "333333", bold: true, fontSize: 9, fontFace: "Arial" } },
    { text: "Date", options: { fill: hdrFill, color: "333333", bold: true, fontSize: 9, fontFace: "Arial" } },
    { text: "Status", options: { fill: hdrFill, color: "333333", bold: true, fontSize: 9, fontFace: "Arial" } },
  ]);

  // Data rows — each action gets its own row
  for (const action of report.actions) {
    const st = STATUS_COLORS[action.status] || STATUS_COLORS.待确认;
    const statusFill: PptxGenJS.ShapeFillProps = { color: st.bg };
    const actionFs = Math.max(7, fitFontSize(action.actionContent, colW[0] * 72, 40, 9));

    tableRows.push([
      { text: action.actionContent || "-", options: { fontSize: actionFs, color: "333333", fontFace: "Arial" } },
      { text: action.responsiblePerson || action.responsibleDepartment || "-", options: { fontSize: actionFs, color: "333333", fontFace: "Arial" } },
      { text: action.planDate || "-", options: { fontSize: actionFs, color: "333333", fontFace: "Arial" } },
      { text: action.status, options: { fill: statusFill, color: st.text, fontSize: actionFs, fontFace: "Arial", bold: true } },
    ]);
  }

  slide.addTable(tableRows, {
    x: qX2,
    y: actionsTblY,
    w: qW,
    h: actionsTblH,
    colW,
    border: { pt: 0.5, color: "E2E8F0" },
    fill: { color: "FFFFFF" },
    autoPage: false,
    valign: "middle",
  });

  // ===== FOOTER =====
  slide.addText("Internal", {
    x: 0.30, y: 7.15, w: 2, h: 0.20,
    fontSize: 7, color: "AAAAAA", fontFace: "Arial",
  });
  slide.addText("Seite: 1", {
    x: 11.5, y: 7.15, w: 1.5, h: 0.20,
    fontSize: 7, color: "AAAAAA", fontFace: "Arial", align: "right",
  });

  // ===== SAVE =====
  const customer = report.qualityIssue.customerName.value || "客户";
  const date = report.qualityIssue.issueDate.value || "";
  const filename = `4Q_${customer}_${date}_问题报告.pptx`;

  pptx.writeFile({ fileName: filename });
}
