// Yan paneldeki "Çıkanlar" fişi: yalnızca açılan ya da dürbünle görülen kutular listelenir.
import { PHASE, closedOtherBoxes, findBox, isGiftBox, playerBox } from './game.js';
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

function ownLines(state) {
  if (state.phase !== PHASE.END) return [];
  const own = playerBox(state);
  const { gift } = own.content;
  return [ledgerLine({ label: `#${own.id}`, item: gift, value: formatMoney(gift.value), tone: 'own' })];
}

function footText(state) {
  if (state.phase === PHASE.END) return 'Oyun bitti. Son satır ilk seçtiğin kutu.';
  const closed = state.phase === PHASE.PICK ? state.boxes.length : closedOtherBoxes(state).length;
  return `${closed} kutu hâlâ kapalı.`;
}

export function renderLedger(state) {
  const opened = state.openLog.map((id) => openedLine(findBox(state, id)));
  const peeked = state.boxes.filter((box) => box.peeked && !box.opened).map(peekLine);
  byId('ledger').replaceChildren(...opened, ...peeked, ...ownLines(state));
  byId('ledger-foot').textContent = footText(state);
}
