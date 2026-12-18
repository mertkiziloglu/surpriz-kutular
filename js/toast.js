// Bir kutu açıldığında ortada beliren bilgi kartı.
import { isBigGift, isGiftBox } from './game.js';
import { element, formatMoney, byId } from './format.js';

const VISIBLE_MS = 1600;
let hideTimer = 0;

function giftView(box) {
  const { gift } = box.content;
  return {
    emoji: gift.emoji,
    title: `Kutu #${box.id}: ${gift.name}`,
    text: formatMoney(gift.value),
    tone: isBigGift(gift) ? 'bad' : 'good',
  };
}

function peekText(peeked) {
  if (!peeked) return 'Dürbünle bakılacak yeni kutu kalmadı.';
  const { gift } = peeked.content;
  return `Dürbünle baktın: Kutu #${peeked.id} içinde ${gift.emoji} ${gift.name} var!`;
}

const BONUS_TEXTS = {
  prize: () => 'Bu ödül artık senin! Oyun sonunda kazancına eklenecek.',
  boost: () => 'Kutu Ustası’nın sıradaki teklifi %50 daha yüksek olacak!',
  peek: (state) => peekText(state.lastPeek),
};

function bonusView(state, box) {
  const { bonus } = box.content;
  return {
    emoji: bonus.emoji,
    title: `BONUS! ${bonus.name}`,
    text: BONUS_TEXTS[bonus.effect](state),
    tone: 'bonus',
  };
}

export function showRevealToast(state, box) {
  const view = isGiftBox(box) ? giftView(box) : bonusView(state, box);
  const toast = byId('toast');
  toast.replaceChildren(
    element('span', 'toast-emoji', view.emoji),
    element('strong', 'toast-title', view.title),
    element('span', 'toast-text', view.text),
  );
  toast.dataset.tone = view.tone;
  toast.classList.add('is-visible');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => toast.classList.remove('is-visible'), VISIBLE_MS);
}
