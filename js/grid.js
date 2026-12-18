// Kutu ızgarası ve oyuncunun kutusu. Yalnızca açılan kutuların içi görünür.
import { PHASE, canOpen, contentItem, isPlayerBox, playerBox } from './game.js';
import { element, byId } from './format.js';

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

function isClickable(state, box) {
  if (state.phase === PHASE.PICK) return true;
  return canOpen(state, box);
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

function fillBadge(node, box) {
  const showPeek = box.peeked && !box.opened;
  node.querySelector('.box-badge').textContent = showPeek ? `içinde ${box.content.gift.emoji}` : '';
}

function boxLabel(state, box) {
  const item = visibleItem(state, box);
  if (item) return `Kutu ${box.id}: ${item.name}`;
  return box.peeked ? `Kutu ${box.id}, içinde ${box.content.gift.name} var` : `Kutu ${box.id}`;
}

function updateBox(state, box) {
  const button = byId('grid').querySelector(`[data-id="${box.id}"]`);
  const clickable = isClickable(state, box);
  button.classList.toggle('is-player', isPlayerBox(state, box));
  button.classList.toggle('is-opened', box.opened);
  button.classList.toggle('is-revealed', state.revealAll);
  button.classList.toggle('is-peeked', box.peeked);
  button.classList.toggle('is-bonus', box.content?.kind === 'bonus');
  button.classList.toggle('is-missed', box.missed);
  button.disabled = !clickable;
  button.setAttribute('aria-label', boxLabel(state, box));
  fillReveal(button, visibleItem(state, box));
  fillBadge(button, box);
}

function ensureMineBox(own) {
  const slot = byId('mine-box');
  if (slot.dataset.id === String(own.id)) return slot.firstElementChild;
  slot.dataset.id = String(own.id);
  slot.replaceChildren(createBoxElement(own, 'div'));
  return slot.firstElementChild;
}

function mineNote(state, own) {
  if (!own) return 'Henüz bir kutu seçmedin.';
  if (state.phase !== PHASE.END) return `Kutu #${own.id}. İçinde ne olduğunu oyun sonunda göreceksin.`;
  const { gift } = own.content;
  return `Kutu #${own.id} içinden ${gift.emoji} ${gift.name} çıktı.`;
}

function renderMine(state) {
  const own = playerBox(state);
  byId('mine-note').textContent = mineNote(state, own);
  if (!own) return;
  const node = ensureMineBox(own);
  const ended = state.phase === PHASE.END;
  node.classList.toggle('is-opened', ended);
  fillReveal(node, ended ? contentItem(own.content) : null);
}

export function renderGrid(state) {
  byId('grid').classList.toggle('is-picking', state.phase === PHASE.PICK);
  state.boxes.forEach((box) => updateBox(state, box));
  renderMine(state);
}
