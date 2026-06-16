import { useFourQStore } from "@/store/useFourQStore";
import { UploadPage } from "@/pages/UploadPage";
import { ProcessingPage } from "@/pages/ProcessingPage";
import { EditorPage } from "@/pages/EditorPage";
import { ExportPage } from "@/pages/ExportPage";
import { StepIndicator } from "@/components/StepIndicator";
import { Toaster } from "@/components/ui/sonner";

function App() {
  const currentStep = useFourQStore((state) => state.currentStep);

  const renderPage = () => {
    switch (currentStep) {
      case "upload":
        return <UploadPage />;
      case "processing":
        return <ProcessingPage />;
      case "editor":
        return <EditorPage />;
      case "export":
        return <ExportPage />;
      default:
        return <UploadPage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FF6B00] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">4Q</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-slate-800">4Q PPT Copilot</h1>
            <p className="text-xs text-slate-500">AI辅助4Q报告制作工作台</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse" />
            无后端模式
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            浏览器内存处理
          </span>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 shrink-0">
        <StepIndicator />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {renderPage()}
      </main>

      <Toaster />
    </div>
  );
}

export default App;
