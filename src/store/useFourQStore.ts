import { create } from "zustand";
import type {
  AppStep,
  MaterialFile,
  FourQReport,
  CompletenessItem,
  ProcessingStep,
  ActionItem,
} from "@/types/fourq";

// Default demo data based on real 4Q PPT
const defaultReport: FourQReport = {
  qualityIssue: {
    title: { value: "3/5 吉利春晓A1齿轮箱漏油", status: "ai_draft" },
    referenceNo: { value: "QI-2026-0312", status: "ai_draft" },
    issueDate: { value: "2026-03-05", status: "confirmed" },
    customerName: { value: "春晓极氪工厂", status: "confirmed" },
    productName: { value: "KR 210 R2700-2", status: "confirmed" },
    issueSummary: { value: "A1轴输出侧密封圈脱出导致齿轮箱漏油", status: "ai_draft" },
  },
  complaint: {
    description: {
      value: "3.2日客户现场反馈未使用机器人A1轴输出侧密封圈脱出导致大量漏油，客户现不接受我们更换新的齿轮箱，要求我们更换新机，项目经理协调中；",
      status: "confirmed",
    },
    images: [
      { id: "img-1", fileName: "/sample_oil_leak.jpg", description: "A1轴输出侧漏油现场照片" },
      { id: "img-2", fileName: "/sample_oil_leak.jpg", description: "密封圈脱出特写" },
    ],
  },
  keyData: {
    dateOfIncident: { value: "2026-03-05", status: "confirmed" },
    productName: { value: "KR 210 R2700-2", status: "confirmed" },
    manufacturingDate: { value: "2026-01-21", status: "confirmed" },
    customer: { value: "春晓极氪工厂", status: "confirmed" },
    endCustomer: { value: "", status: "missing" },
    integrator: { value: "", status: "missing" },
    failureRate: { value: "1/125台", status: "confirmed" },
    runtime: { value: "0H", status: "confirmed" },
    serialNumber: { value: "810170450", status: "confirmed" },
    overloadStatus: { value: "No", status: "confirmed" },
    complaintQuantity: { value: "1台", status: "ai_draft" },
  },
  rootCause: {
    serviceAnalysis: {
      value: "顺德工厂过程产线排查未见异常。供应商过程排查：气密性百检；零部件加工粗糙度抽检，该零件未抽检。",
      status: "confirmed",
    },
    pqAnalysis: { value: "产线过程排查，未见异常", status: "confirmed" },
    sqeSupplierAnalysis: {
      value: "失效件分析：1.密封件弹出模拟测试（智同提供正常件经验值2-3Bar弹出）：失效件A重新压入减速机：2-2.2 Bar气压密封件弹出；新密封圈B压入减速机：1.6bar。2.尺寸测试：针齿壳内径：超差上偏差0.0147mm，粗糙度Ra2.2合格(Ra1.6-3.2)。供应商测试反馈：400CS密封圈比对纳博，由三层密封变更为了两层，其保持力明显下降，故计划进行结构优化提升密封圈保持力。",
      status: "confirmed",
    },
    rdAnalysis: { value: "", status: "missing" },
    cqeCustomerSolution: { value: "客户不接受更换齿轮箱，要求更换新机，项目经理协调中", status: "ai_draft" },
    currentConclusion: { value: "初步判断为密封圈设计变更（三层变两层）导致保持力不足", status: "ai_draft" },
    rootCauseStatus: { value: "初步判断", status: "ai_draft" },
  },
  actions: [
    {
      id: "a1",
      actionContent: "售后A1齿轮箱与客户沟通是否可以更换，坏件返回分析",
      responsibleDepartment: "售后",
      responsiblePerson: "",
      planDate: "2026-03-06",
      status: "Done",
    },
    {
      id: "a2",
      actionContent: "产线过程排查，未见异常",
      responsibleDepartment: "PQ",
      responsiblePerson: "",
      planDate: "2026-03-05",
      status: "Done",
    },
    {
      id: "a3",
      actionContent: "供应商过程排查",
      responsibleDepartment: "SQE",
      responsiblePerson: "",
      planDate: "2026-03-05",
      status: "Done",
    },
    {
      id: "a4",
      actionContent: "顺德厂内坏件分析中",
      responsibleDepartment: "CQ",
      responsiblePerson: "",
      planDate: "2026-03-06",
      status: "Done",
    },
    {
      id: "a5",
      actionContent: "400CS减速机防脱改善",
      responsibleDepartment: "SQE",
      responsiblePerson: "李秋芳/智同",
      planDate: "TBC",
      status: "Ongoing",
    },
  ],
  metadata: {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiGenerated: true,
    version: "1.0",
  },
};

const defaultProcessingSteps: ProcessingStep[] = [
  { id: "step-1", name: "材料解析", description: "解析上传的文件内容，提取文本和表格", status: "pending", progress: 0, logs: [] },
  { id: "step-2", name: "OCR识别", description: "识别图片中的文字信息", status: "pending", progress: 0, logs: [] },
  { id: "step-3", name: "4Q字段抽取", description: "AI从材料中抽取4Q关键字段", status: "pending", progress: 0, logs: [] },
  { id: "step-4", name: "4Q草稿生成", description: "根据抽取的字段生成4Q报告草稿", status: "pending", progress: 0, logs: [] },
  { id: "step-5", name: "缺失项检查", description: "检查必填字段是否完整，标记风险项", status: "pending", progress: 0, logs: [] },
  { id: "step-6", name: "PPT布局规划", description: "规划PPT四象限布局和分页", status: "pending", progress: 0, logs: [] },
];

interface FourQState {
  currentStep: AppStep;
  setCurrentStep: (step: AppStep) => void;
  materials: MaterialFile[];
  addMaterial: (material: MaterialFile) => void;
  removeMaterial: (id: string) => void;
  updateMaterialStatus: (id: string, status: MaterialFile["parseStatus"]) => void;
  processingSteps: ProcessingStep[];
  updateProcessingStep: (id: string, updates: Partial<ProcessingStep>) => void;
  resetProcessingSteps: () => void;
  addProcessingLog: (stepId: string, log: string) => void;
  report: FourQReport;
  updateReport: (updates: Partial<FourQReport>) => void;
  updateQualityIssue: (updates: Partial<FourQReport["qualityIssue"]>) => void;
  updateComplaint: (updates: Partial<FourQReport["complaint"]>) => void;
  updateKeyData: (updates: Partial<FourQReport["keyData"]>) => void;
  updateRootCause: (updates: Partial<FourQReport["rootCause"]>) => void;
  addAction: (action: ActionItem) => void;
  removeAction: (id: string) => void;
  updateAction: (id: string, updates: Partial<ActionItem>) => void;
  completenessItems: CompletenessItem[];
  checkCompleteness: () => void;
}

export const useFourQStore = create<FourQState>((set, get) => ({
  currentStep: "upload",
  setCurrentStep: (step) => set({ currentStep: step }),

  materials: [],
  addMaterial: (material) =>
    set((state) => ({ materials: [...state.materials, material] })),
  removeMaterial: (id) =>
    set((state) => ({ materials: state.materials.filter((m) => m.id !== id) })),
  updateMaterialStatus: (id, parseStatus) =>
    set((state) => ({
      materials: state.materials.map((m) => (m.id === id ? { ...m, parseStatus } : m)),
    })),

  processingSteps: defaultProcessingSteps,
  updateProcessingStep: (id, updates) =>
    set((state) => ({
      processingSteps: state.processingSteps.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),
  resetProcessingSteps: () => set({ processingSteps: defaultProcessingSteps }),
  addProcessingLog: (stepId, log) =>
    set((state) => ({
      processingSteps: state.processingSteps.map((s) =>
        s.id === stepId ? { ...s, logs: [...s.logs, log] } : s
      ),
    })),

  report: defaultReport,
  updateReport: (updates) => set((state) => ({ report: { ...state.report, ...updates } })),
  updateQualityIssue: (updates) =>
    set((state) => ({
      report: { ...state.report, qualityIssue: { ...state.report.qualityIssue, ...updates } },
    })),
  updateComplaint: (updates) =>
    set((state) => ({
      report: { ...state.report, complaint: { ...state.report.complaint, ...updates } },
    })),
  updateKeyData: (updates) =>
    set((state) => ({
      report: { ...state.report, keyData: { ...state.report.keyData, ...updates } },
    })),
  updateRootCause: (updates) =>
    set((state) => ({
      report: { ...state.report, rootCause: { ...state.report.rootCause, ...updates } },
    })),
  addAction: (action) =>
    set((state) => ({ report: { ...state.report, actions: [...state.report.actions, action] } })),
  removeAction: (id) =>
    set((state) => ({
      report: { ...state.report, actions: state.report.actions.filter((a) => a.id !== id) },
    })),
  updateAction: (id, updates) =>
    set((state) => ({
      report: {
        ...state.report,
        actions: state.report.actions.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      },
    })),

  completenessItems: [],
  checkCompleteness: () => {
    const { report } = get();
    const items: CompletenessItem[] = [];

    if (!report.qualityIssue.title.value) {
      items.push({ id: "qi-title", field: "标题", section: "Quality Issue", severity: "blocking", message: "缺少标题（建议格式：日期+客户+产品+问题摘要）", resolved: false });
    }
    if (!report.qualityIssue.issueDate.value) {
      items.push({ id: "qi-date", field: "Issue Date", section: "Quality Issue", severity: "high", message: "缺少问题日期", resolved: false });
    }
    if (!report.complaint.description.value) {
      items.push({ id: "comp-desc", field: "Complaint描述", section: "Complaint", severity: "blocking", message: "缺少客诉描述", resolved: false });
    }

    const kdChecks = [
      { key: "dateOfIncident", label: "Date(s) of incident", high: true },
      { key: "productName", label: "Product Name", high: true },
      { key: "manufacturingDate", label: "Manufacturing Date", high: false },
      { key: "customer", label: "Customer", high: false },
      { key: "failureRate", label: "Failure Rate at customer", high: false },
      { key: "runtime", label: "Runtime", high: false },
      { key: "serialNumber", label: "Serial number", high: false },
    ];
    kdChecks.forEach(({ key, label, high }) => {
      const field = report.keyData[key as keyof typeof report.keyData] as { value: string; status?: string };
      if (!field?.value || field.status === "missing") {
        items.push({ id: `kd-${key}`, field: label, section: "Key Data", severity: high ? "high" : "medium", message: `缺少${label}${key === "runtime" || key === "serialNumber" ? "，不得编造数据" : "，需确认"}`, resolved: false });
      }
    });
    if (report.keyData.overloadStatus.status === "missing") {
      items.push({ id: "kd-overload", field: "是否存在过载", section: "Key Data", severity: "high", message: "过载状态未确认，不得默认填写No", resolved: false });
    }
    if (!report.rootCause.cqeCustomerSolution.value) {
      items.push({ id: "rc-cqe", field: "CQE客户方案", section: "Root Cause", severity: "high", message: "缺少CQE客户方案，必须补充", resolved: false });
    }
    if (report.rootCause.rootCauseStatus.status === "missing") {
      items.push({ id: "rc-status", field: "根因状态", section: "Root Cause", severity: "medium", message: "根因状态未确认", resolved: false });
    }
    report.actions.forEach((action: ActionItem, idx: number) => {
      if (!action.responsiblePerson) {
        items.push({ id: `act-rp-${idx}`, field: `Action #${idx + 1} 责任人`, section: "Actions", severity: "medium", message: `Action ${idx + 1} 缺少具体责任人，不得编造`, resolved: false });
      }
      if (!action.planDate) {
        items.push({ id: `act-date-${idx}`, field: `Action #${idx + 1} 计划日期`, section: "Actions", severity: "medium", message: `Action ${idx + 1} 缺少计划日期`, resolved: false });
      }
    });

    set({ completenessItems: items });
  },
}));
