// Oyun alanının başlığı ile yan paneldeki bonus ve teklif listeleri.
import { PHASE, quotaLeft, totalRounds } from './game.js';
import { describeResult } from './results.js';
import { element, formatMoney, byId } from './format.js';

const ACTION_LABELS = {
  [PHASE.OFFER]: 'Teklifi gör',
  [PHASE.FINAL]: 'Son kararı ver',
  [PHASE.END]: 'Tekrar oyna',
};

function openStatus(state) {
  const boostNote = state.boost > 1 ? ' Sıradaki teklif bonuslu.' : '';
  return {
    title: `${quotaLeft(state)} kutu daha aç`,
    text: `Tur ${state.round + 1} / ${totalRounds()}. Bonus kutuları bu sayıya dahil değil.${boostNote}`,
  };
}

const STATUS_BUILDERS = {
  [PHASE.PICK]: (state) => ({
    title: 'Kutunu seç',
    text: `${state.boxes.length} kutudan biri senin olsun. İçindeki hediye oyunun sonunda seni bekliyor.`,
  }),
  [PHASE.OPEN]: openStatus,
  [PHASE.OFFER]: () => ({
    title: 'Telefon çalıyor',
    text: 'Kutu Ustası bir teklifle arıyor. Dinle, sonra kararını ver.',
  }),
  [PHASE.FINAL]: () => ({
    title: 'İki kutu kaldı',
    text: 'Kutunu tut ya da son kalan kutuyla değiştir.',
  }),
  [PHASE.END]: (state) => ({
    title: describeResult(state.result).title,
    text: state.revealAll ? 'Tüm kutuların içi göründü. Bir tur daha?' : 'Açılmayan kutular sürpriz olarak kaldı. Bir tur daha?',
  }),
};

function bonusState(state, bonus) {
  const box = state.boxes.find((item) => item.content?.bonus?.id === bonus.id);
  if (box?.opened) return box.missed ? 'missed' : 'found';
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
