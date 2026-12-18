// Oyun sonu özeti: kazanılan ödül ve kararın değerlendirmesi.
import { formatMoney } from './format.js';

const giftText = (gift) => `${gift.emoji} ${gift.name} (${formatMoney(gift.value)})`;

function describeDeal({ amount, gift }) {
  const won = amount >= gift.value;
  const verdict = won ? 'Teklifi kabul etmek kazandırdı!' : 'Biraz daha cesur olabilirdin!';
  return {
    emoji: won ? '🤝' : '😅',
    title: won ? 'Harika bir anlaşma!' : 'Anlaşma yapıldı!',
    prize: { emoji: '🎫', name: 'Hediye Çeki', value: amount },
    verdict: `Kutunda ${giftText(gift)} vardı. ${verdict}`,
  };
}

function describeBox({ gift, otherGift, swapped }) {
  const won = gift.value >= otherGift.value;
  const choice = swapped ? 'Kutunu değiştirdin.' : 'Kutuna sadık kaldın.';
  return {
    emoji: won ? '🏆' : '🎁',
    title: won ? 'Büyük hediye senin!' : 'Hediyen seni bekliyor!',
    prize: gift,
    verdict: `${choice} Diğer kutuda ${giftText(otherGift)} vardı.`,
  };
}

export function describeResult(result) {
  return result.type === 'deal' ? describeDeal(result) : describeBox(result);
}
