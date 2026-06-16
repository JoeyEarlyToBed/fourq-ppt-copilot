import { useState } from "react";
import { useFourQStore } from "@/store/useFourQStore";
import { PptxPreview } from "@/components/PptxPreview";
import { exportFourQPptx } from "@/services/pptxExport";
import { exportFourQExcel } from "@/services/excelExport";
import { importFourQExcel } from "@/services/excelImport";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ChevronLeft,
  Download,
  FileText,
  RotateCcw,
  CheckCircle2,
  Monitor,
  FileImage,
  Upload,
  Table2,
} from "lucide-react";

export function ExportPage() {
  const report = useFourQStore((state) => state.report);
  const updateReport = useFourQStore((state) => state.updateReport);
  const setCurrentStep = useFourQStore((state) => state.setCurrentStep);

  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // === PPT Export ===
  const handleExportPPTX = async () => {
    setIsExportingPptx(true);
    toast.info("正在生成PPT文件...");

    try {
      await exportFourQPptx(report);
      toast.success("PPT导出成功！");
    } catch (err) {
      toast.error("PPT导出失败: " + (err as Error).message);
    } finally {
      setIsExportingPptx(false);
    }
  };

  // === Excel Export (One Row) ===
  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    toast.info("正在生成Excel文件...");

    try {
      await exportFourQExcel(report);
      toast.success("Excel导出成功！");
    } catch (err) {
      toast.error("Excel导出失败: " + (err as Error).message);
    } finally {
      setIsExportingExcel(false);
    }
  };

  // === Excel Import (Fixed Format) ===
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    toast.info("正在导入Excel数据...");

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        if (!data) throw new Error("文件读取失败");

        const imported = importFourQExcel(data as ArrayBuffer);
        updateReport(imported);
        toast.success("Excel导入成功！已自动填充4Q报告");
      } catch (err) {
        toast.error("导入失败: " + (err as Error).message);
      } finally {
        setIsImporting(false);
        e.target.value = ""; // reset input
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">PPT预览与导出</h2>
              <p className="text-sm text-slate-500">预览生成的4Q PPT，确认无误后导出。支持Excel导入导出。</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Excel Import Button */}
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImportExcel}
                  className="hidden"
                />
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {isImporting ? "导入中..." : "导入Excel"}
                </div>
              </label>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                <Monitor className="w-3.5 h-3.5" />
                16:9 宽屏
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                <FileImage className="w-3.5 h-3.5" />
                四象限布局
              </span>
            </div>
          </div>

          {/* PPT Preview - Font Auto-Resize, NO scrollbars */}
          <div className="flex justify-center mb-8 overflow-x-auto">
            <PptxPreview />
          </div>

          {/* Export Options */}
          <div className="grid grid-cols-3 gap-4">
            {/* PPTX Export */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center border border-orange-200">
                  <FileText className="w-5 h-5 text-[#FF6B00]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">导出 PPTX</h3>
                  <p className="text-xs text-slate-500">导出为 PowerPoint 格式，可直接编辑</p>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>四象限标准布局</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Actions状态颜色标记</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>16:9 宽屏格式</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>字体自适应内容长度</span>
                </div>
              </div>
              <Button
                onClick={handleExportPPTX}
                disabled={isExportingPptx}
                className="w-full bg-[#FF6B00] hover:bg-[#E55A00] text-white"
              >
                {isExportingPptx ? (
                  <>
                    <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    下载 PPTX
                  </>
                )}
              </Button>
            </div>

            {/* Excel Export (One Row) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center border border-emerald-200">
                  <Table2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">导出 Excel (单行)</h3>
                  <p className="text-xs text-slate-500">导出为1行数据的Excel表格</p>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>一行 = 一个4Q报告</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>包含全部字段</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>可反向导入填充</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>固定列名格式</span>
                </div>
              </div>
              <Button
                onClick={handleExportExcel}
                disabled={isExportingExcel}
                variant="outline"
                className="w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              >
                {isExportingExcel ? (
                  <>
                    <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    下载 Excel
                  </>
                )}
              </Button>
            </div>

            {/* Excel Import Info */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center border border-green-200">
                  <Upload className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">导入 Excel</h3>
                  <p className="text-xs text-slate-500">导入固定格式Excel自动填充</p>
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>无需AI解析加工</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>直接映射到4Q字段</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>支持.xlsx格式</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>先导出获取模板</span>
                </div>
              </div>
              <label className="cursor-pointer block">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImportExcel}
                  className="hidden"
                />
                <div className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-green-200 text-green-700 bg-green-50 hover:bg-green-100 transition-colors text-sm font-medium">
                  <Upload className="w-4 h-4" />
                  {isImporting ? "导入中..." : "选择Excel文件"}
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep("editor")}
            className="text-slate-600"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            返回编辑
          </Button>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>页面关闭后所有数据将自动清除</span>
          </div>
        </div>
      </div>
    </div>
  );
}
