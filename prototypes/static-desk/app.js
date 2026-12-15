const byId = (id) => document.getElementById(id);
const views = document.querySelectorAll('[data-view]');
const siteTitle = '游戏设计与游戏化体验';

const searchForm = byId('search-form');
const searchInput = byId('search-input');
const searchStatus = byId('search-status');
const searchResults = byId('search-results');

function normalizeSearch(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu, '');
}

function findKnowledge(query) {
  const term = normalizeSearch(query);
  if (!term) return [];

  return Object.entries(knowledgeNodes).filter(([id, node]) =>
    [id, node.title, ...node.keywords].some((value) => normalizeSearch(value).includes(term)),
  );
}

function knowledgeHref(id) {
  return `#${id}`;
}

function textElement(tag, value, className) {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function renderSearch() {
  const matches = findKnowledge(searchInput.value);
  searchResults.replaceChildren();
  searchStatus.textContent = '';

  if (searchInput.value.trim()) {
    searchStatus.textContent = matches.length
      ? `找到 ${matches.length} 条知识点`
      : '未找到匹配的知识点，试试名称或正式编号。';
  }

  for (const [id, node] of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'result-link';
    link.href = knowledgeHref(id);
    link.append(
      textElement('span', id, 'result-id'),
      textElement('strong', node.title),
      textElement('small', node.category),
    );
    item.append(link);
    searchResults.append(item);
  }

  return matches;
}

function renderKnowledge(id) {
  const node = knowledgeNodes[id];
  const article = document.querySelector('.knowledge-article');
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  const body = table.createTBody();
  table.className = 'elements';

  for (const heading of ['要素', '分析问题', '以石头剪刀布为例']) {
    const cell = textElement('th', heading);
    cell.scope = 'col';
    header.append(cell);
  }

  for (const [element, question, example] of node.elements) {
    const row = body.insertRow();
    const label = textElement('th', element);
    label.scope = 'row';
    row.append(label, textElement('td', question), textElement('td', example));
  }

  article.id = id;
  byId('knowledge-id').textContent = id;
  byId('knowledge-title').textContent = node.title;
  byId('knowledge-category').textContent = node.category;
  byId('knowledge-intro').textContent = node.intro;
  byId('knowledge-body').replaceChildren(
    textElement('h2', '核心正文'),
    textElement('p', node.overview),
    table,
    textElement('p', node.connection),
    textElement('h2', 'Fullerton 形式元素框架'),
    textElement('p', node.framework),
    textElement('h2', '用五要素拆解井字棋'),
    textElement('p', node.example),
  );
}

function showRoute(moveFocus = true) {
  const route = location.hash.slice(1);
  let view = byId('desk-view');
  let focusTarget = view.querySelector('.computer');
  let title = '';

  if (route === 'C02-L01') {
    view = byId('lesson-view');
    focusTarget = byId('lesson-title');
    title = focusTarget.textContent;
  } else if (route === 'resources') {
    view = byId('search-view');
    focusTarget = moveFocus ? searchInput : byId('search-title');
    title = '资源库';
    renderSearch();
  } else if (Object.hasOwn(knowledgeNodes, route)) {
    view = byId('knowledge-view');
    focusTarget = byId('knowledge-title');
    title = knowledgeNodes[route].title;
    renderKnowledge(route);
  }

  for (const section of views) section.hidden = section !== view;
  byId('home-link').hidden = view.id === 'desk-view';
  document.title = title ? `${title} | ${siteTitle}` : siteTitle;

  if (moveFocus || title) focusTarget.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

searchInput.addEventListener('input', renderSearch);
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const matches = renderSearch();
  if (matches.length === 1) location.hash = knowledgeHref(matches[0][0]);
});

const moveNames = { rock: '石头', scissors: '剪刀', paper: '布' };
const beats = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
const computerSequence = ['rock', 'scissors', 'paper'];
const groups = [
  { name: 'A', earnsPointOn: 'win', rule: '胜利' },
  { name: 'B', earnsPointOn: 'lose', rule: '失败' },
];

const scores = [0, 0];
let groupIndex = 0;
let roundIndex = 0;
const moveChoices = byId('moves');
const moveButtons = moveChoices.querySelectorAll('button[data-move]');
const advance = byId('advance');
const restart = byId('restart');
const roundLabel = byId('round-label');

function roundOutcome(player, computer) {
  if (player === computer) return 'tie';
  return beats[player] === computer ? 'win' : 'lose';
}

function updateScores() {
  for (const [index, group] of groups.entries()) {
    const name = group.name.toLowerCase();
    byId(`score-${name}`).textContent = scores[index];
    byId(`score-${name}-card`).classList.toggle('current', index === groupIndex);
  }
}

function showFeedback(title, detail) {
  byId('feedback').classList.toggle('has-result', Boolean(title));
  byId('feedback-title').textContent = title;
  byId('feedback-detail').textContent = detail;
}

function showRound() {
  const group = groups[groupIndex];
  byId('round').hidden = false;
  roundLabel.textContent = `${group.name} 组 · 第 ${roundIndex + 1} / ${computerSequence.length} 回合`;
  byId('round-rule').textContent = `${group.rule} +1 分`;
  byId('computer-move').textContent = moveNames[computerSequence[roundIndex]];
  moveChoices.disabled = false;
  for (const button of moveButtons) button.classList.remove('chosen');
  advance.hidden = true;
  restart.hidden = true;
  showFeedback('', '');
  updateScores();
}

function playMove(button) {
  if (moveChoices.disabled) return;

  const player = button.dataset.move;
  const computer = computerSequence[roundIndex];
  const group = groups[groupIndex];
  const outcome = roundOutcome(player, computer);
  const names = { win: '胜利', lose: '失败', tie: '平局' };
  const points = Number(outcome === group.earnsPointOn);
  const lastRoundInGroup = roundIndex === computerSequence.length - 1;

  scores[groupIndex] += points;
  button.classList.add('chosen');
  moveChoices.disabled = true;
  updateScores();
  showFeedback(
    `${names[outcome]} · 本回合 +${points} 分`,
    `你出${moveNames[player]}，电脑出${moveNames[computer]}。${group.name} 组累计 ${scores[groupIndex]} 分。`,
  );

  advance.textContent = '下一回合';
  if (lastRoundInGroup) advance.textContent = groupIndex === 0 ? '开始 B 组' : '查看实验总结';
  advance.hidden = false;
  advance.focus();
}

for (const button of moveButtons) button.addEventListener('click', () => playMove(button));

advance.addEventListener('click', () => {
  roundIndex += 1;
  if (roundIndex === computerSequence.length) {
    roundIndex = 0;
    groupIndex += 1;
  }

  if (groupIndex === groups.length) {
    byId('round').hidden = true;
    advance.hidden = true;
    restart.hidden = false;
    updateScores();
    showFeedback(
      `实验完成 · A 组 ${scores[0]} 分，B 组 ${scores[1]} 分`,
      '当电脑出石头时，出布在 A 组得分，出剪刀在 B 组得分。同样的胜负关系，换一条计分规则就改写了出拳的收益。',
    );
    restart.focus();
    return;
  }

  showRound();
  roundLabel.focus();
});

restart.addEventListener('click', () => {
  groupIndex = 0;
  roundIndex = 0;
  scores.fill(0);
  showRound();
  roundLabel.focus();
});

window.addEventListener('hashchange', () => showRoute());
showRound();
showRoute(false);
