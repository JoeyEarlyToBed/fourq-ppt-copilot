import { useFourQStore } from "@/store/useFourQStore";
import type { CompletenessItem } from "@/types/fourq";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";

interface SeverityConfig {
  icon: LucideIcon;
  color: string;
  bg: string;
  label: string;
}

const severityConfig: Record<string, SeverityConfig> = {
  blocking: { icon: AlertCircle, color: "text-red-600", bg: "bg-red-50 border-red-200", label: "阻塞" },
  high: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50 border-amber-200", label: "高" },
  medium: { icon: Info, color: "text-blue-600", bg: "bg-blue-50 border-blue-200", label: "中" },
  low: { icon: Info, color: "text-slate-500", bg: "bg-slate-50 border-slate-200", label: "低" },
};

export function CompletenessPanel() {
  const completenessItems = useFourQStore((state) => state.completenessItems);
  const checkCompleteness = useFourQStore((state) => state.checkCompleteness);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    blocking: true, high: true, medium: false, low: false,
  });

  const toggleSection = (severity: string) => {
    setExpandedSections((prev) => ({ ...prev, [severity]: !prev[severity] }));
  };

  const unresolvedItems = completenessItems.filter((item: CompletenessItem) => !item.resolved);
  const resolvedCount = completenessItems.filter((item: CompletenessItem) => item.resolved).length;

  const groupedBySeverity = ["blocking", "high", "medium", "low"].map((sev) => ({
    severity: sev,
    items: unresolvedItems.filter((item: CompletenessItem) => item.severity === sev),
  }));

  return (
    <>
      <div className="px-4 py-3 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">缺失项检查</h3>
          {unresolvedItems.length > 0 ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
              {unresolvedItems.length}项待处理
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              全部完成
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-1">检查必填字段完整性和风险项</p>
      </div>

      <div className="px-4 py-2 border-b border-slate-100">
        <button
          onClick={checkCompleteness}
          className="w-full py-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors border border-slate-200"
        >
          重新检查
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        {unresolvedItems.length === 0 ? (
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <p className="text-sm font-medium text-emerald-700 mb-1">所有字段已确认</p>
            <p className="text-xs text-slate-500">没有发现缺失或待确认的字段</p>
            {resolvedCount > 0 && (
              <p className="text-xs text-slate-400 mt-2">共检查 {resolvedCount} 个字段，全部通过</p>
            )}
          </div>
        ) : (
          <div className="py-2">
            {groupedBySeverity.map(({ severity, items }) => {
              if (items.length === 0) return null;
              const config = severityConfig[severity];
              const Icon = config.icon;
              const isExpanded = expandedSections[severity];

              return (
                <div key={severity} className="mb-1">
                  <button
                    onClick={() => toggleSection(severity)}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-50 transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <Icon className={`w-4 h-4 ${config.color}`} />
                    <span className="text-xs font-medium text-slate-700">{config.label}优先级</span>
                    <span className={`ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-full ${config.bg}`}>
                      {items.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-2 space-y-1">
                      {items.map((item: CompletenessItem) => (
                        <div key={item.id} className={`p-2.5 rounded-lg border ${config.bg} transition-all`}>
                          <div className="flex items-start gap-2">
                            <div className="mt-0.5">
                              <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 mb-0.5">
                                <span className="text-[10px] font-medium text-slate-500">{item.section}</span>
                                <span className="text-slate-300">·</span>
                                <span className="text-[10px] font-medium text-slate-700 truncate">{item.field}</span>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="px-4 pt-3 pb-2 border-t border-slate-100 mt-2">
              <p className="text-[10px] text-slate-400 mb-2">检查规则说明：</p>
              <div className="space-y-1">
                {[
                  { color: "bg-red-400", text: "阻塞: 必须填写才能导出" },
                  { color: "bg-amber-400", text: "高: 重要字段，建议确认" },
                  { color: "bg-blue-400", text: "中: 一般字段，尽量补充" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                    <span className="text-[10px] text-slate-500">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
