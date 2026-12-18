// Oyun sonu özeti: kazanılan ödül ve kararın değerlendirmesi.
import { formatMoney } from './format.js';

const TITLES = {
  deal: { win: 'Harika bir pazarlık!', lose: 'Anlaşma yapıldı' },
  box: { win: 'Büyük hediye senin!', lose: 'Hediyen seni bekliyor' },
};

const giftText = (gift) => `${gift.emoji} ${gift.name} (${formatMoney(gift.value)})`;
const titleFor = (type, won) => TITLES[type][won ? 'win' : 'lose'];

function describeDeal({ amount, average }) {
  const won = amount >= average;
  const side = won ? 'üstündeydi' : 'altındaydı';
  return {
    title: titleFor('deal', won),
    prize: { emoji: '🎫', name: 'Hediye çeki', value: amount },
    verdict: `Teklif, kapalı kutulardaki hediyelerin ortalamasının (${formatMoney(Math.round(average))}) ${side}.`,
  };
}

function describeBox({ gift, bestOffer }) {
  const note = gift.value >= bestOffer
    ? 'Teklifleri reddetmek kazandırdı.'
    : `Reddettiğin en yüksek teklif ${formatMoney(bestOffer)} idi.`;
  return {
    title: titleFor('box', gift.big),
    prize: gift,
    verdict: `Sona kalan kutudan ${giftText(gift)} çıktı. ${note}`,
  };
}

export function describeResult(result) {
  return result.type === 'deal' ? describeDeal(result) : describeBox(result);
}
