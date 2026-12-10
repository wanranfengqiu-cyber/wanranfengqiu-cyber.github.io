import { demoData, backendTrace } from './demo-data.js?v=20261210-2';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const workbench = $('#workbench');
const stageRail = $('#stageRail');
const processList = $('#processList');
const eventLog = $('#eventLog');
const progressFill = $('#progressFill');
const progressValue = $('#progressValue');
const progressLabel = $('#progressLabel');
const insightIdle = $('#insightIdle');
const insightRunning = $('#insightRunning');
const runningTitle = $('#runningTitle');
const runningMessage = $('#runningMessage');
const riskList = $('#riskList');
const fieldList = $('#fieldList');
const approvalList = $('#approvalList');
const approvalAction = $('#approvalAction');
const approvalHint = $('#approvalHint');
const documentState = $('#documentState');
const startButtons = $$('[data-start-demo]');
const tabButtons = $$('.result-tab');
const tabPanels = { risk: $('#tabRisk'), fields: $('#tabFields'), approval: $('#tabApproval') };
const backendFlow = $('#backendFlow');
const traceLayer = $('#traceLayer');
const traceIndex = $('#traceIndex');
const traceTitle = $('#traceTitle');
const traceState = $('#traceState');
const traceDescription = $('#traceDescription');
const traceCode = $('#traceCode');
const traceInput = $('#traceInput');
const traceOutput = $('#traceOutput');
const traceMetrics = $('#traceMetrics');
const traceShortLabels = ['接口与鉴权', 'DOCX 解析', '任务与版本', '知识召回', 'AI 预审', '证据校验', '结果落库', '审批流转'];

let running = false;
let complete = false;
let runToken = 0;
let approvalIndex = 0;
let eventClock = 0;
let selectedTrace = 0;
let traceStates = Array(backendTrace.length).fill('wait');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderContract() {
  const { contract } = demoData;
  $('#fileName').textContent = contract.name;
  $('#fileCode').textContent = contract.code;
  $('#fileType').textContent = contract.type;
  $('#paperTitleMini').textContent = contract.title;
  $('#contractTitle').textContent = contract.title;
  $('#contractCode').textContent = contract.code;
  $('#pageCount').textContent = contract.pages;
  $('#paragraphCount').textContent = contract.parsedParagraphs;

  $('#paperParties').innerHTML = contract.parties.map(([role, name]) => `
    <div class="paper-party"><span>${escapeHtml(role)}</span><strong>${escapeHtml(name)}</strong></div>
  `).join('');

  $('#contractBody').innerHTML = contract.clauses.map((clause) => `
    <section class="clause" data-clause="${escapeHtml(clause.no)}" ${clause.riskId ? `data-risk-id="${escapeHtml(clause.riskId)}"` : ''}>
      <div class="clause-heading"><span class="clause-no">${escapeHtml(clause.no)}</span><h3>${escapeHtml(clause.heading)}</h3></div>
      <p>${escapeHtml(clause.text)}</p>
    </section>
  `).join('');
}

function renderPipeline() {
  stageRail.innerHTML = demoData.stages.map((stage, index) => `
    <div class="stage" data-stage="${escapeHtml(stage.id)}">
      <span class="stage-index">${String(index + 1).padStart(2, '0')}</span>
      <span class="stage-copy"><strong>${escapeHtml(stage.label)}</strong><small>${escapeHtml(stage.detail)}</small></span>
      <span class="stage-state">WAIT</span>
    </div>
  `).join('');

  processList.innerHTML = demoData.stages.map((stage, index) => `
    <li class="process-item" data-process="${escapeHtml(stage.id)}">
      <span class="process-dot">${String(index + 1).padStart(2, '0')}</span>
      <span class="process-copy"><strong>${escapeHtml(stage.label)}</strong><small>${escapeHtml(stage.detail)}</small></span>
    </li>
  `).join('');
}

function renderTraceDetail(index) {
  const step = backendTrace[index];
  if (!step) return;
  const state = traceStates[index] || 'wait';
  const stateLabels = { wait: 'READY', active: 'RUNNING', done: 'PASSED' };
  traceLayer.textContent = step.layer;
  traceIndex.textContent = `STEP ${String(index + 1).padStart(2, '0')} / ${String(backendTrace.length).padStart(2, '0')}`;
  traceTitle.textContent = step.title;
  traceState.textContent = stateLabels[state] || 'READY';
  traceState.className = `trace-state ${state}`;
  traceDescription.textContent = step.description;
  traceCode.textContent = step.code;
  traceInput.textContent = step.input;
  traceOutput.textContent = step.output;
  traceMetrics.innerHTML = step.metrics.map(([label, value]) => `
    <div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>
  `).join('');
}

function renderBackendFlow() {
  backendFlow.innerHTML = backendTrace.map((step, index) => {
    const state = traceStates[index] || 'wait';
    const selected = index === selectedTrace ? 'is-selected' : '';
    return `
      <button class="backend-step is-${state} ${selected}" type="button" data-trace-step="${index}" aria-label="查看后端步骤 ${index + 1}：${escapeHtml(step.title)}">
        <span class="backend-step-node">${state === 'done' ? '✓' : String(index + 1).padStart(2, '0')}</span>
        <span class="backend-step-copy"><strong>${escapeHtml(traceShortLabels[index])}</strong><small>${escapeHtml(step.layer)}</small></span>
        <span class="backend-step-line"></span>
      </button>
    `;
  }).join('');
  $$('.backend-step', backendFlow).forEach((button) => {
    button.addEventListener('click', () => {
      selectedTrace = Number(button.dataset.traceStep);
      $('#followLabel').textContent = running ? 'MANUAL INSPECT' : 'SELECTED STAGE';
      renderBackendFlow();
    });
  });
  renderTraceDetail(selectedTrace);
}

function updateTraceProgress(activeIndex, doneIndices = []) {
  traceStates = backendTrace.map((_, index) => doneIndices.includes(index) ? 'done' : index === activeIndex ? 'active' : 'wait');
  selectedTrace = activeIndex;
  $('#followLabel').textContent = 'AUTO FOLLOW';
  renderBackendFlow();
}
function renderFields() {
  fieldList.innerHTML = demoData.fields.map((field) => `
    <div class="field-row ${field.status === 'warn' ? 'warn' : ''}">
      <div class="field-row-head"><span>${escapeHtml(field.label)}</span><b>${escapeHtml(field.value)}</b></div>
      <p>${field.status === 'warn' ? '预警' : '通过'} · ${escapeHtml(field.note)}</p>
    </div>
  `).join('');
}

function approvalStatus(index) {
  if (index < approvalIndex) return 'done';
  if (index === approvalIndex) return 'active';
  return 'pending';
}

function renderApprovals() {
  approvalList.innerHTML = demoData.approvals.map((step, index) => {
    const status = approvalStatus(index);
    const stateText = status === 'done' ? 'PASSED' : status === 'active' ? 'READY' : 'WAIT';
    const icon = status === 'done' ? '✓' : String(index + 1).padStart(2, '0');
    return `
      <div class="approval-step ${status === 'done' ? 'is-done' : status === 'active' ? 'is-active' : ''}">
        <span class="approval-index">${icon}</span>
        <span class="approval-copy"><strong>${escapeHtml(step.label)}</strong><small>${escapeHtml(step.role)} · ${escapeHtml(step.detail)}</small></span>
        <span class="approval-state">${stateText}</span>
      </div>
    `;
  }).join('');

  const labels = ['模拟法务确认', '模拟业务审批', '模拟管理员审批'];
  approvalAction.textContent = approvalIndex >= demoData.approvals.length ? '审批流程已完成' : labels[approvalIndex];
  approvalAction.disabled = approvalIndex >= demoData.approvals.length || !complete;
  approvalHint.textContent = approvalIndex >= 3 ? '演示审批链已完成，页面未写入真实数据。' : '演示操作不会写入任何真实数据。';
}

function setStage(index, state) {
  const stage = $$('.stage')[index];
  const process = $$('.process-item')[index];
  if (!stage || !process) return;
  const mapping = { active: 'RUN', done: 'DONE' };
  stage.classList.toggle('is-active', state === 'active');
  stage.classList.toggle('is-done', state === 'done');
  process.classList.toggle('is-active', state === 'active');
  process.classList.toggle('is-done', state === 'done');
  $('.stage-state', stage).textContent = mapping[state] || 'WAIT';
}

function resetStages() {
  $$('.stage').forEach((stage) => {
    stage.classList.remove('is-active', 'is-done');
    $('.stage-state', stage).textContent = 'WAIT';
  });
  $$('.process-item').forEach((item) => item.classList.remove('is-active', 'is-done'));
}

function setProgress(value, label) {
  progressFill.style.width = `${value}%`;
  progressValue.textContent = `${value}%`;
  if (label) progressLabel.textContent = label;
}

function addEvent(text) {
  eventClock += 1;
  const row = document.createElement('p');
  row.innerHTML = `<time>00:${String(eventClock).padStart(2, '0')}</time><span>${escapeHtml(text)}</span>`;
  eventLog.appendChild(row);
  while (eventLog.children.length > 4) eventLog.firstElementChild.remove();
}

function clearEvents() {
  eventClock = 0;
  eventLog.innerHTML = '<p><time>00:00</time><span>正在准备示例审查…</span></p>';
}

function showResultTab(name) {
  if (!complete) return;
  tabButtons.forEach((button) => {
    const active = button.dataset.tab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  Object.entries(tabPanels).forEach(([key, panel]) => { panel.hidden = key !== name; });
  insightIdle.hidden = true;
  insightRunning.hidden = true;
}

function markContractRisks() {
  $$('.clause').forEach((clause) => clause.classList.remove('is-risk', 'is-high', 'is-medium', 'is-low', 'is-focused'));
  demoData.risks.forEach((risk) => {
    const clause = $(`[data-clause="${risk.clause}"]`);
    if (!clause) return;
    clause.classList.add('is-risk', `is-${risk.level}`);
    clause.dataset.riskLabel = `${risk.id} · ${risk.levelLabel}`;
  });
}

function renderRisks() {
  riskList.innerHTML = demoData.risks.map((risk) => `
    <article class="risk-card risk-${risk.level}" data-risk-card="${risk.id}" data-clause="${risk.clause}">
      <button class="risk-summary" type="button" aria-expanded="false">
        <span class="risk-id">${escapeHtml(risk.id)}</span>
        <span class="risk-main"><strong>${escapeHtml(risk.title)}</strong><small>第 ${escapeHtml(risk.clause)} 条 · 置信度 ${risk.confidence}</small></span>
        <span class="severity ${risk.level}">${escapeHtml(risk.levelLabel)}</span>
      </button>
      <div class="risk-detail">
        <p>${escapeHtml(risk.summary)}</p>
        <div class="risk-suggestion"><strong>建议：</strong>${escapeHtml(risk.suggestion)}</div>
        <div class="evidence-pair">
          <div class="evidence-item"><span>${escapeHtml(risk.law.id)} · LEGAL BASIS</span><strong>${escapeHtml(risk.law.source)}</strong><small>${escapeHtml(risk.law.text)}</small></div>
          <div class="evidence-item"><span>${escapeHtml(risk.contract.id)} · CONTRACT ANCHOR</span><strong>第 ${escapeHtml(risk.contract.clause)} 条 · 合同原文</strong><small>${escapeHtml(risk.contract.text)}</small></div>
        </div>
      </div>
    </article>
  `).join('');

  $$('.risk-summary', riskList).forEach((button) => {
    button.addEventListener('click', () => toggleRisk(button.closest('.risk-card')));
  });
}

function toggleRisk(card) {
  const open = card.classList.contains('is-open');
  $$('.risk-card', riskList).forEach((item) => {
    item.classList.remove('is-open');
    $('.risk-summary', item).setAttribute('aria-expanded', 'false');
  });
  if (!open) {
    card.classList.add('is-open');
    $('.risk-summary', card).setAttribute('aria-expanded', 'true');
    const clause = $(`[data-clause="${card.dataset.clause}"]`);
    $$('.clause').forEach((item) => item.classList.remove('is-focused'));
    if (clause) {
      clause.classList.add('is-focused');
      clause.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

function updateStartButtonState(mode) {
  startButtons.forEach((button) => {
    if (mode === 'running') {
      button.disabled = true;
      button.textContent = '审查进行中…';
    } else if (mode === 'complete') {
      button.disabled = false;
      button.innerHTML = button.classList.contains('btn-compact') ? '重新播放演示' : '<span>重新播放演示</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    } else {
      button.disabled = false;
      button.innerHTML = button.classList.contains('btn-compact') ? '开始审查' : '<span>开始示例审查</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    }
  });
}

function resetDemo() {
  runToken += 1;
  running = false;
  complete = false;
  approvalIndex = 0;
  workbench.classList.remove('is-running', 'is-complete');
  resetStages();
  clearEvents();
  setProgress(0, '等待开始');
  documentState.textContent = '文档已载入';
  insightIdle.hidden = false;
  insightRunning.hidden = true;
  Object.values(tabPanels).forEach((panel) => { panel.hidden = true; });
  tabButtons.forEach((button) => {
    const active = button.dataset.tab === 'risk';
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  riskList.innerHTML = '';
  $$('.clause').forEach((clause) => {
    clause.classList.remove('is-risk', 'is-high', 'is-medium', 'is-low', 'is-focused', 'reveal');
  });
  traceStates = Array(backendTrace.length).fill('wait');
  selectedTrace = 0;
  renderBackendFlow();
  renderApprovals();
  updateStartButtonState('idle');
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function startDemo({ scroll = false } = {}) {
  if (running) return;
  if (complete) resetDemo();
  const token = ++runToken;
  running = true;
  complete = false;
  workbench.classList.add('is-running');
  workbench.classList.remove('is-complete');
  clearEvents();
  setProgress(3, '准备合同');
  documentState.textContent = '正在建立审查任务';
  insightIdle.hidden = true;
  insightRunning.hidden = false;
  Object.values(tabPanels).forEach((panel) => { panel.hidden = true; });
  updateStartButtonState('running');
  updateTraceProgress(0, []);
  if (scroll) $('#workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });

  const steps = [
    { index: 0, progress: 24, label: '解析 DOCX', running: '正在解析合同', message: '正在识别标题、段落、表格与位置锚点…', event: 'DOCX 解析完成：12 个条款、42 个段落已建立锚点' },
    { index: 1, progress: 49, label: '知识召回', running: '正在召回知识证据', message: '正在检索法规、内部规则与相似审查案例…', event: '知识召回完成：命中 5 条法规依据，生成 K1 候选证据' },
    { index: 2, progress: 76, label: 'AI 法务预审', running: '正在生成审查意见', message: '正在识别风险条款、判断等级并生成修改建议…', event: 'AI 法务预审完成：发现 5 项风险，高风险 2 项' },
    { index: 3, progress: 94, label: '证据校验', running: '正在校验引用证据', message: '正在校验 K1/K2 编号、条款定位与结论一致性…', event: '证据校验通过：10 条证据引用均可回到原文' }
  ];

  const traceMap = [
    { active: 1, done: [0] },
    { active: 3, done: [0, 1, 2] },
    { active: 4, done: [0, 1, 2, 3] },
    { active: 5, done: [0, 1, 2, 3, 4] }
  ];

  for (let i = 0; i < steps.length; i += 1) {
    if (token !== runToken) return;
    const step = steps[i];
    resetStages();
    for (let previous = 0; previous < step.index; previous += 1) setStage(previous, 'done');
    setStage(step.index, 'active');
    setProgress(step.progress, step.label);
    runningTitle.textContent = step.running;
    runningMessage.textContent = step.message;
    documentState.textContent = step.label;
    addEvent(step.event);
    const trace = traceMap[i];
    updateTraceProgress(trace.active, trace.done);
    await delay(i === 0 ? 1050 : 900);
  }

  if (token !== runToken) return;
  running = false;
  complete = true;
  workbench.classList.remove('is-running');
  workbench.classList.add('is-complete');
  resetStages();
  demoData.stages.forEach((_, index) => setStage(index, 'done'));
  setProgress(100, '审查完成');
  documentState.textContent = '审查完成 · 发现 5 项风险';
  addEvent('审查完成：已生成结构化法务意见与两阶段审批链');
  markContractRisks();
  renderRisks();
  const firstRisk = $('.risk-card', riskList);
  if (firstRisk) {
    firstRisk.classList.add('is-open');
    $('.risk-summary', firstRisk).setAttribute('aria-expanded', 'true');
  }
  renderApprovals();
  updateTraceProgress(6, [0, 1, 2, 3, 4, 5]);
  showResultTab('risk');
  updateStartButtonState('complete');
}

tabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (!complete) return;
    showResultTab(button.dataset.tab);
  });
});

startButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const fromWorkspace = Boolean(button.closest('.insight-idle'));
    startDemo({ scroll: !fromWorkspace });
  });
});

$('#resetDemo').addEventListener('click', resetDemo);
approvalAction.addEventListener('click', () => {
  if (!complete || approvalIndex >= demoData.approvals.length) return;
  approvalIndex += 1;
  renderApprovals();
  showResultTab('approval');
  const done = approvalIndex >= demoData.approvals.length ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6];
  updateTraceProgress(7, done);
});

renderContract();
renderPipeline();
renderFields();
renderApprovals();
resetDemo();