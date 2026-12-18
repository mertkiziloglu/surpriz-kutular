// Oyun alanının başlığı ile yan paneldeki bonus ve teklif listeleri.
import { PHASE, isLastRound, quotaLeft, totalRounds } from './game.js';
import { describeResult } from './results.js';
import { element, formatMoney, byId } from './format.js';

const ACTION_LABELS = {
  [PHASE.OFFER]: 'Teklifi gör',
  [PHASE.END]: 'Tekrar oyna',
};

function roundText(state) {
  if (isLastRound(state)) return 'Son tur. Açmadığın son hediye kutusu senin olacak.';
  return `Tur ${state.round + 1} / ${totalRounds()}. Sona kalan kutu senin olacak.`;
}

function openStatus(state) {
  const boostNote = state.boost > 1 ? ' Sıradaki teklif bonuslu.' : '';
  return {
    title: `${quotaLeft(state)} kutu daha aç`,
    text: `${roundText(state)} Bonus kutuları bu sayıya dahil değil.${boostNote}`,
  };
}

const STATUS_BUILDERS = {
  [PHASE.OPEN]: openStatus,
  [PHASE.OFFER]: () => ({
    title: 'Telefon çalıyor',
    text: 'Kutu Ustası bir teklifle arıyor. Dinle, sonra kararını ver.',
  }),
  [PHASE.LAST]: () => ({
    title: 'Son kutu senin',
    text: 'Sona kalan kutu açılıyor.',
  }),
  [PHASE.END]: (state) => ({
    title: describeResult(state.result).title,
    text: state.revealAll ? 'Tüm kutuların içi göründü. Bir tur daha?' : 'Açılmayan kutular sürpriz olarak kaldı. Bir tur daha?',
  }),
};

function bonusState(state, bonus) {
  const box = state.boxes.find((item) => item.content.bonus?.id === bonus.id);
  if (box.opened) return box.missed ? 'missed' : 'found';
  return state.phase === PHASE.END ? 'missed' : 'hidden';
}

function bonusItem(state, bonus) {
  const status = bonusState(state, bonus);
  const labels = {
    hidden: 'Gizli bonus',
    found: `${bonus.emoji} ${bonus.name}`,
    missed: 'Kaçan bonus',
  };
  return element('li', `bonus-item is-${status}`, labels[status]);
}

function renderSideLists(state) {
  byId('bonus-list').replaceChildren(...state.catalog.bonuses.map((bonus) => bonusItem(state, bonus)));
  const offers = state.offers.map((amount) => element('li', 'offer-item', formatMoney(amount)));
  byId('offer-list').replaceChildren(...offers);
}

export function renderStatus(state) {
  const status = STATUS_BUILDERS[state.phase](state);
  byId('status-title').textContent = status.title;
  byId('status-text').textContent = status.text;
  const action = byId('btn-action');
  const label = ACTION_LABELS[state.phase];
  action.hidden = !label;
  action.textContent = label ?? '';
  renderSideLists(state);
}
