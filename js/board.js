// Kenar panellerdeki hediye listesi: açılan hediyelerin üstü çizilir.
import { isGiftBox } from './game.js';
import { element, formatMoney, byId } from './format.js';

function createBoardItem(gift) {
  const item = element('li', 'board-item');
  item.dataset.gift = gift.id;
  item.append(
    element('span', 'board-emoji', gift.emoji),
    element('span', 'board-name', gift.name),
    element('span', 'board-value', formatMoney(gift.value)),
  );
  return item;
}

export function buildBoard(gifts) {
  const sorted = [...gifts].sort((a, b) => a.value - b.value);
  const half = Math.ceil(sorted.length / 2);
  byId('board-low').replaceChildren(...sorted.slice(0, half).map(createBoardItem));
  byId('board-high').replaceChildren(...sorted.slice(half).map(createBoardItem));
}

function giftIdsWhere(state, predicate) {
  const boxes = state.boxes.filter((box) => isGiftBox(box) && predicate(box));
  return new Map(boxes.map((box) => [box.content.gift.id, box.id]));
}

export function renderBoard(state) {
  const gone = giftIdsWhere(state, (box) => box.opened);
  const peeked = giftIdsWhere(state, (box) => box.peeked && !box.opened);
  document.querySelectorAll('.board-item').forEach((item) => {
    const giftId = item.dataset.gift;
    item.classList.toggle('is-gone', gone.has(giftId));
    item.classList.toggle('is-peeked', peeked.has(giftId));
    item.dataset.box = peeked.get(giftId) ?? '';
  });
}
