// Teklif, oyun sonu ve yardım pencereleri.
import { closedBoxes } from './game.js';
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
  const boost = byId('offer-boost');
  byId('offer-round').textContent = String(state.round + 1);
  byId('offer-amount').textContent = formatMoney(offer.amount);
  boost.hidden = offer.boostPercent === 0;
  boost.textContent = `Bonus sayesinde +%${offer.boostPercent}`;
  byId('offer-hint').textContent = `Kabul edersen oyun biter ve bu çek senin olur. ${closedBoxes(state).length} kutu hâlâ kapalı.`;
  openModal('offer-dialog');
}

function bonusPrizeText(prizes) {
  const names = prizes.map((bonus) => `${bonus.emoji} ${bonus.name}`).join(', ');
  return `Bonus ödülün: ${names}`;
}

export function showEnd(state) {
  const summary = describeResult(state.result);
  const bonusLine = byId('end-bonuses');
  byId('end-title').textContent = summary.title;
  byId('end-prize').replaceChildren(giftCard(summary.prize));
  bonusLine.hidden = state.prizes.length === 0;
  bonusLine.textContent = bonusPrizeText(state.prizes);
  byId('end-text').textContent = summary.verdict;
  byId('btn-reveal').hidden = state.revealAll;
  openModal('end-dialog');
}
