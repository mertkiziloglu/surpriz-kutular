// Oyun kuralları: DOM'a dokunmayan saf durum mantığı.
// Oyuncu baştan kutu seçmez; kutular açıldıkça sona kalan hediye kutusu onun olur.
import { ROUND_QUOTAS, OFFER_FACTORS, BOOST_STEP } from './config.js';

export const PHASE = Object.freeze({
  OPEN: 'open',
  OFFER: 'offer',
  LAST: 'last',
  END: 'end',
});

export function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const asGift = (gift) => ({ kind: 'gift', gift });
const asBonus = (bonus) => ({ kind: 'bonus', bonus });

function createBox(content, index) {
  return { id: index + 1, content, opened: false, peeked: false, missed: false };
}

// catalog: settings.prepareCatalog() çıktısı. Hediyeler ve bonuslar kutulara rastgele dağıtılır.
export function createGame(catalog) {
  const contents = shuffle([...catalog.gifts.map(asGift), ...catalog.bonuses.map(asBonus)]);
  return {
    catalog,
    boxes: contents.map(createBox),
    phase: PHASE.OPEN,
    round: 0,
    openedInRound: 0,
    boost: 1,
    offers: [],
    prizes: [],
    openLog: [],
    currentOffer: null,
    lastPeek: null,
    prizeBoxId: null,
    result: null,
    revealAll: false,
  };
}

export const isGiftBox = (box) => box.content.kind === 'gift';
export const isBigGift = (gift) => gift.big;
export const contentItem = (content) => content.gift ?? content.bonus;
export const findBox = (state, boxId) => state.boxes.find((box) => box.id === boxId);
export const prizeBox = (state) => findBox(state, state.prizeBoxId);
export const totalRounds = () => ROUND_QUOTAS.length;
export const isLastRound = (state) => state.round === ROUND_QUOTAS.length - 1;
export const quotaLeft = (state) => ROUND_QUOTAS[state.round] - state.openedInRound;

export function closedBoxes(state) {
  return state.boxes.filter((box) => !box.opened);
}

export function canOpen(state, box) {
  return state.phase === PHASE.OPEN && !box.opened;
}

export function remainingGifts(state) {
  return closedBoxes(state)
    .filter(isGiftBox)
    .map((box) => box.content.gift);
}

const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

// Teklifi iki anlamlı basamağa yuvarlar (7 → 7, 1219 → 1200, 25400 → 25000).
function roundOffer(amount) {
  const digits = String(Math.round(amount)).length;
  const step = 10 ** Math.max(0, digits - 2);
  return Math.max(1, Math.round(amount / step) * step);
}

export function computeOffer(state) {
  const values = remainingGifts(state).map((gift) => gift.value);
  const best = Math.max(...values);
  const raw = average(values) * OFFER_FACTORS[state.round] * state.boost;
  return {
    amount: Math.min(roundOffer(Math.min(raw, best)), best),
    boostPercent: Math.round((state.boost - 1) * 100),
  };
}

function peekRandomBox(state) {
  const candidates = closedBoxes(state).filter((box) => isGiftBox(box) && !box.peeked);
  const [target] = shuffle(candidates);
  if (target) target.peeked = true;
  return target ?? null;
}

const BONUS_EFFECTS = {
  prize: (state, bonus) => {
    state.prizes.push(bonus);
  },
  boost: (state) => {
    state.boost += BOOST_STEP;
  },
  peek: (state) => {
    state.lastPeek = peekRandomBox(state);
  },
};

// Son turda teklif gelmez: tur bitince kalan son hediye kutusu oyuncunun olur.
function countGiftOpen(state) {
  state.openedInRound += 1;
  if (quotaLeft(state) > 0) return;
  if (isLastRound(state)) {
    state.phase = PHASE.LAST;
    return;
  }
  state.currentOffer = computeOffer(state);
  state.boost = 1;
  state.phase = PHASE.OFFER;
}

// Bonus kutuları turun açma hakkından düşmez.
export function openBox(state, box) {
  box.opened = true;
  state.openLog.push(box.id);
  state.lastPeek = null;
  if (isGiftBox(box)) {
    countGiftOpen(state);
    return;
  }
  const { bonus } = box.content;
  BONUS_EFFECTS[bonus.effect](state, bonus);
}

export function acceptOffer(state) {
  const values = remainingGifts(state).map((gift) => gift.value);
  state.result = { type: 'deal', amount: state.currentOffer.amount, average: average(values) };
  state.phase = PHASE.END;
}

export function rejectOffer(state) {
  state.offers.push(state.currentOffer.amount);
  state.currentOffer = null;
  state.round += 1;
  state.openedInRound = 0;
  state.phase = PHASE.OPEN;
}

function markMissed(box) {
  box.opened = true;
  box.missed = true;
}

// Açılmadan kalan bonuslar kaçar; sona kalan hediye kutusu açılır ve oyuncunun olur.
export function claimLastBox(state) {
  const closed = closedBoxes(state);
  closed.filter((box) => !isGiftBox(box)).forEach(markMissed);
  const prize = closed.find(isGiftBox);
  prize.opened = true;
  state.prizeBoxId = prize.id;
  state.result = { type: 'box', gift: prize.content.gift, bestOffer: Math.max(0, ...state.offers) };
  state.phase = PHASE.END;
}

// Oyun bitince isteğe bağlı olarak tüm kutuların içi gösterilir.
export function revealEverything(state) {
  state.revealAll = true;
}
