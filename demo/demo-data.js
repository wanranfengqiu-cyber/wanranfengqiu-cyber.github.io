export const demoData = {
  contract: {
    name: '职场租赁合同（演示）.docx',
    code: 'DEMO-LB-2026-001',
    type: '非标准合同 · 租赁类',
    pages: 4,
    parsedParagraphs: 42,
    title: '职场租赁合同',
    subtitle: 'DEMO · 已脱敏示例文本',
    parties: [
      ['出租方（甲方）', '星屿办公空间有限公司'],
      ['承租方（乙方）', '远川科技有限公司']
    ],
    clauses: [
      { no: '1.1', heading: '租赁标的', text: '甲方将位于上海市浦东新区明川路 88 号 12 层的 1203 室出租给乙方用于办公，建筑面积 320 平方米。' },
      { no: '2.1', heading: '租赁期限', text: '租赁期限为 24 个月，自 2026 年 3 月 1 日起至 2028 年 2 月 28 日止。' },
      { no: '3.1', heading: '租金及押金', text: '月租金为人民币 25,000 元，押金为三个月租金，共计人民币 75,000 元。乙方应于每月 5 日前支付当月租金。' },
      { no: '4.1', heading: '交付与用途', text: '甲方应于 2026 年 3 月 1 日前交付租赁场所，并保证房屋在租赁期限内符合合同约定的办公用途。' },
      { no: '5.1', heading: '进入与检查', riskId: 'R4', text: '甲方有权在租赁期间随时进入租赁场所进行检查，无需提前通知乙方，乙方应无条件配合。' },
      { no: '6.1', heading: '维修责任', riskId: 'R3', text: '租赁期间房屋、设备及附属设施的一切维修费用均由乙方承担，包括房屋主体结构及非因乙方使用不当产生的损坏。' },
      { no: '7.1', heading: '逾期付款', text: '乙方逾期支付租金的，每逾期一日按未付金额的 1% 支付违约金。' },
      { no: '7.2', heading: '解除与押金', riskId: 'R2', text: '乙方逾期超过三日的，甲方有权解除合同并不退还押金。' },
      { no: '8.1', heading: '提前解除', text: '租赁期限内，乙方拟提前解除合同的，应至少提前三十日书面通知甲方。' },
      { no: '8.2', heading: '提前解除责任', riskId: 'R1', text: '乙方不得提前解除合同。乙方单方解除的，应支付剩余租期全部租金作为违约金。' },
      { no: '9.1', heading: '押金返还', riskId: 'R5', text: '租期届满后，押金是否退还及退还金额由甲方决定，乙方不得提出异议。' },
      { no: '10.1', heading: '争议解决', text: '因本合同产生的争议，双方应友好协商；协商不成的，提交租赁场所所在地有管辖权的人民法院处理。' }
    ]
  },
  stages: [
    { id: 'parse', label: 'DOCX 解析', detail: '段落 / 表格 / 位置锚点' },
    { id: 'retrieve', label: '知识召回', detail: '法规 / 内部规则 / 证据' },
    { id: 'review', label: 'AI 法务预审', detail: '风险识别 / 修改建议' },
    { id: 'evidence', label: '证据校验', detail: 'K1 / K2 / 原文定位' }
  ],
  risks: [
    {
      id: 'R1', clause: '8.2', level: 'high', levelLabel: '高风险',
      title: '提前解除需支付全部剩余租金',
      summary: '违约金以剩余租期全部租金计算，明显可能超过实际损失。',
      suggestion: '建议改为相当于 1—3 个月租金的固定违约金，并保留实际损失赔偿条款。',
      confidence: '0.94',
      law: { id: 'K1', source: '《民法典》第五百八十五条', text: '约定的违约金过分高于造成的损失的，人民法院或者仲裁机构可以根据当事人的请求予以适当减少。' },
      contract: { id: 'K2', clause: '8.2', text: '乙方不得提前解除合同。乙方单方解除的，应支付剩余租期全部租金作为违约金。' }
    },
    {
      id: 'R2', clause: '7.2', level: 'high', levelLabel: '高风险',
      title: '逾期三日即可解约且不退押金',
      summary: '解约条件与押金后果叠加，责任可能明显失衡。',
      suggestion: '建议设置书面催告与合理补正期，并明确押金仅用于抵扣已发生损失。',
      confidence: '0.91',
      law: { id: 'K1', source: '《民法典》第五百八十五条', text: '约定的违约金过分高于造成的损失的，人民法院或者仲裁机构可以根据当事人的请求予以适当减少。' },
      contract: { id: 'K2', clause: '7.2', text: '乙方逾期超过三日的，甲方有权解除合同并不退还押金。' }
    },
    {
      id: 'R3', clause: '6.1', level: 'medium', levelLabel: '中风险',
      title: '全部维修费用由承租方承担',
      summary: '条款覆盖主体结构与非承租方原因造成的损坏，责任边界过宽。',
      suggestion: '建议区分自然损耗、主体结构维修与承租方过错，并分别约定费用承担。',
      confidence: '0.88',
      law: { id: 'K1', source: '《民法典》第七百一十二条', text: '出租人应当履行租赁物的维修义务，但是当事人另有约定的除外。' },
      contract: { id: 'K2', clause: '6.1', text: '租赁期间房屋、设备及附属设施的一切维修费用均由乙方承担，包括房屋主体结构及非因乙方使用不当产生的损坏。' }
    },
    {
      id: 'R4', clause: '5.1', level: 'medium', levelLabel: '中风险',
      title: '出租方可随时进入且无需通知',
      summary: '缺少提前通知与合理检查范围，可能影响承租方正常办公使用。',
      suggestion: '建议约定提前 24 小时通知、紧急情况例外，并限定检查时间与范围。',
      confidence: '0.86',
      law: { id: 'K1', source: '《民法典》第五百零九条', text: '当事人应当遵循诚信原则，根据合同的性质、目的和交易习惯履行通知、协助、保密等义务。' },
      contract: { id: 'K2', clause: '5.1', text: '甲方有权在租赁期间随时进入租赁场所进行检查，无需提前通知乙方，乙方应无条件配合。' }
    },
    {
      id: 'R5', clause: '9.1', level: 'low', levelLabel: '低风险',
      title: '押金返还条件由出租方单方决定',
      summary: '返还标准与期限不明确，承租方对押金结算缺少可预期性。',
      suggestion: '建议明确退还期限、扣减项目、凭证要求和争议处理方式。',
      confidence: '0.83',
      law: { id: 'K1', source: '《民法典》第四百九十七条', text: '提供格式条款一方不合理地免除或者减轻其责任、加重对方责任、限制对方主要权利的，该格式条款无效。' },
      contract: { id: 'K2', clause: '9.1', text: '租期届满后，押金是否退还及退还金额由甲方决定，乙方不得提出异议。' }
    }
  ],
  fields: [
    { label: '月租金', value: '¥25,000.00', status: 'pass', note: '金额格式与大小写一致' },
    { label: '押金', value: '¥75,000.00', status: 'pass', note: '等于三个月租金' },
    { label: '租赁期限', value: '24 个月', status: 'pass', note: '起止日期连续' },
    { label: '押金退还期限', value: '未约定', status: 'warn', note: '建议补充明确期限' }
  ],
  approvals: [
    { id: 'legal', label: '法务确认', role: '法务', detail: '确认 AI 风险意见' },
    { id: 'business', label: '业务审批', role: '业务负责人', detail: '确认业务条款' },
    { id: 'admin', label: '管理员审批', role: '系统管理员', detail: '完成最终审批' }
  ]
};
export const backendTrace = [
  {
    id: 'api',
    layer: 'SPRING SECURITY',
    title: '接口请求与身份校验',
    description: '前端携带 JWT 调用非标合同接口。Spring Security 先完成身份认证，Controller 再读取当前用户和角色，进入任务创建逻辑。',
    input: 'metadata + MultipartFile + Bearer JWT',
    output: 'userId + role + 合法的文件元数据',
    code: 'POST /api/ems/non-standard-contract\nAuthorization: Bearer <JWT>\n\nUser user = currentUser(authentication);\ntaskService.create(metadata, file, user.getId(), user.getRole().name());',
    metrics: [['AUTH', 'JWT'], ['ROLE', 'EMPLOYEE'], ['ENTRY', 'REST']]
  },
  {
    id: 'parse',
    layer: 'APACHE POI',
    title: '保存文件并解析 DOCX',
    description: '服务端校验文件后写入受控存储目录，再使用 Apache POI 解析正文和表格，得到后续审查与定位所依赖的纯文本。',
    input: '职场租赁合同（演示）.docx',
    output: '42 个段落 / 表格内容 / 文件存储路径',
    code: 'file.transferTo(storedPath);\nString contentText = parseDocx(storedPath);\nif (contentText.isBlank()) throw ...;\n// Apache POI: XWPFDocument + paragraph / table traversal',
    metrics: [['DOCX', '42 段'], ['FORMAT', 'DOCX'], ['PARSE', 'POI']]
  },
  {
    id: 'task',
    layer: 'MYSQL + REDIS',
    title: '创建任务、版本与幂等状态',
    description: 'MySQL 写入任务主体和初始版本，记录内容哈希；Redis 用于并发幂等控制和状态缓存，避免同一任务被重复创建。',
    input: '解析结果 + 原始文件 + 当前用户',
    output: 'taskId / versionId / contentHash / UPLOADED',
    code: 'task.setStatus("UPLOADED");\ntaskRepository.save(task);\nversionRepository.save(version);\n\n// Redis idempotency key\nredis.opsForValue().setIfAbsent(key, taskId, 10, MINUTES);',
    metrics: [['TASK', 'NS-7F3A'], ['VERSION', 'v1'], ['STATUS', 'UPLOADED']]
  },
  {
    id: 'rag',
    layer: 'KNOWLEDGE / RAG',
    title: '按条款召回知识证据',
    description: 'Retriever 根据合同文本和条款主题查询法规、内部规则与审查案例，生成带编号的 K1 候选证据，供模型引用。',
    input: '合同正文 + 条款主题 + 知识库索引',
    output: '5 个 K1 候选 / 法条原文 / 版本信息',
    code: 'List<SearchResult> evidence =\n  retrieveEvidence(task, stage, version);\n\n// evidenceId: K1 ... K5\n// 保留 title / article / quote / version',
    metrics: [['K1', '5 条'], ['RETRIEVER', 'RAG'], ['INDEX', 'LOCAL']]
  },
  {
    id: 'llm',
    layer: 'MODEL GATEWAY',
    title: '构造 Prompt 并执行 AI 预审',
    description: '后端把合同正文、阶段指令和 K1 证据拼成 Prompt，通过统一模型网关调用当前启用的供应商，并要求结构化 JSON 输出。',
    input: 'contract text + K1 evidence + output schema',
    output: '5 项风险 / 等级 / 建议 / evidence_ids',
    code: 'String prompt = buildPrompt(task, version, runtime, stage, evidence);\nCompletionResult completion =\n  modelGateway.chat(runtime, systemPrompt, prompt);\nMap<String,Object> parsed = parseModelOutput(completion.content());',
    metrics: [['MODEL', 'ACTIVE'], ['RISKS', '5'], ['OUTPUT', 'JSON']]
  },
  {
    id: 'guard',
    layer: 'EVIDENCE GUARD',
    title: '校验引用编号与原文锚点',
    description: '结果落库前，后端会把模型返回的 evidence_ids 与本次召回池逐项比对，只保留真实存在的证据，并把 K1 法条和 K2 合同原文关联起来。',
    input: 'AI JSON + 本次 evidence pool',
    output: '10 条通过校验的引用 / K1 + K2',
    code: 'enrichCitations(payload, evidence);\nString citationsJson = taskService.toJson(evidenceToCitations(evidence));\n\n// 只允许引用本轮证据\n// citation_count = 10',
    metrics: [['CITATIONS', '10'], ['K1', '5'], ['K2', '5']]
  },
  {
    id: 'persist',
    layer: 'MYSQL / REVIEW RUN',
    title: '保存审查结果与任务状态',
    description: '运行记录、模型输出、引用证据和任务当前阶段分别持久化。前端轮询任务时读取的是 MySQL 中的稳定结果，而不是直接依赖模型响应。',
    input: 'resultJson + citationsJson + run metadata',
    output: 'COMPLETED run / PRECHECK_COMPLETED task',
    code: 'run.setStatus("COMPLETED");\nrun.setResultJson(resultJson);\nrun.setCitationsJson(citationsJson);\nrunRepository.save(run);\n\ntask.setStatus("PRECHECK_COMPLETED");',
    metrics: [['RUN', 'COMPLETED'], ['TASK', 'PRECHECK'], ['STORE', 'MYSQL']]
  },
  {
    id: 'approval',
    layer: 'APPROVAL FLOW',
    title: '法务确认与两阶段审批',
    description: '法务先确认当前版本的审查结果；通过后创建审批实例和审批步骤，依次经过业务审批与管理员审批，完成合同状态流转。',
    input: '法务确认意见 + completed review run',
    output: 'LEGAL_CONFIRMED → BUSINESS → ADMIN',
    code: 'taskService.confirm(taskId, opinion, userId, role);\napprovalService.submit(taskId, userId, role);\napprovalService.approve(approvalId, comment, userId, role);',
    metrics: [['LEGAL', 'CONFIRMED'], ['BUSINESS', 'PENDING'], ['ADMIN', 'PENDING']]
  }
];