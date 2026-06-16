# 4Q PPT Copilot

AI辅助4Q报告制作工作台 - 浏览器端PPT/Excel生成工具

> 帮助CQE客户质量工程师将客诉材料快速转换为标准四象限4Q PPT报告

---

## 在线演示

[https://6ggzyy22zq2pi.ok.kimi.link](https://6ggzyy22zq2pi.ok.kimi.link)

## 核心功能

- **材料上传** - 拖拽上传PDF/Word/Excel/PPT/图片/文本
- **AI处理** - 自动解析材料、抽取4Q字段、生成草稿（演示模式）
- **4Q编辑工作台** - 四象限布局在线编辑（Complaint / Key Data / Root Cause / Actions）
- **缺失项检查** - 实时检查必填字段完整性
- **PPT导出** - 使用PptxGenJS导出标准KUKA 4Q格式PPTX
- **Excel导入/导出** - 单行数据导出、固定格式Excel导入自动填充

## 技术栈

| 层级 | 技术 |
|------|------|
| 构建 | Vite |
| 框架 | React + TypeScript |
| UI | shadcn/ui + Tailwind CSS |
| 状态管理 | Zustand（内存态，无持久化） |
| PPT导出 | PptxGenJS |
| Excel处理 | exceljs（导出含图片嵌入） / SheetJS（导入解析） |
| 测试 | Vitest |

## 安全约束

- 无后端存储，所有数据在浏览器内存中处理
- 不使用localStorage/IndexedDB保存客户材料
- 页面关闭后数据自动清除
- AI生成内容均为草稿，需人工确认

## 快速开始

```bash
git clone https://github.com/JoeyEarlyToBed/fourq-ppt-copilot.git
cd fourq-ppt-copilot
npm install
npm run build
```

## 目录结构

```
src/
├── components/         # UI组件（PptxPreview, FourQEditor等）
├── pages/              # 四个主要页面（Upload/Processing/Editor/Export）
├── services/           # 导出服务（pptxExport, excelExport, excelImport）
├── store/              # Zustand状态管理
├── types/              # TypeScript类型定义
└── __tests__/          # 测试用例
```

## 贡献

请阅读 [STYLE_GUIDE.md](./STYLE_GUIDE.md) 了解代码风格规范。

## License

MIT
