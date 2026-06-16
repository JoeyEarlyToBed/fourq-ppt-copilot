import { useFourQStore } from "@/store/useFourQStore";
import type { EvidenceImage, ActionItem } from "@/types/fourq";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Edit3,
  Image as ImageIcon,
  Plus,
  Trash2,
  MessageSquare,
  Database,
  Search,
  ListTodo,
  AlertTriangle,
} from "lucide-react";

const statusColors: Record<string, string> = {
  Done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Ongoing: "bg-blue-50 text-blue-700 border-blue-200",
  Delay: "bg-red-50 text-red-700 border-red-200",
  TBC: "bg-slate-50 text-slate-600 border-slate-200",
  待确认: "bg-amber-50 text-amber-700 border-amber-200",
};

const statusDotColors: Record<string, string> = {
  Done: "bg-emerald-500",
  Ongoing: "bg-blue-500",
  Delay: "bg-red-500",
  TBC: "bg-slate-400",
  待确认: "bg-amber-500",
};

export function FourQEditor() {
  const report = useFourQStore((state) => state.report);
  const updateQualityIssue = useFourQStore((state) => state.updateQualityIssue);
  const updateComplaint = useFourQStore((state) => state.updateComplaint);
  const updateKeyData = useFourQStore((state) => state.updateKeyData);
  const updateRootCause = useFourQStore((state) => state.updateRootCause);
  const addAction = useFourQStore((state) => state.addAction);
  const removeAction = useFourQStore((state) => state.removeAction);
  const updateAction = useFourQStore((state) => state.updateAction);

  const handleAddAction = () => {
    addAction({
      id: `act-${Date.now()}`,
      actionContent: "",
      responsibleDepartment: "",
      responsiblePerson: "",
      planDate: "",
      status: "待确认",
    });
  };

  return (
    <div className="p-4 space-y-3">
      {/* Title Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-[#FF6B00] rounded-md flex items-center justify-center">
            <Edit3 className="w-3.5 h-3.5 text-white" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">Quality Issue</h3>
          <span className="text-xs text-slate-400">标题编辑</span>
        </div>
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-8">
            <label className="text-xs text-slate-500 mb-1 block">标题（日期 + 客户 + 产品 + 问题摘要）</label>
            <Input
              value={report.qualityIssue.title.value}
              onChange={(e) =>
                updateQualityIssue({
                  title: { ...report.qualityIssue.title, value: e.target.value, status: "manual" },
                })
              }
              className="text-sm border-slate-200"
              placeholder="例如：3/5 吉利春晓A1齿轮箱漏油"
            />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-slate-500 mb-1 block">Reference No.</label>
            <Input
              value={report.qualityIssue.referenceNo.value}
              onChange={(e) =>
                updateQualityIssue({
                  referenceNo: { ...report.qualityIssue.referenceNo, value: e.target.value, status: "manual" },
                })
              }
              className="text-sm border-slate-200"
              placeholder="参考编号"
            />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-slate-500 mb-1 block">Issue Date</label>
            <Input
              value={report.qualityIssue.issueDate.value}
              onChange={(e) =>
                updateQualityIssue({
                  issueDate: { ...report.qualityIssue.issueDate, value: e.target.value, status: "manual" },
                })
              }
              className="text-sm border-slate-200"
              placeholder="YYYY-MM-DD"
            />
          </div>
        </div>
      </div>

      {/* Four Quadrant Grid */}
      <div className="grid grid-cols-2 gap-3" style={{ minHeight: "500px" }}>
        {/* Top Left: Complaint */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-semibold text-slate-800">Complaint</h3>
            <span className="text-xs text-slate-400">客诉描述</span>
            {report.complaint.description.status === "missing" && (
              <span className="ml-auto inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-amber-50 text-amber-700 border border-amber-200">
                <AlertTriangle className="w-3 h-3 mr-1" />
                待补充
              </span>
            )}
          </div>
          <Textarea
            value={report.complaint.description.value}
            onChange={(e) =>
              updateComplaint({
                description: { ...report.complaint.description, value: e.target.value, status: "manual" },
              })
            }
            className="flex-1 text-sm border-slate-200 resize-none min-h-[120px]"
            placeholder="描述客户投诉的问题、现象、影响范围..."
          />
          <div className="mt-3">
            <div className="flex items-center gap-2 mb-2">
              <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500">证据图片 ({report.complaint.images.length})</span>
            </div>
            <div className="flex gap-2">
              {report.complaint.images.map((img: EvidenceImage) => (
                <div
                  key={img.id}
                  className="w-20 h-20 bg-slate-100 rounded-lg border border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-[#FF6B00] transition-colors"
                >
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                  <span className="text-[10px] text-slate-500 mt-1 px-1 truncate w-full text-center">
                    {img.fileName}
                  </span>
                </div>
              ))}
              <div className="w-20 h-20 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#FF6B00] transition-colors">
                <Plus className="w-5 h-5 text-slate-400" />
                <span className="text-[10px] text-slate-400 mt-1">添加</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Right: Key Data */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">Key Data</h3>
            <span className="text-xs text-slate-400">关键数据</span>
          </div>
          <div className="space-y-2">
            {[
              { key: "dateOfIncident", label: "Date(s) of incident", required: true },
              { key: "productName", label: "Product Name", required: true },
              { key: "manufacturingDate", label: "Manufacturing Date", required: true },
              { key: "customer", label: "Customer", required: true },
              { key: "endCustomer", label: "End Customer", required: false },
              { key: "integrator", label: "Integrator", required: false },
              { key: "failureRate", label: "Failure Rate at customer", required: true },
              { key: "runtime", label: "Runtime", required: true },
              { key: "serialNumber", label: "Serial number", required: true },
            ].map((field) => {
              const keyData = report.keyData;
              const fieldValue = keyData[field.key as keyof typeof keyData] as { value: string; status?: string };
              const isMissing = !fieldValue?.value || fieldValue.status === "missing";
              return (
                <div key={field.key} className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 w-36 shrink-0 text-right">
                    {field.label}
                    {field.required && <span className="text-red-400 ml-0.5">*</span>}
                  </span>
                  <span className="text-xs text-slate-400">:</span>
                  <Input
                    value={fieldValue?.value || ""}
                    onChange={(e) =>
                      updateKeyData({
                        [field.key]: {
                          ...fieldValue,
                          value: e.target.value,
                          status: e.target.value ? "manual" : "missing",
                        },
                      })
                    }
                    className={`flex-1 h-7 text-xs ${
                      isMissing
                        ? "border-amber-300 bg-amber-50 focus:bg-white"
                        : "border-slate-200"
                    }`}
                    placeholder={isMissing ? "待确认" : ""}
                  />
                </div>
              );
            })}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 w-36 shrink-0 text-right">
                是否存在过载
                <span className="text-red-400 ml-0.5">*</span>
              </span>
              <span className="text-xs text-slate-400">:</span>
              <Select
                value={report.keyData.overloadStatus.value || "待确认"}
                onValueChange={(value) =>
                  updateKeyData({
                    overloadStatus: {
                      ...report.keyData.overloadStatus,
                      value: value as "Yes" | "No" | "待确认",
                      status: value === "待确认" ? "missing" : "manual",
                    },
                  })
                }
              >
                <SelectTrigger className="flex-1 h-7 text-xs border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Yes">Yes</SelectItem>
                  <SelectItem value="No">No</SelectItem>
                  <SelectItem value="待确认">待确认</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Bottom Left: Root Cause */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-purple-500" />
            <h3 className="text-sm font-semibold text-slate-800">Root Cause</h3>
            <span className="text-xs text-slate-400">根因分析</span>
          </div>
          <div className="space-y-3">
            {[
              { key: "serviceAnalysis", label: "售后现场排查" },
              { key: "pqAnalysis", label: "厂内/PQ排查" },
              { key: "sqeSupplierAnalysis", label: "供应商/SQE分析" },
              { key: "rdAnalysis", label: "研发/TSS分析" },
              { key: "cqeCustomerSolution", label: "CQE客户方案" },
              { key: "currentConclusion", label: "当前结论/状态" },
            ].map((section) => {
              const rootCause = report.rootCause;
              const fieldValue = rootCause[section.key as keyof typeof rootCause] as { value: string; status?: string } | undefined;
              const isMissing = !fieldValue?.value || fieldValue.status === "missing";
              return (
                <div key={section.key}>
                  <label className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${isMissing ? "bg-amber-400" : "bg-emerald-400"}`} />
                    {section.label}
                    {isMissing && <span className="text-[10px] text-amber-600 font-normal">待补充</span>}
                  </label>
                  <Textarea
                    value={fieldValue?.value || ""}
                    onChange={(e) =>
                      updateRootCause({
                        [section.key]: {
                          ...fieldValue,
                          value: e.target.value,
                          status: e.target.value ? "manual" : "missing",
                        },
                      })
                    }
                    className={`text-xs border-slate-200 resize-none min-h-[50px] ${
                      isMissing ? "border-amber-300 bg-amber-50 focus:bg-white" : ""
                    }`}
                    placeholder={`输入${section.label}...`}
                  />
                </div>
              );
            })}
            <div>
              <label className="text-xs font-medium text-slate-700 mb-1 block">根因状态</label>
              <Select
                value={report.rootCause.rootCauseStatus.value || "待分析"}
                onValueChange={(value) =>
                  updateRootCause({
                    rootCauseStatus: {
                      ...report.rootCause.rootCauseStatus,
                      value: value as "已确认" | "初步判断" | "验证中" | "待分析" | "待确认",
                      status: "manual",
                    },
                  })
                }
              >
                <SelectTrigger className="h-8 text-xs border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="已确认">已确认</SelectItem>
                  <SelectItem value="初步判断">初步判断</SelectItem>
                  <SelectItem value="验证中">验证中</SelectItem>
                  <SelectItem value="待分析">待分析</SelectItem>
                  <SelectItem value="待确认">待确认</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Bottom Right: Actions */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <ListTodo className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-slate-800">Actions</h3>
            <span className="text-xs text-slate-400">改善措施</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAddAction}
              className="ml-auto h-7 text-xs text-[#FF6B00] hover:text-[#E55A00] hover:bg-orange-50"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              新增Action
            </Button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left text-[10px] font-medium text-slate-500 py-1.5 pr-2 w-1/3">Actions</th>
                  <th className="text-left text-[10px] font-medium text-slate-500 py-1.5 pr-2 w-16">Responsible</th>
                  <th className="text-left text-[10px] font-medium text-slate-500 py-1.5 pr-2 w-14">Date</th>
                  <th className="text-left text-[10px] font-medium text-slate-500 py-1.5 w-20">Status</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {report.actions.map((action: ActionItem, idx: number) => (
                  <tr key={action.id} className="border-b border-slate-100">
                    <td className="py-1 pr-2">
                      <Input
                        value={action.actionContent}
                        onChange={(e) => updateAction(action.id, { actionContent: e.target.value })}
                        className="h-7 text-[11px] border-slate-200"
                        placeholder={`Action ${idx + 1}`}
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <Input
                        value={action.responsiblePerson || action.responsibleDepartment}
                        onChange={(e) => updateAction(action.id, { responsiblePerson: e.target.value })}
                        className={`h-7 text-[11px] border-slate-200 ${!action.responsiblePerson ? "border-amber-300 bg-amber-50" : ""}`}
                        placeholder="责任人"
                      />
                    </td>
                    <td className="py-1 pr-2">
                      <Input
                        value={action.planDate}
                        onChange={(e) => updateAction(action.id, { planDate: e.target.value })}
                        className="h-7 text-[11px] border-slate-200"
                        placeholder="日期"
                      />
                    </td>
                    <td className="py-1">
                      <Select
                        value={action.status}
                        onValueChange={(value) =>
                          updateAction(action.id, { status: value as ActionItem["status"] })
                        }
                      >
                        <SelectTrigger className={`h-7 text-[10px] px-2 ${statusColors[action.status]}`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1 ${statusDotColors[action.status]}`} />
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Done">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                              Done
                            </span>
                          </SelectItem>
                          <SelectItem value="Ongoing">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5" />
                              Ongoing
                            </span>
                          </SelectItem>
                          <SelectItem value="Delay">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5" />
                              Delay
                            </span>
                          </SelectItem>
                          <SelectItem value="TBC">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-1.5" />
                              TBC
                            </span>
                          </SelectItem>
                          <SelectItem value="待确认">
                            <span className="flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" />
                              待确认
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-1 pl-1">
                      <button
                        onClick={() => removeAction(action.id)}
                        className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
