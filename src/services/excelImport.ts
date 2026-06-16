import * as XLSX from "xlsx";
import type { FourQReport, ActionItem } from "@/types/fourq";

/**
 * Import a fixed-format single-row Excel and map to FourQReport.
 * Supports both merged Actions column and separate columns.
 * No AI processing, no parsing - direct field mapping.
 */
export function importFourQExcel(data: ArrayBuffer): Partial<FourQReport> {
  const wb = XLSX.read(data, { type: "array" });
  const wsName = wb.SheetNames[0];
  const ws = wb.Sheets[wsName];

  const rows: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

  if (rows.length < 2) {
    throw new Error("Excel文件格式错误：至少需要包含标题行和数据行");
  }

  const headers = (rows[0] as string[]).map((h) => String(h).trim());
  const dataRow = rows[1] as string[];

  // ── Column name mapping (Chinese / English) ──
  const colMap: Record<string, string> = {
    "标题": "Title",
    "参考编号": "ReferenceNo",
    "问题日期": "IssueDate",
    "客户名称": "CustomerName",
    "产品名称": "ProductName",
    "问题摘要": "IssueSummary",
    "客诉描述": "Complaint",
    "证据图片": "Images",
    "事发日期": "DateOfIncident",
    "产品型号": "ProductName_KeyData",
    "制造日期": "ManufacturingDate",
    "客户": "Customer",
    "终端客户": "EndCustomer",
    "集成商": "Integrator",
    "失效率": "FailureRate",
    "运行时长": "Runtime",
    "序列号": "SerialNumber",
    "过载状态": "OverloadStatus",
    "售后排查": "ServiceAnalysis",
    "PQ排查": "PQAnalysis",
    "SQE分析": "SQEAnalysis",
    "研发分析": "RDAnalysis",
    "CQE客户方案": "CQECustomerSolution",
    "当前结论": "CurrentConclusion",
    "根因状态": "RootCauseStatus",
    // Merged action column
    "改善措施明细": "Actions_Merged",
    // Legacy separate columns
    "改善措施": "Actions_Content",
    "责任人": "Actions_Responsible",
    "计划日期": "Actions_Date",
    "状态": "Actions_Status",
    // English headers
    "Title": "Title",
    "ReferenceNo": "ReferenceNo",
    "IssueDate": "IssueDate",
    "CustomerName": "CustomerName",
    "IssueSummary": "IssueSummary",
    "Complaint": "Complaint",
    "DateOfIncident": "DateOfIncident",
    "ManufacturingDate": "ManufacturingDate",
    "Customer": "Customer",
    "EndCustomer": "EndCustomer",
    "Integrator": "Integrator",
    "FailureRate": "FailureRate",
    "Runtime": "Runtime",
    "SerialNumber": "SerialNumber",
    "OverloadStatus": "OverloadStatus",
    "ServiceAnalysis": "ServiceAnalysis",
    "PQAnalysis": "PQAnalysis",
    "SQEAnalysis": "SQEAnalysis",
    "RDAnalysis": "RDAnalysis",
    "CQECustomerSolution": "CQECustomerSolution",
    "CurrentConclusion": "CurrentConclusion",
    "RootCauseStatus": "RootCauseStatus",
    "Actions_Content": "Actions_Content",
    "Actions_Responsible": "Actions_Responsible",
    "Actions_Date": "Actions_Date",
    "Actions_Status": "Actions_Status",
  };

  // Build normalized lookup
  const lookup: Record<string, string> = {};
  headers.forEach((h, idx) => {
    const key = colMap[h];
    if (key) lookup[key] = String(dataRow[idx] || "").trim();
  });

  const get = (key: string): string => lookup[key] || "";

  // ── Parse Actions ──
  let actions = [];

  if (lookup["Actions_Merged"]) {
    // New format: merged column
    // Format: "1. content\n   责任人: name | 截至日期: date | 状态: status\n\n2. ..."
    const mergedText = lookup["Actions_Merged"];
    const actionBlocks = mergedText
      .split(/\n\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const block of actionBlocks) {
      const lines = block.split("\n").map((l) => l.trim());
      if (lines.length === 0) continue;

      // First line: "1. action content"
      const contentMatch = lines[0].match(/^\d+\.\s*(.+)$/);
      const actionContent = contentMatch ? contentMatch[1] : lines[0];

      // Second line: "责任人: name | 截至日期: date | 状态: status"
      let responsiblePerson = "";
      let planDate = "";
      let status: ActionItem["status"] = "待确认";

      if (lines.length > 1) {
        const detailLine = lines[1];
        const respMatch = detailLine.match(/责任人:\s*([^|]+)/);
        const dateMatch = detailLine.match(/截至日期:\s*([^|]+)/);
        const statusMatch = detailLine.match(/状态:\s*(\S+)/);

        if (respMatch) responsiblePerson = respMatch[1].trim();
        if (dateMatch) planDate = dateMatch[1].trim();
        if (statusMatch) status = statusMatch[1].trim() as ActionItem["status"];
      }

      if (actionContent || responsiblePerson) {
        actions.push({
          id: `act-import-${actions.length}`,
          actionContent,
          responsibleDepartment: "",
          responsiblePerson,
          planDate,
          status,
        });
      }
    }
  } else if (lookup["Actions_Content"]) {
    // Legacy format: separate columns
    const splitActions = (val: string): string[] => {
      if (!val) return [];
      return val.includes("\n") ? val.split("\n") : val.split(" | ");
    };
    const contents = splitActions(get("Actions_Content"));
    const responsibles = splitActions(get("Actions_Responsible"));
    const dates = splitActions(get("Actions_Date"));
    const statuses = splitActions(get("Actions_Status"));

    const maxActions = Math.max(contents.length, responsibles.length, dates.length, statuses.length);
    for (let i = 0; i < maxActions; i++) {
      if (!contents[i] && !responsibles[i]) continue;
      actions.push({
        id: `act-import-${i}`,
        actionContent: contents[i] || "",
        responsibleDepartment: "",
        responsiblePerson: responsibles[i] || "",
        planDate: dates[i] || "",
        status: (statuses[i] as ActionItem["status"]) || "待确认",
      });
    }
  }

  if (actions.length === 0) {
    actions.push({
      id: "act-import-0",
      actionContent: "",
      responsibleDepartment: "",
      responsiblePerson: "",
      planDate: "",
      status: "待确认" as const,
    });
  }

  const now = new Date().toISOString();

  return {
    qualityIssue: {
      title: { value: get("Title"), status: "manual" },
      referenceNo: { value: get("ReferenceNo"), status: "manual" },
      issueDate: { value: get("IssueDate"), status: "manual" },
      customerName: { value: get("CustomerName"), status: "manual" },
      productName: { value: get("ProductName"), status: "manual" },
      issueSummary: { value: get("IssueSummary"), status: "manual" },
    },
    complaint: {
      description: { value: get("Complaint"), status: "manual" },
      images: [],
    },
    keyData: {
      dateOfIncident: { value: get("DateOfIncident"), status: "manual" },
      productName: { value: get("ProductName_KeyData") || get("ProductName"), status: "manual" },
      manufacturingDate: { value: get("ManufacturingDate"), status: "manual" },
      customer: { value: get("Customer"), status: "manual" },
      endCustomer: { value: get("EndCustomer"), status: "manual" },
      integrator: { value: get("Integrator"), status: "manual" },
      failureRate: { value: get("FailureRate"), status: "manual" },
      runtime: { value: get("Runtime"), status: "manual" },
      serialNumber: { value: get("SerialNumber"), status: "manual" },
      overloadStatus: {
        value: (get("OverloadStatus") as "Yes" | "No" | "待确认") || "待确认",
        status: "manual",
      },
      complaintQuantity: { value: "", status: "missing" },
    },
    rootCause: {
      serviceAnalysis: { value: get("ServiceAnalysis"), status: "manual" },
      pqAnalysis: { value: get("PQAnalysis"), status: "manual" },
      sqeSupplierAnalysis: { value: get("SQEAnalysis"), status: "manual" },
      rdAnalysis: { value: get("RDAnalysis"), status: "manual" },
      cqeCustomerSolution: { value: get("CQECustomerSolution"), status: "manual" },
      currentConclusion: { value: get("CurrentConclusion"), status: "manual" },
      rootCauseStatus: {
        value: (get("RootCauseStatus") as "已确认" | "初步判断" | "验证中" | "待分析" | "待确认") || "待分析",
        status: "manual",
      },
    },
    actions,
    metadata: {
      createdAt: now,
      updatedAt: now,
      aiGenerated: false,
      version: "imported",
    },
  };
}
