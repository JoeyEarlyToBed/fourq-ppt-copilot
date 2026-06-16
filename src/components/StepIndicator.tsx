import { useFourQStore } from "@/store/useFourQStore";
import type { AppStep } from "@/types/fourq";
import { Upload, Cpu, FileEdit, Download, CheckCircle2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const steps: { id: AppStep; label: string; icon: LucideIcon }[] = [
  { id: "upload", label: "材料上传", icon: Upload },
  { id: "processing", label: "AI处理", icon: Cpu },
  { id: "editor", label: "4Q编辑", icon: FileEdit },
  { id: "export", label: "预览导出", icon: Download },
];

export function StepIndicator() {
  const currentStep = useFourQStore((state) => state.currentStep);
  const setCurrentStep = useFourQStore((state) => state.setCurrentStep);

  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center justify-center">
      <div className="flex items-center gap-0">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          const isClickable = index <= currentIndex;

          return (
            <div key={step.id} className="flex items-center">
              <button
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? "bg-[#FF6B00] text-white shadow-md shadow-orange-200"
                    : isCompleted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-400 border border-slate-200"
                } ${isClickable ? "cursor-pointer hover:opacity-80" : "cursor-default"}`}
                disabled={!isClickable}
                onClick={() => {
                  if (isClickable) {
                    setCurrentStep(step.id);
                  }
                }}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">{step.label}</span>
              </button>

              {index < steps.length - 1 && (
                <div className="w-8 h-px mx-1">
                  <div
                    className={`h-full transition-all duration-500 ${
                      index < currentIndex ? "bg-emerald-400" : "bg-slate-200"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
