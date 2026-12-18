// Kutu ızgarası ve oyuncunun kutusunu gösteren kürsü.
import { PHASE, canOpen, contentItem, isPlayerBox, playerBox } from './game.js';
import { element, byId } from './format.js';

const BOX_COLORS = ['#ff4f8b', '#7b5cff', '#14b8a6', '#ff9a1f', '#22b35e', '#3b82f6'];

function createLid() {
  const lid = element('span', 'box-lid');
  lid.append(element('span', 'box-bow'));
  return lid;
}

function createBody(id) {
  const body = element('span', 'box-body');
  body.append(element('span', 'box-tag', String(id)));
  return body;
}

export function createBoxElement(box, tag) {
  const node = element(tag, 'box');
  node.dataset.id = String(box.id);
  node.style.setProperty('--box-color', BOX_COLORS[(box.id - 1) % BOX_COLORS.length]);
  node.style.setProperty('--float-delay', `${(box.id % 5) * -0.8}s`);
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
  const slot = byId('pedestal-box');
  slot.replaceChildren();
  slot.dataset.id = '';
}

function isClickable(state, box) {
  if (state.phase === PHASE.PICK) return true;
  return canOpen(state, box);
}

function visibleContent(state, box) {
  if (box.opened) return box.content;
  return state.phase === PHASE.END ? box.content : null;
}

function fillReveal(node, content) {
  const reveal = node.querySelector('.box-reveal');
  const item = content ? contentItem(content) : null;
  const key = item?.id ?? '';
  if (reveal.dataset.key === key) return;
  reveal.dataset.key = key;
  const nodes = item ? [element('span', 'reveal-emoji', item.emoji), element('span', 'reveal-name', item.name)] : [];
  reveal.replaceChildren(...nodes);
}

function fillBadge(node, box) {
  const badge = node.querySelector('.box-badge');
  const showPeek = box.peeked && !box.opened;
  badge.textContent = showPeek ? `👁 ${box.content.gift.emoji}` : '';
}

function boxLabel(state, box) {
  if (isPlayerBox(state, box)) return `Kutu ${box.id}, senin kutun`;
  const content = visibleContent(state, box);
  if (content) return `Kutu ${box.id}: ${contentItem(content).name}`;
  return box.peeked ? `Kutu ${box.id}, içinde ${box.content.gift.name} var` : `Kutu ${box.id}`;
}

function updateBox(state, box) {
  const button = byId('grid').querySelector(`[data-id="${box.id}"]`);
  const clickable = isClickable(state, box);
  button.classList.toggle('is-player', isPlayerBox(state, box));
  button.classList.toggle('is-opened', box.opened);
  button.classList.toggle('is-revealed', state.phase === PHASE.END);
  button.classList.toggle('is-peeked', box.peeked);
  button.classList.toggle('is-bonus', box.content?.kind === 'bonus');
  button.classList.toggle('is-missed', box.missed);
  button.classList.toggle('is-clickable', clickable);
  button.disabled = !clickable;
  button.setAttribute('aria-label', boxLabel(state, box));
  fillReveal(button, visibleContent(state, box));
  fillBadge(button, box);
}

function ensurePedestalBox(own) {
  const slot = byId('pedestal-box');
  if (slot.dataset.id === String(own.id)) return slot.firstElementChild;
  slot.dataset.id = String(own.id);
  slot.replaceChildren(createBoxElement(own, 'div'));
  return slot.firstElementChild;
}

function renderPedestal(state) {
  const own = playerBox(state);
  byId('pedestal').hidden = !own;
  if (!own) return;
  const node = ensurePedestalBox(own);
  const ended = state.phase === PHASE.END;
  node.classList.toggle('is-opened', ended);
  node.classList.toggle('is-revealed', ended);
  fillReveal(node, ended ? own.content : null);
}

export function renderGrid(state) {
  byId('grid').classList.toggle('is-picking', state.phase === PHASE.PICK);
  state.boxes.forEach((box) => updateBox(state, box));
  renderPedestal(state);
}
