# 4Q PPT Copilot - 代码风格规范

## 命名规范

- **组件**: PascalCase, 如 `PptxPreview.tsx`, `FourQEditor.tsx`
- **函数/Hook**: camelCase, 如 `useAutoFontSize`, `exportFourQPptx`
- **类型/接口**: PascalCase, 如 `FourQReport`, `ActionItem`
- **常量**: UPPER_SNAKE_CASE, 如 `KUKA_ORANGE`, `STATUS_COLORS`
- **文件**: 组件用PascalCase, 工具函数用camelCase

## 颜色系统（KUKA品牌）

```
主色:        #FF6B00 (KUKA橙)
深橙:        #E55A00 (hover状态)
成功绿:      #10B981 (Done)
进行蓝:      #3B82F6 (Ongoing)
延迟红:      #EF4444 (Delay)
警告黄:      #F59E0B (TBC/待确认)
背景灰:      #F8FAFC
卡片白:      #FFFFFF
边框灰:      #E2E8F0
```

## 四象限标识色

```
Complaint:   #CC0000 (红)
Key Data:    #0066CC (蓝)
Root Cause:  #6633CC (紫)
Actions:     #009933 (绿)
```

## 字体自适应规范

- 网页预览: `useAutoFontSize` Hook, 二分查找 6~16px
- PPT导出: `fitFontSize` 函数, 二分查找 6~11pt (pt ≈ px)
- 中文: 微软雅黑, 英文: Arial

## 状态类型

```typescript
type ActionStatus = "Done" | "Ongoing" | "Delay" | "TBC" | "待确认";
type OverloadStatus = "Yes" | "No" | "待确认";
type RootCauseStatus = "已确认" | "初步判断" | "验证中" | "待分析" | "待确认";
type FieldStatus = "confirmed" | "ai_draft" | "missing" | "conflict" | "manual";
```

## 核心原则

1. 不编造数据（SN、Runtime、责任人等缺失时必须显示"待确认"）
2. 所有AI生成内容标记为 `ai_draft` 状态
3. 页面关闭后数据自动清除（无localStorage）
4. PPT 16:9比例, 四象限固定高度无滚动条
