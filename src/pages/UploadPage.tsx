import { useState, useCallback } from "react";
import { useFourQStore } from "@/store/useFourQStore";
import type { MaterialFile } from "@/types/fourq";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  Trash2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Cpu,
} from "lucide-react";

const fileTypeIcons: Record<string, typeof File> = {
  pdf: FileText,
  docx: FileText,
  pptx: FileText,
  xlsx: FileSpreadsheet,
  image: FileImage,
  text: FileText,
};

const fileTypeColors: Record<string, string> = {
  pdf: "bg-red-50 text-red-600 border-red-200",
  docx: "bg-blue-50 text-blue-600 border-blue-200",
  pptx: "bg-orange-50 text-orange-600 border-orange-200",
  xlsx: "bg-emerald-50 text-emerald-600 border-emerald-200",
  image: "bg-purple-50 text-purple-600 border-purple-200",
  text: "bg-slate-50 text-slate-600 border-slate-200",
};

const demoFiles = [
  { name: "售后现场服务报告_吉利春晓.pdf", type: "pdf", size: 2450000 },
  { name: "齿轮箱失效分析_智同.docx", type: "docx", size: 1280000 },
  { name: "产线排查记录_顺德.xlsx", type: "xlsx", size: 890000 },
  { name: "漏油现场照片1.jpg", type: "image", size: 3200000 },
  { name: "漏油现场照片2.jpg", type: "image", size: 2800000 },
  { name: "KSP失效数据汇总.xlsx", type: "xlsx", size: 1560000 },
];

export function UploadPage() {
  const materials = useFourQStore((state) => state.materials);
  const addMaterial = useFourQStore((state) => state.addMaterial);
  const removeMaterial = useFourQStore((state) => state.removeMaterial);
  const setCurrentStep = useFourQStore((state) => state.setCurrentStep);
  const updateMaterialStatus = useFourQStore((state) => state.updateMaterialStatus);

  const [isDragging, setIsDragging] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    toast.info("演示模式：请使用「加载示例材料」按钮添加演示文件");
  }, []);

  const simulateUpload = async () => {
    setIsSimulating(true);

    for (const file of demoFiles) {
      const id = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      addMaterial({
        id,
        fileName: file.name,
        fileType: file.type as MaterialFile["fileType"],
        size: file.size,
        sourceBlocks: [],
        parseStatus: "pending",
      });

      await new Promise((r) => setTimeout(r, 300));
      updateMaterialStatus(id, "parsing");
      await new Promise((r) => setTimeout(r, 800));
      updateMaterialStatus(id, "success");
    }

    setIsSimulating(false);
    toast.success("6个文件已加载完成！");
  };

  const handleStartAI = () => {
    if (materials.length === 0) {
      toast.warning("请先上传材料文件");
      return;
    }
    setCurrentStep("processing");
  };

  const formatSize = (bytes: number) => {
    if (bytes >= 1000000) return `${(bytes / 1000000).toFixed(1)} MB`;
    if (bytes >= 1000) return `${(bytes / 1000).toFixed(0)} KB`;
    return `${bytes} B`;
  };

  const totalSize = materials.reduce((sum: number, m: MaterialFile) => sum + m.size, 0);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">上传材料</h2>
            <p className="text-sm text-slate-500 mb-4">
              将客诉相关材料拖拽到下方区域，或点击加载演示材料。支持 PDF、Word、Excel、PPT、图片、文本。
            </p>

            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                isDragging
                  ? "border-[#FF6B00] bg-orange-50 shadow-lg shadow-orange-100"
                  : "border-slate-300 bg-white hover:border-slate-400"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-base font-medium text-slate-700 mb-2">
                拖拽文件到此处上传
              </p>
              <p className="text-sm text-slate-400 mb-4">
                支持 PDF、Word、Excel、PPT、图片、文本文件
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={simulateUpload}
                  disabled={isSimulating || materials.length > 0}
                  className="border-[#FF6B00] text-[#FF6B00] hover:bg-orange-50"
                >
                  {isSimulating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      加载中...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 mr-2" />
                      加载示例材料
                    </>
                  )}
                </Button>
                {materials.length > 0 && (
                  <Button
                    variant="ghost"
                    onClick={() => materials.forEach((m) => removeMaterial(m.id))}
                    className="text-slate-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    清空全部
                  </Button>
                )}
              </div>
            </div>
          </div>

          {materials.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-slate-800">
                  已上传文件 ({materials.length})
                </h3>
                <span className="text-xs text-slate-500">
                  总大小: {formatSize(totalSize)}
                </span>
              </div>

              <div className="space-y-2">
                {materials.map((material) => {
                  const Icon = fileTypeIcons[material.fileType] || File;
                  const colorClass = fileTypeColors[material.fileType] || fileTypeColors.text;

                  return (
                    <div
                      key={material.id}
                      className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center border ${colorClass}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {material.fileName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {material.fileType.toUpperCase()} · {formatSize(material.size)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {material.parseStatus === "pending" && (
                          <span className="text-xs text-slate-400">等待解析</span>
                        )}
                        {material.parseStatus === "parsing" && (
                          <span className="flex items-center text-xs text-blue-600">
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            解析中...
                          </span>
                        )}
                        {material.parseStatus === "success" && (
                          <span className="flex items-center text-xs text-emerald-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            已解析
                          </span>
                        )}
                        {material.parseStatus === "error" && (
                          <span className="flex items-center text-xs text-red-600">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            失败
                          </span>
                        )}

                        <button
                          onClick={() => removeMaterial(material.id)}
                          className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">文本解析</span>
              </div>
              <p className="text-xs text-slate-500">
                自动提取PDF、Word、PPT中的文本内容和表格数据
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                  <FileImage className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">图片处理</span>
              </div>
              <p className="text-xs text-slate-500">
                现场照片自动归类为证据图片，可选OCR识别
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-sm font-medium text-slate-700">AI抽取</span>
              </div>
              <p className="text-xs text-slate-500">
                AI自动识别4Q关键字段，标注数据来源和置信度
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-white border-t border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <AlertCircle className="w-4 h-4" />
            <span>所有文件仅在浏览器内存中处理，关闭页面后数据自动清除</span>
          </div>
          <Button
            onClick={handleStartAI}
            disabled={materials.length === 0}
            className="bg-[#FF6B00] hover:bg-[#E55A00] text-white px-8"
            size="lg"
          >
            <Cpu className="w-4 h-4 mr-2" />
            开始AI生成
          </Button>
        </div>
      </div>
    </div>
  );
}
