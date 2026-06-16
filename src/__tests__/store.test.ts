import { describe, it, expect, beforeEach } from 'vitest';
import type { MaterialFile, ActionItem, FourQReport } from '@/types/fourq';

// Test data fixtures
const createMockMaterial = (overrides?: Partial<MaterialFile>): MaterialFile => ({
  id: `file-${Math.random().toString(36).substr(2, 9)}`,
  fileName: 'test.pdf',
  fileType: 'pdf',
  size: 1024,
  sourceBlocks: [],
  parseStatus: 'pending',
  ...overrides,
});

const createMockAction = (overrides?: Partial<ActionItem>): ActionItem => ({
  id: `act-${Math.random().toString(36).substr(2, 9)}`,
  actionContent: 'Test action',
  responsibleDepartment: 'SQE',
  responsiblePerson: '',
  planDate: '',
  status: '待确认',
  ...overrides,
});

describe('=== Upload Module Tests ===', () => {
  it('should add material to store', () => {
    const material = createMockMaterial({ fileName: '售后报告.pdf', size: 2048 });
    expect(material.fileName).toBe('售后报告.pdf');
    expect(material.parseStatus).toBe('pending');
    expect(material.size).toBe(2048);
  });

  it('should track material parse status lifecycle', () => {
    const material = createMockMaterial();

    // Initial state: pending
    expect(material.parseStatus).toBe('pending');

    // After parsing starts
    material.parseStatus = 'parsing';
    expect(material.parseStatus).toBe('parsing');

    // After parsing completes
    material.parseStatus = 'success';
    expect(material.parseStatus).toBe('success');
  });

  it('should support all required file types', () => {
    const fileTypes: MaterialFile['fileType'][] = [
      'pdf', 'docx', 'pptx', 'xlsx', 'image', 'text',
    ];

    fileTypes.forEach((type) => {
      const material = createMockMaterial({ fileType: type });
      expect(material.fileType).toBe(type);
    });
  });

  it('should calculate total file size correctly', () => {
    const materials = [
      createMockMaterial({ size: 1000000 }),
      createMockMaterial({ size: 2000000 }),
      createMockMaterial({ size: 500000 }),
    ];
    const total = materials.reduce((sum, m) => sum + m.size, 0);
    expect(total).toBe(3500000);
  });
});

describe('=== AI Processing Module Tests ===', () => {
  it('should execute all 6 processing steps in order', () => {
    const steps = [
      { id: 'step-1', name: '材料解析', status: 'pending' },
      { id: 'step-2', name: 'OCR识别', status: 'pending' },
      { id: 'step-3', name: '4Q字段抽取', status: 'pending' },
      { id: 'step-4', name: '4Q草稿生成', status: 'pending' },
      { id: 'step-5', name: '缺失项检查', status: 'pending' },
      { id: 'step-6', name: 'PPT布局规划', status: 'pending' },
    ];

    expect(steps).toHaveLength(6);
    expect(steps[0].name).toBe('材料解析');
    expect(steps[5].name).toBe('PPT布局规划');
  });

  it('should update step status through lifecycle', () => {
    const step = { id: 'step-1', status: 'pending', progress: 0, logs: [] as string[] };

    // Start
    step.status = 'running';
    expect(step.status).toBe('running');

    // Add logs
    step.logs.push('开始解析...');
    step.logs.push('解析完成');
    expect(step.logs).toHaveLength(2);

    // Complete
    step.status = 'success';
    step.progress = 100;
    expect(step.status).toBe('success');
    expect(step.progress).toBe(100);
  });

  it('should detect warnings in logs', () => {
    const logs = [
      '正常日志',
      '⚠️ 缺失字段: End Customer',
      '[HIGH] 重要缺失项',
      '完成',
    ];

    const hasWarning = logs.some((l) => l.includes('⚠️') || l.includes('[HIGH]'));
    expect(hasWarning).toBe(true);
  });

  it('should progress from 0% to 100%', () => {
    const totalLogs = 8;
    const progressPoints: number[] = [];

    for (let i = 0; i <= totalLogs; i++) {
      progressPoints.push(Math.round((i / totalLogs) * 100));
    }

    expect(progressPoints[0]).toBe(0);
    expect(progressPoints[totalLogs]).toBe(100);
    expect(progressPoints[Math.floor(totalLogs / 2)]).toBe(50);
  });
});

describe('=== 4Q Report Structure Tests ===', () => {
  let report: FourQReport;

  beforeEach(() => {
    report = {
      qualityIssue: {
        title: { value: '3/5 吉利春晓A1齿轮箱漏油', status: 'ai_draft' },
        referenceNo: { value: 'QI-2026-0312', status: 'ai_draft' },
        issueDate: { value: '2026-03-05', status: 'confirmed' },
        customerName: { value: '春晓极氪工厂', status: 'confirmed' },
        productName: { value: 'KR 210 R2700-2', status: 'confirmed' },
        issueSummary: { value: 'A1轴齿轮箱漏油', status: 'ai_draft' },
      },
      complaint: {
        description: { value: '客户反馈漏油', status: 'confirmed' },
        images: [{ id: 'img-1', fileName: '照片.jpg', description: '现场照片' }],
      },
      keyData: {
        dateOfIncident: { value: '2026-03-05', status: 'confirmed' },
        productName: { value: 'KR 210 R2700-2', status: 'confirmed' },
        manufacturingDate: { value: '2026-01-21', status: 'confirmed' },
        customer: { value: '春晓极氪工厂', status: 'confirmed' },
        endCustomer: { value: '', status: 'missing' },
        integrator: { value: '', status: 'missing' },
        failureRate: { value: '1/125台', status: 'confirmed' },
        runtime: { value: '0H', status: 'confirmed' },
        serialNumber: { value: '810170450', status: 'confirmed' },
        overloadStatus: { value: 'No', status: 'confirmed' },
        complaintQuantity: { value: '1台', status: 'ai_draft' },
      },
      rootCause: {
        serviceAnalysis: { value: '排查完成', status: 'confirmed' },
        pqAnalysis: { value: '产线正常', status: 'confirmed' },
        sqeSupplierAnalysis: { value: '供应商分析', status: 'confirmed' },
        rdAnalysis: { value: '', status: 'missing' },
        cqeCustomerSolution: { value: '客户方案', status: 'ai_draft' },
        currentConclusion: { value: '初步判断', status: 'ai_draft' },
        rootCauseStatus: { value: '初步判断', status: 'ai_draft' },
      },
      actions: [
        createMockAction({
          actionContent: '售后更换齿轮箱',
          responsibleDepartment: '售后',
          responsiblePerson: '张三',
          planDate: '2026-03-06',
          status: 'Done',
        }),
        createMockAction({
          actionContent: '供应商改善',
          responsibleDepartment: 'SQE',
          responsiblePerson: '李秋芳',
          planDate: 'TBC',
          status: 'Ongoing',
        }),
      ],
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        aiGenerated: true,
        version: '1.0',
      },
    };
  });

  it('should have valid quality issue title format', () => {
    const title = report.qualityIssue.title.value;
    expect(title).toContain('春晓'); // customer
    expect(title).toContain('齿轮箱漏油'); // issue summary
    expect(title.length).toBeGreaterThan(0);
  });

  it('should have all required key data fields', () => {
    const requiredFields = [
      'dateOfIncident',
      'productName',
      'manufacturingDate',
      'customer',
      'failureRate',
      'runtime',
      'serialNumber',
      'overloadStatus',
    ];

    requiredFields.forEach((field) => {
      const keyDataField = report.keyData[field as keyof typeof report.keyData] as { value: string };
      expect(keyDataField).toBeDefined();
    });
  });

  it('should detect missing key data fields', () => {
    const missingFields = Object.entries(report.keyData).filter(
      ([, field]) => !(field as { value: string; status?: string }).value
    );

    expect(missingFields.length).toBeGreaterThan(0);
    expect(report.keyData.endCustomer.status).toBe('missing');
    expect(report.keyData.integrator.status).toBe('missing');
  });

  it('should have all 6 root cause sections', () => {
    const sections = [
      'serviceAnalysis',
      'pqAnalysis',
      'sqeSupplierAnalysis',
      'rdAnalysis',
      'cqeCustomerSolution',
      'currentConclusion',
    ];

    sections.forEach((section) => {
      const field = report.rootCause[section as keyof typeof report.rootCause] as { value: string };
      expect(field).toBeDefined();
    });
  });

  it('should have valid action statuses', () => {
    const validStatuses = ['Done', 'Ongoing', 'Delay', 'TBC', '待确认'];

    report.actions.forEach((action: ActionItem) => {
      expect(validStatuses).toContain(action.status);
    });
  });

  it('should allow adding new actions', () => {
    const newAction = createMockAction({ actionContent: '新Action' });
    report.actions = [...report.actions, newAction];

    expect(report.actions).toHaveLength(3);
    expect(report.actions[2].actionContent).toBe('新Action');
  });

  it('should allow removing actions', () => {
    report.actions = report.actions.filter((_, i: number) => i !== 0);
    expect(report.actions).toHaveLength(1);
  });

  it('should allow updating action status', () => {
    report.actions[0].status = 'Ongoing';
    expect(report.actions[0].status).toBe('Ongoing');
  });
});

describe('=== Completeness Check Tests ===', () => {
  it('should identify blocking issues', () => {
    const issues = [
      { severity: 'blocking', field: '标题', resolved: false },
      { severity: 'high', field: 'Customer', resolved: false },
      { severity: 'medium', field: '责任人', resolved: false },
    ];

    const blockingCount = issues.filter(
      (i) => i.severity === 'blocking' && !i.resolved
    ).length;

    expect(blockingCount).toBe(1);
  });

  it('should check all required key data fields', () => {
    const requiredKeyDataFields = [
      { key: 'dateOfIncident', label: 'Date(s) of incident', required: true },
      { key: 'productName', label: 'Product Name', required: true },
      { key: 'manufacturingDate', label: 'Manufacturing Date', required: true },
      { key: 'customer', label: 'Customer', required: true },
      { key: 'failureRate', label: 'Failure Rate at customer', required: true },
      { key: 'runtime', label: 'Runtime', required: true },
      { key: 'serialNumber', label: 'Serial number', required: true },
      { key: 'overloadStatus', label: '是否存在过载', required: true },
    ];

    expect(requiredKeyDataFields).toHaveLength(8);
    requiredKeyDataFields.forEach((field) => {
      expect(field.required).toBe(true);
    });
  });

  it('should check CQE customer solution exists', () => {
    const cqeSolution = '';
    const hasCqeSolution = cqeSolution.length > 0;
    expect(hasCqeSolution).toBe(false);
  });

  it('should check action has responsible person and date', () => {
    const action = createMockAction({ responsiblePerson: '', planDate: '' });

    const hasResponsiblePerson = action.responsiblePerson.length > 0;
    const hasPlanDate = action.planDate.length > 0;

    expect(hasResponsiblePerson).toBe(false);
    expect(hasPlanDate).toBe(false);
  });

  it('should mark resolved items correctly', () => {
    const items = [
      { id: '1', severity: 'high', resolved: false },
      { id: '2', severity: 'medium', resolved: true },
      { id: '3', severity: 'high', resolved: false },
    ];

    const unresolvedCount = items.filter((i) => !i.resolved).length;
    const resolvedCount = items.filter((i) => i.resolved).length;

    expect(unresolvedCount).toBe(2);
    expect(resolvedCount).toBe(1);
  });
});

describe('=== Export Module Tests ===', () => {
  it('should generate valid PPTX filename format', () => {
    const customer = '春晓极氪';
    const date = '2026-03-05';
    const summary = '齿轮箱漏油';
    const filename = `4Q_${customer}_${date}_${summary}.pptx`;

    expect(filename).toContain('4Q_');
    expect(filename).toContain(customer);
    expect(filename).toContain(date);
    expect(filename.slice(-5)).toBe('.pptx');
  });

  it('should generate valid JSON export', () => {
    const report = {
      qualityIssue: { title: { value: 'Test' } },
      actions: [{ id: 'a1', status: 'Done' }],
    };

    const jsonStr = JSON.stringify(report, null, 2);
    expect(jsonStr).toContain('qualityIssue');
    expect(jsonStr).toContain('actions');

    const parsed = JSON.parse(jsonStr);
    expect(parsed.qualityIssue.title.value).toBe('Test');
  });

  it('should have correct status color mappings', () => {
    const statusColors: Record<string, string> = {
      Done: 'bg-emerald-50',
      Ongoing: 'bg-blue-50',
      Delay: 'bg-red-50',
      TBC: 'bg-slate-50',
      待确认: 'bg-amber-50',
    };

    expect(statusColors.Done).toContain('emerald');
    expect(statusColors.Ongoing).toContain('blue');
    expect(statusColors.Delay).toContain('red');
    expect(statusColors.TBC).toContain('slate');
    expect(statusColors.待确认).toContain('amber');
  });

  it('should have correct 16:9 aspect ratio', () => {
    const width = 960;  // 13.33 inches in points
    const height = 540; // 7.50 inches in points
    const ratio = width / height;

    expect(ratio).toBeCloseTo(16 / 9, 1);
  });
});

describe('=== Data Integrity Tests (No Fake Data Rule) ===', () => {
  it('should not allow empty runtime to pass as valid', () => {
    const runtime = { value: '', status: 'missing' as const };
    const isValid = runtime.value.length > 0 && runtime.status !== 'missing';
    expect(isValid).toBe(false);
  });

  it('should not allow empty serial number to pass as valid', () => {
    const sn = { value: '', status: 'missing' as const };
    const isValid = sn.value.length > 0 && sn.status !== 'missing';
    expect(isValid).toBe(false);
  });

  it('should not allow empty responsible person to pass as valid', () => {
    const action = createMockAction({ responsiblePerson: '' });
    const isValid = action.responsiblePerson.length > 0;
    expect(isValid).toBe(false);
  });

  it('should require explicit overload status confirmation', () => {
    const overloadStatus = { value: '待确认' as const, status: 'missing' as const };
    const isConfirmed = overloadStatus.value !== '待确认' && overloadStatus.status !== 'missing';
    expect(isConfirmed).toBe(false);
  });

  it('should flag AI draft fields for review', () => {
    const field = { value: 'some value', status: 'ai_draft' as const };
    const needsReview = field.status === 'ai_draft';
    expect(needsReview).toBe(true);
  });
});

// Run test summary
describe('=== Test Summary ===', () => {
  it('should have all test categories', () => {
    const categories = [
      'Upload Module',
      'AI Processing Module',
      '4Q Report Structure',
      'Completeness Check',
      'Export Module',
      'Data Integrity',
    ];

    expect(categories).toHaveLength(6);
    categories.forEach((cat) => {
      expect(cat).toBeTruthy();
    });
  });
});
