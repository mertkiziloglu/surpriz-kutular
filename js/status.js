// Üstteki durum kartı: tur bilgisi, bonus rozetleri ve reddedilen teklifler.
import { PHASE, quotaLeft, totalRounds } from './game.js';
import { describeResult } from './results.js';
import { element, formatMoney, byId } from './format.js';

const ACTION_LABELS = {
  [PHASE.OFFER]: 'Teklifi Gör',
  [PHASE.FINAL]: 'Son Kararı Ver',
  [PHASE.END]: 'Tekrar Oyna',
};

function openStatus(state) {
  const left = quotaLeft(state);
  const boostNote = state.boost > 1 ? ' 📈 Sıradaki teklif bonuslu!' : '';
  return {
    eyebrow: `Tur ${state.round + 1} / ${totalRounds()}`,
    title: `${left} kutu daha aç`,
    text: `Bonus kutuları bu sayıya dahil değil.${boostNote}`,
  };
}

const STATUS_BUILDERS = {
  [PHASE.PICK]: (state) => ({
    eyebrow: 'Başlangıç',
    title: 'Kutunu seç',
    text: `${state.boxes.length} kutudan birini kendine ayır. İçindeki hediye oyunun sonunda senin olabilir.`,
  }),
  [PHASE.OPEN]: openStatus,
  [PHASE.OFFER]: () => ({
    eyebrow: 'Telefon çalıyor',
    title: 'Kutu Ustası arıyor…',
    text: 'Teklifi dinle, sonra kararını ver.',
  }),
  [PHASE.FINAL]: () => ({
    eyebrow: 'Son karar',
    title: 'İki kutu kaldı',
    text: 'Kutunu tut ya da son kalan kutuyla değiştir.',
  }),
  [PHASE.END]: (state) => ({
    eyebrow: 'Oyun bitti',
    title: describeResult(state.result).title,
    text: 'Tüm kutuların içi göründü. Bir tur daha?',
  }),
};

function bonusState(state, bonus) {
  const box = state.boxes.find((item) => item.content?.bonus?.id === bonus.id);
  if (box?.opened) return box.missed ? 'missed' : 'found';
  return state.phase === PHASE.END ? 'missed' : 'hidden';
}

function bonusChip(state, bonus) {
  const status = bonusState(state, bonus);
  const labels = {
    hidden: '❔ Gizli bonus',
    found: `${bonus.emoji} ${bonus.name}`,
    missed: `${bonus.emoji} ${bonus.name} · kaçtı`,
  };
  return element('span', `bonus-chip is-${status}`, labels[status]);
}

function renderMeta(state) {
  const chips = state.catalog.bonuses.map((bonus) => bonusChip(state, bonus));
  byId('bonus-tray').replaceChildren(...chips);
  const offers = state.offers.map((amount) => element('span', 'offer-chip', formatMoney(amount)));
  byId('offer-history').replaceChildren(...offers);
}

export function renderStatus(state) {
  const status = STATUS_BUILDERS[state.phase](state);
  byId('status-eyebrow').textContent = status.eyebrow;
  byId('status-title').textContent = status.title;
  byId('status-text').textContent = status.text;
  const action = byId('btn-action');
  const label = ACTION_LABELS[state.phase];
  action.hidden = !label;
  action.textContent = label ?? '';
  renderMeta(state);
}
