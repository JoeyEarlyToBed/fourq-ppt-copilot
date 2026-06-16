import { useRef, useEffect, useCallback } from "react";
import { useFourQStore } from "@/store/useFourQStore";
import type { ActionItem } from "@/types/fourq";

const statusDotColors: Record<string, string> = {
  Done: "#10B981",
  Ongoing: "#3B82F6",
  Delay: "#EF4444",
  TBC: "#94A3B8",
  待确认: "#F59E0B",
};

function useAutoFontSize() {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const adjust = useCallback(() => {
    const container = ref.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const containerH = container.clientHeight;
    let fontSize = 11; // start px
    content.style.fontSize = `${fontSize}px`;
    content.style.lineHeight = "1.5";

    // Binary search for best font size
    let low = 6;
    let high = 16;
    let best = low;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      content.style.fontSize = `${mid}px`;
      // Force reflow
      void content.offsetHeight;

      if (content.scrollHeight <= containerH) {
        best = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    content.style.fontSize = `${best}px`;
    content.style.lineHeight = best < 8 ? "1.3" : "1.5";
  }, []);

  useEffect(() => {
    adjust();
    const ro = new ResizeObserver(() => adjust());
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [adjust]);

  return { ref, contentRef, adjust };
}

export function PptxPreview() {
  const report = useFourQStore((s) => s.report);

  const complaintContainer = useAutoFontSize();
  const keyDataContainer = useAutoFontSize();
  const rootCauseContainer = useAutoFontSize();
  const actionsContainer = useAutoFontSize();

  // Re-adjust when report changes
  useEffect(() => {
    const timer = setTimeout(() => {
      complaintContainer.adjust();
      keyDataContainer.adjust();
      rootCauseContainer.adjust();
      actionsContainer.adjust();
    }, 100);
    return () => clearTimeout(timer);
  }, [report, complaintContainer, keyDataContainer, rootCauseContainer, actionsContainer]);

  return (
    <div
      className="bg-white shadow-2xl rounded-lg overflow-hidden mx-auto"
      style={{ width: "800px", aspectRatio: "16/9", minWidth: "800px" }}
    >
      <div className="w-full h-full flex flex-col relative">
        {/* KUKA Header Bar */}
        <div className="h-8 bg-[#FF6B00] flex items-center px-4 shrink-0">
          <span className="text-white font-bold text-sm tracking-wider">KUKA</span>
          <span className="text-white/70 text-xs ml-3">Review OPS Quality | D. Knodel | www.kuka.com</span>
        </div>

        {/* Title Area */}
        <div className="px-5 py-2 border-b-2 border-[#FF6B00] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Quality Issue:</span>
            <span className="text-base font-bold text-[#FF6B00]">
              {report.qualityIssue.title.value || "待输入标题"}
            </span>
          </div>
          {report.qualityIssue.referenceNo.value && (
            <p className="text-[10px] text-slate-500 mt-0.5">
              Reference No.: {report.qualityIssue.referenceNo.value}
            </p>
          )}
        </div>

        {/* Four Quadrant Grid - NO overflow-auto, fixed height */}
        <div className="flex-1 grid grid-cols-2 grid-rows-2 min-h-0">
          {/* Top Left: Complaint */}
          <div className="border-r border-b border-[#FF6B00] p-3 overflow-hidden" ref={complaintContainer.ref}>
            <div className="flex items-center gap-1.5 mb-1 shrink-0">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-sm" />
              <span className="text-xs font-bold text-slate-700">Complaint</span>
            </div>
            <div ref={complaintContainer.contentRef} className="break-words">
              <p className="whitespace-pre-wrap">
                {report.complaint.description.value || "待补充客诉描述"}
              </p>
              {report.complaint.images.length > 0 && (
                <div className="flex gap-1.5 mt-2">
                  {report.complaint.images.map((img) => (
                    <img
                      key={img.id}
                      src={img.fileName}
                      alt={img.description}
                      className="w-14 h-10 object-cover rounded border border-slate-200 shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Top Right: Key Data */}
          <div className="border-b border-[#FF6B00] p-3 overflow-hidden" ref={keyDataContainer.ref}>
            <div className="flex items-center gap-1.5 mb-1 shrink-0">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-sm" />
              <span className="text-xs font-bold text-slate-700">Key Data</span>
            </div>
            <div ref={keyDataContainer.contentRef} className="break-words">
              {[
                { label: "Date(s) of incident:", value: report.keyData.dateOfIncident.value },
                { label: "Product Name:", value: report.keyData.productName.value },
                { label: "Manufacturing Date:", value: report.keyData.manufacturingDate.value },
                { label: "Customer:", value: report.keyData.customer.value },
                { label: "Failure Rate at customer:", value: report.keyData.failureRate.value },
                { label: "Runtime:", value: report.keyData.runtime.value },
                { label: "Serial number:", value: report.keyData.serialNumber.value },
                { label: "是否存在过载:", value: report.keyData.overloadStatus.value },
              ].map((field) => (
                <div key={field.label} className="flex items-baseline gap-1">
                  <span className="w-28 shrink-0 text-right opacity-70">{field.label}</span>
                  <span className={`font-medium ${!field.value ? "text-amber-600" : ""}`}>
                    {field.value || "待确认"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Left: Root Cause */}
          <div className="border-r border-[#FF6B00] p-3 overflow-hidden" ref={rootCauseContainer.ref}>
            <div className="flex items-center gap-1.5 mb-1 shrink-0">
              <span className="w-1.5 h-1.5 bg-purple-500 rounded-sm" />
              <span className="text-xs font-bold text-slate-700">Root Cause</span>
            </div>
            <div ref={rootCauseContainer.contentRef} className="break-words">
              {[
                { label: "售后现场排查", value: report.rootCause.serviceAnalysis.value },
                { label: "厂内/PQ排查", value: report.rootCause.pqAnalysis.value },
                { label: "供应商/SQE分析", value: report.rootCause.sqeSupplierAnalysis.value },
                { label: "研发/TSS分析", value: report.rootCause.rdAnalysis.value },
                { label: "CQE客户方案", value: report.rootCause.cqeCustomerSolution.value },
                { label: "当前结论", value: report.rootCause.currentConclusion.value },
              ].map((section) => (
                <div key={section.label} className="mb-1">
                  <span className="font-semibold opacity-80">{section.label}:</span>
                  <span className={!section.value ? "text-amber-600 italic ml-1" : " ml-1"}>
                    {section.value || "待补充"}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-1">
                <span className="opacity-60">根因状态:</span>
                <span
                  className={`font-medium px-1.5 py-0.5 rounded text-[10px] ${
                    report.rootCause.rootCauseStatus.value === "已确认"
                      ? "bg-emerald-100 text-emerald-700"
                      : report.rootCause.rootCauseStatus.value === "初步判断"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {report.rootCause.rootCauseStatus.value || "待分析"}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Right: Actions */}
          <div className="p-3 overflow-hidden" ref={actionsContainer.ref}>
            <div className="flex items-center gap-1.5 mb-1 shrink-0">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-sm" />
              <span className="text-xs font-bold text-slate-700">Actions</span>
            </div>
            <div ref={actionsContainer.contentRef} className="break-words">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-300">
                    <th className="text-left font-bold opacity-70 py-0.5 pr-1">Actions</th>
                    <th className="text-left font-bold opacity-70 py-0.5 pr-1 w-16">Responsible</th>
                    <th className="text-left font-bold opacity-70 py-0.5 pr-0.5 w-12">Date</th>
                    <th className="text-left font-bold opacity-70 py-0.5 w-14">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.actions.map((action: ActionItem) => (
                    <tr key={action.id} className="border-b border-slate-100">
                      <td className="py-0.5 pr-1">{action.actionContent || "-"}</td>
                      <td className="py-0.5 pr-1">{action.responsiblePerson || action.responsibleDepartment || "-"}</td>
                      <td className="py-0.5 pr-0.5">{action.planDate || "-"}</td>
                      <td className="py-0.5">
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded font-medium">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: statusDotColors[action.status] }}
                          />
                          {action.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="h-5 bg-white border-t border-slate-200 flex items-center justify-between px-4 shrink-0">
          <span className="text-[8px] text-slate-400">Internal</span>
          <span className="text-[8px] text-slate-400">Seite: 1</span>
        </div>
      </div>
    </div>
  );
}
