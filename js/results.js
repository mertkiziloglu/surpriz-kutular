// Oyun sonu özeti: kazanılan ödül ve kararın değerlendirmesi.
import { formatMoney } from './format.js';

const TITLES = {
  deal: { win: 'Harika bir pazarlık!', lose: 'Anlaşma yapıldı' },
  box: { win: 'Büyük hediye senin!', lose: 'Hediyen seni bekliyor' },
};

const giftText = (gift) => `${gift.emoji} ${gift.name} (${formatMoney(gift.value)})`;
const titleFor = (type, won) => TITLES[type][won ? 'win' : 'lose'];

function describeDeal({ amount, gift }) {
  const won = amount >= gift.value;
  const advice = won ? 'Teklifi kabul etmek kazandırdı.' : 'Biraz daha cesur olabilirdin.';
  return {
    title: titleFor('deal', won),
    prize: { emoji: '🎫', name: 'Hediye çeki', value: amount },
    verdict: `Kutunda ${giftText(gift)} vardı. ${advice}`,
  };
}

function describeBox({ gift, otherGift, swapped }) {
  const choice = swapped ? 'Kutunu değiştirdin.' : 'Kutuna sadık kaldın.';
  return {
    title: titleFor('box', gift.value >= otherGift.value),
    prize: gift,
    verdict: `${choice} Diğer kutuda ${giftText(otherGift)} vardı.`,
  };
}

export function describeResult(result) {
  return result.type === 'deal' ? describeDeal(result) : describeBox(result);
}
