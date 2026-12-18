// Teklif, son karar ve oyun sonu pencereleri.
import { lastOtherBox, playerBox, remainingGifts } from './game.js';
import { describeResult } from './results.js';
import { formatMoney, byId, giftCard } from './format.js';

export function openModal(id) {
  const dialog = byId(id);
  if (!dialog.open) dialog.showModal();
}

export function closeModal(id) {
  const dialog = byId(id);
  if (dialog.open) dialog.close();
}

export function closeAllModals() {
  document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
}

export function showOffer(state) {
  const offer = state.currentOffer;
  const count = remainingGifts(state).length;
  const boost = byId('offer-boost');
  byId('offer-amount').textContent = formatMoney(offer.amount);
  boost.hidden = offer.boostPercent === 0;
  boost.textContent = `📈 Bonus sayesinde +%${offer.boostPercent}`;
  byId('offer-hint').textContent = `Kalan ${count} hediyenin ortalama değeri ${formatMoney(offer.average)}.`;
  openModal('offer-dialog');
}

export function showFinal(state) {
  const own = playerBox(state);
  const other = lastOtherBox(state);
  byId('final-text').textContent = `Senin kutun #${own.id}, son kutu #${other.id}. Bu iki hediyeden biri sende, diğeri onda.`;
  byId('final-gifts').replaceChildren(...remainingGifts(state).map(giftCard));
  openModal('final-dialog');
}

function bonusPrizeText(prizes) {
  const names = prizes.map((bonus) => `${bonus.emoji} ${bonus.name}`).join(', ');
  return `Bonus ödülün: ${names}`;
}

export function showEnd(state) {
  const summary = describeResult(state.result);
  const bonusLine = byId('end-bonuses');
  byId('end-emoji').textContent = summary.emoji;
  byId('end-title').textContent = summary.title;
  byId('end-prize').replaceChildren(giftCard(summary.prize));
  bonusLine.hidden = state.prizes.length === 0;
  bonusLine.textContent = bonusPrizeText(state.prizes);
  byId('end-text').textContent = summary.verdict;
  openModal('end-dialog');
}
