// Oyun kuralları: DOM'a dokunmayan saf durum mantığı.
import { ROUND_QUOTAS, OFFER_FACTORS, BOOST_STEP } from './config.js';

export const PHASE = Object.freeze({
  PICK: 'pick',
  OPEN: 'open',
  OFFER: 'offer',
  FINAL: 'final',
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

function createBox(id) {
  return { id, content: null, opened: false, peeked: false, missed: false };
}

// catalog: settings.prepareCatalog() çıktısı ({ gifts, bonuses }).
export function createGame(catalog) {
  const total = catalog.gifts.length + catalog.bonuses.length;
  return {
    catalog,
    boxes: Array.from({ length: total }, (_, index) => createBox(index + 1)),
    phase: PHASE.PICK,
    playerBoxId: null,
    round: 0,
    openedInRound: 0,
    boost: 1,
    offers: [],
    prizes: [],
    openLog: [],
    currentOffer: null,
    lastPeek: null,
    result: null,
    revealAll: false,
  };
}

const asGift = (gift) => ({ kind: 'gift', gift });
const asBonus = (bonus) => ({ kind: 'bonus', bonus });

export const isGiftBox = (box) => box.content?.kind === 'gift';
export const isBigGift = (gift) => gift.big;
export const contentItem = (content) => content.gift ?? content.bonus;
export const isPlayerBox = (state, box) => box.id === state.playerBoxId;
export const findBox = (state, boxId) => state.boxes.find((box) => box.id === boxId);
export const playerBox = (state) => findBox(state, state.playerBoxId);
export const totalRounds = () => ROUND_QUOTAS.length;
export const quotaLeft = (state) => ROUND_QUOTAS[state.round] - state.openedInRound;

// Oyuncunun kutusu her zaman bir hediye içerir; bonuslar diğer kutulara rastgele saklanır.
export function pickBox(state, box) {
  const { gifts, bonuses } = state.catalog;
  const [playerGift, ...otherGifts] = shuffle(gifts);
  const others = shuffle([...otherGifts.map(asGift), ...bonuses.map(asBonus)]);
  state.boxes.forEach((item) => {
    item.content = item === box ? asGift(playerGift) : others.pop();
  });
  state.playerBoxId = box.id;
  state.phase = PHASE.OPEN;
}

export function closedOtherBoxes(state) {
  return state.boxes.filter((box) => !box.opened && !isPlayerBox(state, box));
}

export const lastOtherBox = (state) => closedOtherBoxes(state)[0];

export function canOpen(state, box) {
  if (state.phase !== PHASE.OPEN) return false;
  return !box.opened && !isPlayerBox(state, box);
}

export function remainingGifts(state) {
  return state.boxes
    .filter((box) => isGiftBox(box) && !box.opened)
    .map((box) => box.content.gift);
}

// Teklifi iki anlamlı basamağa yuvarlar (7 → 7, 1219 → 1200, 25400 → 25000).
function roundOffer(amount) {
  const digits = String(Math.round(amount)).length;
  const step = 10 ** Math.max(0, digits - 2);
  return Math.max(1, Math.round(amount / step) * step);
}

export function computeOffer(state) {
  const values = remainingGifts(state).map((gift) => gift.value);
  const best = Math.max(...values);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const raw = average * OFFER_FACTORS[state.round] * state.boost;
  return {
    amount: Math.min(roundOffer(Math.min(raw, best)), best),
    boostPercent: Math.round((state.boost - 1) * 100),
  };
}

function peekRandomBox(state) {
  const candidates = closedOtherBoxes(state).filter((box) => isGiftBox(box) && !box.peeked);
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

function countGiftOpen(state) {
  state.openedInRound += 1;
  if (quotaLeft(state) > 0) return;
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
  state.result = {
    type: 'deal',
    amount: state.currentOffer.amount,
    gift: playerBox(state).content.gift,
  };
  state.phase = PHASE.END;
}

// Açılmadan kalan bonus kutuları finalden önce "kaçırıldı" olarak açılır.
function enterFinal(state) {
  closedOtherBoxes(state)
    .filter((box) => !isGiftBox(box))
    .forEach((box) => {
      box.opened = true;
      box.missed = true;
    });
  state.phase = PHASE.FINAL;
}

export function rejectOffer(state) {
  state.offers.push(state.currentOffer.amount);
  state.currentOffer = null;
  state.round += 1;
  state.openedInRound = 0;
  if (state.round < totalRounds()) {
    state.phase = PHASE.OPEN;
    return;
  }
  enterFinal(state);
}

// Son kutu finalde açılır; seçilmeyen diğer kutular sürpriz olarak kapalı kalır.
function settleFinal(state, swapped) {
  const own = playerBox(state);
  const other = lastOtherBox(state);
  const [kept, given] = swapped ? [other, own] : [own, other];
  other.opened = true;
  state.openLog.push(other.id);
  state.result = { type: 'box', gift: kept.content.gift, otherGift: given.content.gift, swapped };
  state.phase = PHASE.END;
}

export const keepOwnBox = (state) => settleFinal(state, false);
export const swapBox = (state) => settleFinal(state, true);

// Oyun bitince isteğe bağlı olarak tüm kutuların içi gösterilir.
export function revealEverything(state) {
  state.revealAll = true;
}
