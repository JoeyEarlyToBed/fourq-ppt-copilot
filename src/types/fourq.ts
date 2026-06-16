// Field value with source tracking
export interface FieldValue<T = string> {
  value: T;
  confidence?: number;
  source?: FieldSource[];
  status?: "confirmed" | "ai_draft" | "missing" | "conflict" | "manual";
}

export interface FieldSource {
  fileName: string;
  sourceLocation: string;
  rawText: string;
}

// Material file types
export interface MaterialFile {
  id: string;
  fileName: string;
  fileType: "pdf" | "docx" | "pptx" | "xlsx" | "image" | "text";
  size: number;
  sourceBlocks: SourceBlock[];
  parseStatus: "pending" | "parsing" | "success" | "error";
  objectUrl?: string;
}

export interface SourceBlock {
  id: string;
  fileName: string;
  sourceLocation: string;
  contentType: "text" | "table" | "image_placeholder" | "ocr_text";
  content: string;
}

// 4Q Report Structure
export interface FourQReport {
  qualityIssue: QualityIssue;
  complaint: ComplaintSection;
  keyData: KeyDataSection;
  rootCause: RootCauseSection;
  actions: ActionItem[];
  metadata: ReportMetadata;
}

export interface QualityIssue {
  title: FieldValue;
  referenceNo: FieldValue;
  issueDate: FieldValue;
  customerName: FieldValue;
  productName: FieldValue;
  issueSummary: FieldValue;
}

export interface ComplaintSection {
  description: FieldValue;
  images: EvidenceImage[];
}

export interface KeyDataSection {
  dateOfIncident: FieldValue;
  productName: FieldValue;
  manufacturingDate: FieldValue;
  customer: FieldValue;
  endCustomer: FieldValue;
  integrator: FieldValue;
  failureRate: FieldValue;
  runtime: FieldValue;
  serialNumber: FieldValue;
  overloadStatus: FieldValue<"Yes" | "No" | "待确认">;
  complaintQuantity: FieldValue;
}

export interface RootCauseSection {
  serviceAnalysis: FieldValue;
  pqAnalysis: FieldValue;
  sqeSupplierAnalysis: FieldValue;
  rdAnalysis: FieldValue;
  cqeCustomerSolution: FieldValue;
  currentConclusion: FieldValue;
  rootCauseStatus: FieldValue<"已确认" | "初步判断" | "验证中" | "待分析" | "待确认">;
}

export interface ActionItem {
  id: string;
  actionContent: string;
  responsibleDepartment: string;
  responsiblePerson: string;
  planDate: string;
  status: "Done" | "Ongoing" | "Delay" | "TBC" | "待确认";
}

export interface EvidenceImage {
  id: string;
  fileName: string;
  description: string;
}

export interface ReportMetadata {
  createdAt: string;
  updatedAt: string;
  aiGenerated: boolean;
  version: string;
}

// Completeness check
export interface CompletenessItem {
  id: string;
  field: string;
  section: string;
  severity: "blocking" | "high" | "medium" | "low";
  message: string;
  resolved: boolean;
}

// AI Processing step
export interface ProcessingStep {
  id: string;
  name: string;
  description: string;
  status: "pending" | "running" | "success" | "warning" | "error";
  progress: number;
  logs: string[];
}

// App step
export type AppStep = "upload" | "processing" | "editor" | "export";
