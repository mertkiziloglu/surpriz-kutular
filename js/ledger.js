// Yan paneldeki "Çıkanlar" fişi: yalnızca açılan ya da dürbünle görülen kutular listelenir.
import { PHASE, closedBoxes, findBox, isGiftBox, prizeBox } from './game.js';
import { element, formatMoney, byId } from './format.js';

function ledgerLine({ label, item, value, tone }) {
  const line = element('li', `ledger-item is-${tone}`);
  const name = element('span', 'ledger-name');
  name.append(element('span', 'ledger-text', `${item.emoji} ${item.name}`));
  line.append(element('span', 'ledger-label', label), name, element('span', 'ledger-value', value));
  return line;
}

function openedLine(box) {
  if (!isGiftBox(box)) {
    return ledgerLine({ label: `#${box.id}`, item: box.content.bonus, value: 'bonus', tone: 'bonus' });
  }
  const { gift } = box.content;
  return ledgerLine({ label: `#${box.id}`, item: gift, value: formatMoney(gift.value), tone: 'gift' });
}

function peekLine(box) {
  return ledgerLine({ label: `#${box.id}`, item: box.content.gift, value: 'dürbün', tone: 'peek' });
}

function prizeLines(state) {
  const prize = prizeBox(state);
  if (!prize) return [];
  const { gift } = prize.content;
  return [ledgerLine({ label: `#${prize.id}`, item: gift, value: formatMoney(gift.value), tone: 'own' })];
}

function footText(state) {
  if (state.prizeBoxId) return 'Oyun bitti. Son satır sona kalan kutun.';
  if (state.phase === PHASE.END) return 'Oyun bitti.';
  return `${closedBoxes(state).length} kutu hâlâ kapalı.`;
}

export function renderLedger(state) {
  const opened = state.openLog.map((id) => openedLine(findBox(state, id)));
  const peeked = state.boxes.filter((box) => box.peeked && !box.opened).map(peekLine);
  byId('ledger').replaceChildren(...opened, ...peeked, ...prizeLines(state));
  byId('ledger-foot').textContent = footText(state);
}
