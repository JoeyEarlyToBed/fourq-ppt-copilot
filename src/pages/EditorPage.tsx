import { useEffect } from "react";
import { useFourQStore } from "@/store/useFourQStore";
import { FourQEditor } from "@/components/FourQEditor";
import { CompletenessPanel } from "@/components/CompletenessPanel";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, AlertTriangle, CheckCircle2 } from "lucide-react";

export function EditorPage() {
  const setCurrentStep = useFourQStore((state) => state.setCurrentStep);
  const completenessItems = useFourQStore((state) => state.completenessItems);
  const checkCompleteness = useFourQStore((state) => state.checkCompleteness);

  useEffect(() => {
    checkCompleteness();
  }, [checkCompleteness]);

  const unresolvedCount = completenessItems.filter((i) => !i.resolved).length;
  const blockingCount = completenessItems.filter(
    (i) => !i.resolved && i.severity === "blocking"
  ).length;

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-auto">
          <FourQEditor />
        </div>
        <div className="w-80 border-l border-slate-200 bg-white overflow-hidden flex flex-col">
          <CompletenessPanel />
        </div>
      </div>

      <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setCurrentStep("processing")}
              className="text-slate-600"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              上一步
            </Button>

            <div className="flex items-center gap-3">
              {blockingCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {blockingCount}个阻塞项待处理
                </span>
              ) : unresolvedCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {unresolvedCount}个项待确认
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  所有字段已确认
                </span>
              )}
            </div>
          </div>

          <Button
            onClick={() => setCurrentStep("export")}
            className="bg-[#FF6B00] hover:bg-[#E55A00] text-white px-8"
          >
            预览并导出
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
