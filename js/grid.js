// Kutu ızgarası ve sağdaki "Senin kutun" alanı. Yalnızca açılan kutuların içi görünür.
import { PHASE, canOpen, contentItem, prizeBox } from './game.js';
import { element, formatMoney, byId } from './format.js';

const WRAP_COUNT = 6;
const MISSED_ITEM = { id: 'missed', emoji: '', name: 'Kaçan bonus' };
const BOW_MARKUP = `<svg class="box-bow" viewBox="0 0 100 58" aria-hidden="true">
  <path class="bow-loop" d="M50 46C40 22 18 6 9 17c-8 10 8 27 41 29z"/>
  <path class="bow-loop" d="M50 46c10-24 32-40 41-29 8 10-8 27-41 29z"/>
  <path class="bow-fold" d="M46 41C37 27 24 19 18 23M54 41c9-14 22-22 28-18"/>
  <rect class="bow-knot" x="41" y="38" width="18" height="16" rx="5"/>
</svg>`;

const bowTemplate = document.createElement('template');
bowTemplate.innerHTML = BOW_MARKUP;

function createLid() {
  const lid = element('span', 'box-lid');
  lid.append(bowTemplate.content.firstElementChild.cloneNode(true));
  return lid;
}

function createBody(id) {
  const body = element('span', 'box-body');
  body.append(element('span', 'box-number', String(id)));
  return body;
}

export function createBoxElement(box, tag) {
  const node = element(tag, 'box');
  node.dataset.id = String(box.id);
  node.dataset.wrap = String((box.id - 1) % WRAP_COUNT);
  node.append(createLid(), createBody(box.id), element('span', 'box-reveal'), element('span', 'box-badge'));
  return node;
}

function createBoxButton(box) {
  const button = createBoxElement(box, 'button');
  button.type = 'button';
  return button;
}

export function buildGrid(state) {
  byId('grid').replaceChildren(...state.boxes.map(createBoxButton));
  const slot = byId('mine-box');
  slot.replaceChildren();
  slot.dataset.id = '';
}

const isHiddenMiss = (state, box) => box.missed && !state.revealAll;
const isShown = (state, box) => box.opened || state.revealAll;

function visibleItem(state, box) {
  if (isHiddenMiss(state, box)) return MISSED_ITEM;
  return isShown(state, box) ? contentItem(box.content) : null;
}

function fillReveal(node, item) {
  const reveal = node.querySelector('.box-reveal');
  const key = item?.id ?? '';
  if (reveal.dataset.key === key) return;
  reveal.dataset.key = key;
  const nodes = item ? [element('span', 'reveal-emoji', item.emoji), element('span', 'reveal-name', item.name)] : [];
  reveal.replaceChildren(...nodes);
}

function isPeekVisible(state, box) {
  if (box.opened || state.revealAll) return false;
  return box.peeked;
}

function badgeText(state, box) {
  if (box.id === state.prizeBoxId) return 'Senin';
  return isPeekVisible(state, box) ? `içinde ${box.content.gift.emoji}` : '';
}

function boxLabel(state, box) {
  const item = visibleItem(state, box);
  if (item) return `Kutu ${box.id}: ${item.name}`;
  return box.peeked ? `Kutu ${box.id}, içinde ${box.content.gift.name} var` : `Kutu ${box.id}`;
}

function updateBox(state, box) {
  const button = byId('grid').querySelector(`[data-id="${box.id}"]`);
  button.classList.toggle('is-opened', box.opened);
  button.classList.toggle('is-revealed', state.revealAll);
  button.classList.toggle('is-bonus', box.content.kind === 'bonus');
  button.classList.toggle('is-missed', box.missed);
  button.classList.toggle('is-prize', box.id === state.prizeBoxId);
  button.disabled = !canOpen(state, box);
  button.setAttribute('aria-label', boxLabel(state, box));
  fillReveal(button, visibleItem(state, box));
  button.querySelector('.box-badge').textContent = badgeText(state, box);
}

function mineNote(state) {
  const { result } = state;
  if (!result) return 'Kutuları açtıkça sona kalan kutu senin olacak.';
  if (result.type === 'deal') return `Kutu Ustası’yla ${formatMoney(result.amount)} karşılığında anlaştın.`;
  return `Kutu #${state.prizeBoxId} sona kaldı, içinden ${result.gift.emoji} ${result.gift.name} çıktı.`;
}

function ensureMineBox(prize) {
  const slot = byId('mine-box');
  if (slot.dataset.id === String(prize.id)) return slot.firstElementChild;
  slot.dataset.id = String(prize.id);
  slot.replaceChildren(createBoxElement(prize, 'div'));
  return slot.firstElementChild;
}

function renderMine(state) {
  byId('mine-note').textContent = mineNote(state);
  const prize = prizeBox(state);
  if (!prize) return;
  const node = ensureMineBox(prize);
  node.classList.add('is-opened', 'is-prize');
  fillReveal(node, contentItem(prize.content));
}

export function renderGrid(state) {
  byId('grid').classList.toggle('is-finished', state.phase === PHASE.END);
  state.boxes.forEach((box) => updateBox(state, box));
  renderMine(state);
}
