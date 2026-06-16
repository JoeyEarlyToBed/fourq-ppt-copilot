import { useEffect, useRef, useState, useCallback } from "react";
import { useFourQStore } from "@/store/useFourQStore";
import type { ProcessingStep } from "@/types/fourq";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  Terminal,
  Play,
} from "lucide-react";

const stepLogs: Record<string, string[]> = {
  "step-1": [
    "开始解析 6 个文件...",
    "[售后现场服务报告_吉利春晓.pdf] 提取文本: 3.2日客户现场反馈未使用机器人A1轴输出侧密封圈脱出...",
    "[齿轮箱失效分析_智同.docx] 提取段落: 失效件分析、密封件弹出模拟测试...",
    "[产线排查记录_顺德.xlsx] 读取Sheet1: 产线排查结果, 未见异常",
    "[KSP失效数据汇总.xlsx] 读取Sheet1: KSP失效统计表",
    "图片文件识别完成: 漏油现场照片1.jpg, 漏油现场照片2.jpg",
    "生成 sourceBlocks: 共 24 个文本块",
    "MaterialPackage 构建完成",
  ],
  "step-2": [
    "OCR识别: 2个图片文件",
    "[漏油现场照片1.jpg] 识别结果: 齿轮箱底部大量油渍",
    "[漏油现场照片2.jpg] 识别结果: 密封圈脱出特写",
    "OCR处理完成，合并到 material_package",
  ],
  "step-3": [
    "调用AI进行4Q字段抽取...",
    "模型: gpt-4o-mini",
    "输入token: ~4,200",
    "",
    "=== 抽取结果 ===",
    "Date of incident: 2026-03-05 [置信度: 0.95] 来源: 售后现场服务报告.pdf",
    "Product Name: KR 210 R2700-2 [置信度: 0.98] 来源: 售后现场服务报告.pdf",
    "Manufacturing Date: 2026-01-21 [置信度: 0.92] 来源: 产线排查记录.xlsx",
    "Customer: 春晓极氪工厂 [置信度: 0.97] 来源: 售后现场服务报告.pdf",
    "Failure Rate: 1/125台 [置信度: 0.88] 来源: AI推断(125台总量)",
    "Runtime: 0H [置信度: 0.90] 来源: 售后现场服务报告.pdf",
    "Serial number: 810170450 [置信度: 0.96] 来源: 产线排查记录.xlsx",
    "Overload: No [置信度: 0.85] 来源: 售后现场服务报告.pdf",
    "",
    "⚠️ 缺失字段: End Customer, Integrator, CQE客户方案(初步)",
    "FourQReport JSON 结构校验通过",
  ],
  "step-4": [
    "调用AI生成4Q草稿...",
    "输入token: ~2,800",
    "",
    "=== 生成内容 ===",
    "Title: 3/5 吉利春晓A1齿轮箱漏油",
    "Complaint: 150字摘要生成完成",
    "Key Data: 9个字段格式化完成",
    "Root Cause: 6个分析维度填充完成",
    "  - 售后现场排查: ✓",
    "  - PQ分析: ✓",
    "  - SQE供应商分析: ✓ (详细)",
    "  - RD分析: ⚠ (待补充)",
    "  - CQE客户方案: ✓",
    "  - 当前结论: ✓",
    "Actions: 5条action记录生成完成",
    "草稿生成完成，状态: ai_draft",
  ],
  "step-5": [
    "执行缺失项检查...",
    "",
    "=== 检查结果 ===",
    "[HIGH] Key Data - End Customer: 未识别到终端客户",
    "[HIGH] Key Data - Integrator: 未识别到集成商",
    "[HIGH] Root Cause - RD研发分析: 材料中未找到研发分析内容",
    "[MEDIUM] Actions - 责任人: Action #3 和 #5 缺少具体责任人",
    "[MEDIUM] Actions - 日期: Action #5 计划日期为 TBC",
    "[LOW] Complaint - 客户诉求: 建议补充客户具体诉求",
    "",
    "共发现 3 个 high, 2 个 medium, 1 个 low 风险项",
  ],
  "step-6": [
    "规划PPT布局...",
    "模板: KUKA 4Q 四象限模板 (16:9)",
    "布局方案:",
    "  - Title区: Quality Issue + 标题",
    "  - 左上象限: Complaint (描述+证据图片)",
    "  - 右上象限: Key Data (9字段表单)",
    "  - 左下象限: Root Cause (6维度分析)",
    "  - 右下象限: Actions (5行表格)",
    "内容适配检查: 所有内容可在一页内显示",
    "布局规划完成",
    "",
    "✅ 全部处理完成！请进入编辑工作台确认内容。",
  ],
};

// Simulate delay between each log line
const LOG_INTERVAL_MS = 180;
// Delay between steps
const STEP_DELAY_MS = 400;

export function ProcessingPage() {
  const processingSteps = useFourQStore((state) => state.processingSteps);
  const updateProcessingStep = useFourQStore((state) => state.updateProcessingStep);
  const addProcessingLog = useFourQStore((state) => state.addProcessingLog);
  const setCurrentStep = useFourQStore((state) => state.setCurrentStep);
  const checkCompleteness = useFourQStore((state) => state.checkCompleteness);
  const resetProcessingSteps = useFourQStore((state) => state.resetProcessingSteps);

  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [allComplete, setAllComplete] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const isRunningRef = useRef(false);

  // Auto-start on mount
  useEffect(() => {
    if (!hasStarted) {
      resetProcessingSteps();
      setHasStarted(true);
      setActiveStepIndex(0);
    }
  }, [hasStarted, resetProcessingSteps]);

  // Execute a single step
  const executeStep = useCallback(
    async (step: ProcessingStep, stepIndex: number): Promise<void> => {
      return new Promise((resolve) => {
        setActiveStepIndex(stepIndex);
        const logs = stepLogs[step.id] || [];
        let logIndex = 0;

        // Set step to running
        updateProcessingStep(step.id, { status: "running", progress: 0 });

        const interval = setInterval(() => {
          if (logIndex < logs.length) {
            addProcessingLog(step.id, logs[logIndex]);
            logIndex++;

            const progress = Math.round((logIndex / logs.length) * 100);
            updateProcessingStep(step.id, { progress });

            // Auto scroll logs
            if (logsEndRef.current) {
              logsEndRef.current.scrollTop = logsEndRef.current.scrollHeight;
            }
          } else {
            clearInterval(interval);

            const hasWarning = logs.some(
              (l: string) => l.includes("⚠️") || l.includes("[HIGH]")
            );
            updateProcessingStep(step.id, {
              status: hasWarning ? "warning" : "success",
              progress: 100,
            });

            setTimeout(resolve, STEP_DELAY_MS);
          }
        }, LOG_INTERVAL_MS);
      });
    },
    [updateProcessingStep, addProcessingLog]
  );

  // Run all steps sequentially
  useEffect(() => {
    if (!hasStarted || activeStepIndex < 0 || isRunningRef.current) return;

    const runAllSteps = async () => {
      isRunningRef.current = true;

      for (let i = 0; i < processingSteps.length; i++) {
        setActiveStepIndex(i);
        await executeStep(processingSteps[i], i);
      }

      setActiveStepIndex(-1);
      setAllComplete(true);
      checkCompleteness();
      isRunningRef.current = false;
    };

    runAllSteps();
  }, [hasStarted]);

  const getStepIcon = (status: string, isActive: boolean) => {
    if (isActive) {
      return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
    }
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStepBorderColor = (status: string, isActive: boolean) => {
    if (isActive) return "border-blue-400 bg-blue-50 shadow-md";
    switch (status) {
      case "success":
        return "border-emerald-400 bg-emerald-50";
      case "warning":
        return "border-amber-400 bg-amber-50";
      case "error":
        return "border-red-400 bg-red-50";
      default:
        return "border-slate-200 bg-white";
    }
  };

  const handleRetry = () => {
    isRunningRef.current = false;
    setAllComplete(false);
    setActiveStepIndex(-1);
    resetProcessingSteps();
    setTimeout(() => {
      setActiveStepIndex(0);
    }, 100);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-hidden flex gap-6 p-6">
        {/* Left: Processing Steps */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-2xl">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-semibold text-slate-800">AI处理中</h2>
              {allComplete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="text-xs text-slate-500"
                >
                  <Play className="w-3 h-3 mr-1" />
                  重新演示
                </Button>
              )}
            </div>
            <p className="text-sm text-slate-500 mb-6">
              正在分析材料、抽取4Q字段、生成草稿。所有处理在浏览器中完成。
            </p>

            <div className="space-y-3">
              {processingSteps.map((step: ProcessingStep, index: number) => {
                const isActive = index === activeStepIndex;
                return (
                  <div
                    key={step.id}
                    className={`border-2 rounded-xl p-4 transition-all duration-300 ${getStepBorderColor(
                      step.status,
                      isActive
                    )}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {getStepIcon(step.status, isActive)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-800">
                              {index + 1}. {step.name}
                            </span>
                            {isActive && (
                              <span className="text-xs text-blue-600 font-medium animate-pulse">
                                处理中...
                              </span>
                            )}
                            {step.status === "success" && !isActive && (
                              <span className="text-xs text-emerald-600 font-medium">
                                完成
                              </span>
                            )}
                            {step.status === "warning" && !isActive && (
                              <span className="text-xs text-amber-600 font-medium">
                                有警告
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400">
                            {step.progress}%
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mb-2">
                          {step.description}
                        </p>

                        {/* Progress Bar */}
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              step.status === "success"
                                ? "bg-emerald-500"
                                : step.status === "warning"
                                ? "bg-amber-500"
                                : isActive
                                ? "bg-blue-500"
                                : "bg-slate-300"
                            }`}
                            style={{ width: `${step.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Completion Card */}
            {allComplete && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">
                      AI处理完成！
                    </p>
                    <p className="text-xs text-emerald-600">
                      已生成4Q草稿，共发现 6 项需要注意的内容，请进入编辑工作台确认
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Processing Logs */}
        <div className="w-96 flex flex-col bg-slate-900 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-800 border-b border-slate-700">
            <Terminal className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-200">AI处理日志</span>
          </div>
          <div
            ref={logsEndRef}
            className="flex-1 overflow-auto p-4 font-mono text-xs"
          >
            {processingSteps.flatMap((s) => s.logs).length === 0 && (
              <p className="text-slate-500">等待开始处理...</p>
            )}
            {processingSteps.map((step: ProcessingStep) =>
              step.logs.map((log: string, i: number) => (
                <div key={`${step.id}-${i}`} className="mb-1">
                  {log.startsWith("===") ? (
                    <span className="text-amber-400 font-semibold">{log}</span>
                  ) : log.startsWith("⚠️") || log.startsWith("[HIGH]") ? (
                    <span className="text-red-400">{log}</span>
                  ) : log.startsWith("[MEDIUM]") ? (
                    <span className="text-amber-400">{log}</span>
                  ) : log.startsWith("✅") || log.startsWith("✓") ? (
                    <span className="text-emerald-400">{log}</span>
                  ) : log.startsWith("  -") || log.startsWith("    ") ? (
                    <span className="text-slate-500">{log}</span>
                  ) : (
                    <span className="text-slate-300">{log}</span>
                  )}
                </div>
              ))
            )}
            {activeStepIndex >= 0 && (
              <div className="text-blue-400 animate-pulse">▋</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep("upload")}
            className="text-slate-600"
          >
            上一步
          </Button>
          <Button
            onClick={() => setCurrentStep("editor")}
            disabled={!allComplete}
            className="bg-[#FF6B00] hover:bg-[#E55A00] text-white px-8 disabled:opacity-50"
            size="lg"
          >
            进入编辑工作台
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
