// Hazırlık ekranında girilen hediye ve bonusların doğrulanması ve saklanması.
import {
  DEFAULT_GIFTS,
  DEFAULT_BONUSES,
  BONUS_EFFECTS,
  GIFT_COUNT,
  BONUS_COUNT,
  BIG_GIFT_COUNT,
} from './config.js';

const STORAGE_KEY = 'surpriz-kutular:ayarlar:v1';
const EFFECT_IDS = new Set(BONUS_EFFECTS.map((effect) => effect.id));

export function defaultSettings() {
  return {
    gifts: DEFAULT_GIFTS.map((gift) => ({ ...gift })),
    bonuses: DEFAULT_BONUSES.map((bonus) => ({ ...bonus })),
  };
}

const isPositiveValue = (value) => Number.isInteger(value) && value > 0;
const hasName = (item) => typeof item?.name === 'string' && item.name.trim() !== '';
const isValidGift = (gift) => hasName(gift) && isPositiveValue(gift.value);
const isValidBonus = (bonus) => hasName(bonus) && EFFECT_IDS.has(bonus.effect);

function hasExpectedShape(data) {
  if (!Array.isArray(data?.gifts)) return false;
  if (!Array.isArray(data.bonuses)) return false;
  return data.gifts.length === GIFT_COUNT && data.bonuses.length === BONUS_COUNT;
}

function isValidSettings(data) {
  if (!hasExpectedShape(data)) return false;
  return data.gifts.every(isValidGift) && data.bonuses.every(isValidBonus);
}

export function findSetupError(settings) {
  const items = [...settings.gifts, ...settings.bonuses];
  if (!items.every(hasName)) return 'Tüm hediyelerin ve bonusların bir adı olmalı.';
  if (!settings.gifts.every((gift) => isPositiveValue(gift.value))) {
    return 'Hediye değerleri 0’dan büyük tam sayı olmalı.';
  }
  return '';
}

export function hasSavedSettings() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadSettings() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return isValidSettings(data) ? data : defaultSettings();
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Gizli sekme gibi durumlarda kaydetmeden devam edilir.
  }
}

function bigThreshold(gifts) {
  const values = gifts.map((gift) => gift.value).sort((a, b) => b - a);
  return values[Math.min(BIG_GIFT_COUNT, values.length) - 1];
}

// Oyunun kullanacağı katalog: her öğeye kimlik, hediyelere "büyük ödül" işareti eklenir.
export function prepareCatalog(settings) {
  const threshold = bigThreshold(settings.gifts);
  return {
    gifts: settings.gifts.map((gift, index) => ({ ...gift, id: `g${index}`, big: gift.value >= threshold })),
    bonuses: settings.bonuses.map((bonus, index) => ({ ...bonus, id: `b${index}` })),
  };
}
