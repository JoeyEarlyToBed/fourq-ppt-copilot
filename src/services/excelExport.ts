import ExcelJS from "exceljs";
import type { FourQReport, ActionItem } from "@/types/fourq";

/**
 * Build full image URL from relative path
 */
function getImageUrl(filePath: string): string {
  if (filePath.startsWith("http")) return filePath;
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const path = filePath.startsWith("/") ? filePath : "/" + filePath;
  return origin + path;
}

/**
 * Fetch image and return as ArrayBuffer
 */
async function fetchImage(url: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

/**
 * Export 4Q Report as a single-row Excel with embedded images.
 * Uses exceljs for native image embedding support.
 */
export async function exportFourQExcel(report: FourQReport): Promise<void> {
  const wb = new ExcelJS.Workbook();

  // ── Main data sheet ──
  const ws = wb.addWorksheet("4Q报告数据");

  // ── Build merged Actions detail ──
  const actionDetails = report.actions
    .map(
      (a: ActionItem, idx: number) =>
        `${idx + 1}. ${a.actionContent || "-"}\n   责任人: ${a.responsiblePerson || a.responsibleDepartment || "-"} | 截至日期: ${a.planDate || "-"} | 状态: ${a.status}`
    )
    .join("\n\n");

  // ── Define columns ──
  const columns = [
    { header: "标题", key: "title", width: 22 },
    { header: "参考编号", key: "referenceNo", width: 14 },
    { header: "问题日期", key: "issueDate", width: 14 },
    { header: "客户名称", key: "customerName", width: 16 },
    { header: "产品名称", key: "productName", width: 18 },
    { header: "问题摘要", key: "issueSummary", width: 20 },
    { header: "客诉描述", key: "complaint", width: 40 },
    { header: "证据图片", key: "images", width: 28 },
    { header: "事发日期", key: "dateOfIncident", width: 14 },
    { header: "产品型号", key: "productModel", width: 18 },
    { header: "制造日期", key: "manufacturingDate", width: 14 },
    { header: "客户", key: "customer", width: 16 },
    { header: "终端客户", key: "endCustomer", width: 14 },
    { header: "集成商", key: "integrator", width: 14 },
    { header: "失效率", key: "failureRate", width: 16 },
    { header: "运行时长", key: "runtime", width: 12 },
    { header: "序列号", key: "serialNumber", width: 14 },
    { header: "过载状态", key: "overloadStatus", width: 12 },
    { header: "售后排查", key: "serviceAnalysis", width: 24 },
    { header: "PQ排查", key: "pqAnalysis", width: 20 },
    { header: "SQE分析", key: "sqeAnalysis", width: 24 },
    { header: "研发分析", key: "rdAnalysis", width: 20 },
    { header: "CQE客户方案", key: "cqeSolution", width: 24 },
    { header: "当前结论", key: "currentConclusion", width: 20 },
    { header: "根因状态", key: "rootCauseStatus", width: 14 },
    { header: "改善措施明细", key: "actionsDetail", width: 55 },
  ];
  ws.columns = columns;

  // ── Style header row ──
  const headerRow = ws.getRow(1);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11, name: "微软雅黑" };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFF6B00" } };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      top: { style: "thin", color: { argb: "FFE55A00" } },
      bottom: { style: "thin", color: { argb: "FFE55A00" } },
      left: { style: "thin", color: { argb: "FFE55A00" } },
      right: { style: "thin", color: { argb: "FFE55A00" } },
    };
  });

  // ── Add data row ──
  const dataRowIdx = 2;
  const rowData = [
    report.qualityIssue.title.value,
    report.qualityIssue.referenceNo.value,
    report.qualityIssue.issueDate.value,
    report.qualityIssue.customerName.value,
    report.qualityIssue.productName.value,
    report.qualityIssue.issueSummary.value,
    report.complaint.description.value,
    "", // images column — will be filled with embedded images
    report.keyData.dateOfIncident.value,
    report.keyData.productName.value,
    report.keyData.manufacturingDate.value,
    report.keyData.customer.value,
    report.keyData.endCustomer.value,
    report.keyData.integrator.value,
    report.keyData.failureRate.value,
    report.keyData.runtime.value,
    report.keyData.serialNumber.value,
    report.keyData.overloadStatus.value,
    report.rootCause.serviceAnalysis.value,
    report.rootCause.pqAnalysis.value,
    report.rootCause.sqeSupplierAnalysis.value,
    report.rootCause.rdAnalysis.value,
    report.rootCause.cqeCustomerSolution.value,
    report.rootCause.currentConclusion.value,
    report.rootCause.rootCauseStatus.value,
    actionDetails,
  ];

  ws.addRow(rowData);

  // ── Style data row ──
  const dataRow = ws.getRow(dataRowIdx);
  // Calculate row height based on action count
  const minHeight = Math.max(80, report.actions.length * 28 + 10);
  dataRow.height = minHeight;

  dataRow.eachCell((cell, colNumber) => {
    const header = columns[colNumber - 1]?.header;
    cell.font = { size: 10, name: "微软雅黑" };
    cell.alignment = {
      vertical: "top",
      wrapText: true,
      horizontal: "left",
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FFE2E8F0" } },
      bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
      left: { style: "thin", color: { argb: "FFE2E8F0" } },
      right: { style: "thin", color: { argb: "FFE2E8F0" } },
    };
    // Highlight Actions column
    if (header === "改善措施明细") {
      cell.font = { size: 10, name: "微软雅黑" };
    }
  });

  // ── Embed images directly into cells ──
  // Column H (index 8) = 证据图片
  if (report.complaint.images.length > 0) {
    const imageCol = 8; // 1-based column index
    const imageCell = ws.getCell(dataRowIdx, imageCol);

    let yOffset = 0; // Track vertical position for stacking images
    for (let i = 0; i < report.complaint.images.length; i++) {
      const img = report.complaint.images[i];
      const url = getImageUrl(img.fileName);
      const imgBuffer = await fetchImage(url);

      if (!imgBuffer) continue;

      // Determine image format from extension
      const ext = img.fileName.split(".").pop()?.toLowerCase() || "jpg";
      const imgType: "png" | "jpeg" = ext === "png" ? "png" : "jpeg";

      // Convert to base64 for browser compatibility
      const bytes = new Uint8Array(imgBuffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);

      // Add image to workbook via base64
      const imageId = wb.addImage({
        base64,
        extension: imgType,
      });

      // Place image in the cell area
      // Each image ~100px tall, stack vertically
      const imgWidth = 0.85; // inches
      const imgHeight = 0.55; // inches
      const gap = 0.05;

      ws.addImage(imageId, {
        tl: { col: imageCol - 1 + 0.05, row: dataRowIdx - 1 + yOffset },
        ext: { width: imgWidth * 72, height: imgHeight * 72 },
        editAs: "oneCell",
      });

      yOffset += imgHeight + gap;
    }

    // Set cell value to description text as fallback
    imageCell.value = report.complaint.images.map((img, i) => `图片${i + 1}: ${img.description}`).join("\n");
  }

  // ── Freeze header row ──
  ws.views = [{ state: "frozen", ySplit: 1 }];

  // ── Instructions sheet ──
  const ws2 = wb.addWorksheet("导入说明");
  ws2.columns = [{ width: 70 }];
  const instructions = [
    ["4Q报告Excel导入说明"],
    [""],
    ["使用说明："],
    ["1. 第一张表(4Q报告数据)包含完整的4Q报告字段，证据图片列已嵌入真实照片"],
    ["2. 直接修改数据行(第2行)后保存即可导入"],
    ["3. 改善措施明细列中，每条记录用数字编号开头，格式：编号. 内容\\n   责任人: xxx | 截至日期: xxx | 状态: xxx"],
    ["4. 图片导出时已嵌入单元格，可直接查看"],
    [""],
    ["必填字段："],
    ["- 标题、客诉描述、事发日期、产品型号、客户"],
    ["- 改善措施明细(至少一条)"],
    [""],
    ["注意事项："],
    ["- 过载状态只能填：Yes / No / 待确认"],
    ["- 根因状态只能填：已确认 / 初步判断 / 验证中 / 待分析 / 待确认"],
    ["- Action状态只能填：Done / Ongoing / Delay / TBC / 待确认"],
  ];
  instructions.forEach((line) => ws2.addRow(line));
  const titleCell = ws2.getCell("A1");
  titleCell.font = { bold: true, size: 14, color: { argb: "FFFF6B00" }, name: "微软雅黑" };

  // ── Write file ──
  const customer = report.qualityIssue.customerName.value || "客户";
  const date = report.qualityIssue.issueDate.value || "";
  const filename = `4Q_${customer}_${date}_导出.xlsx`;

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
