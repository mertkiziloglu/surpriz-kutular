// Hazırlık ekranındaki form: satırları oluşturur ve girilen değerleri okur.
import { BONUS_EFFECTS, DEFAULT_GIFT_EMOJI, DEFAULT_BONUS_EMOJI } from './config.js';
import { element, byId } from './format.js';

function createInput(attributes) {
  const input = document.createElement('input');
  Object.entries(attributes).forEach(([name, value]) => input.setAttribute(name, value));
  return input;
}

function emojiInput(item, label) {
  return createInput({ class: 'setup-emoji', name: 'emoji', value: item.emoji, maxlength: '8', 'aria-label': label });
}

function nameInput(item, label) {
  return createInput({ class: 'setup-name', name: 'name', value: item.name, maxlength: '40', placeholder: 'Ad', 'aria-label': label });
}

function valueInput(gift, label) {
  return createInput({
    class: 'setup-value',
    name: 'value',
    type: 'number',
    min: '1',
    step: '1',
    inputmode: 'numeric',
    value: String(gift.value),
    'aria-label': label,
  });
}

function effectSelect(bonus, label) {
  const select = element('select', 'setup-effect');
  select.name = 'effect';
  select.setAttribute('aria-label', label);
  const options = BONUS_EFFECTS.map((effect) => new Option(effect.label, effect.id, false, effect.id === bonus.effect));
  select.append(...options);
  return select;
}

function buildRow(kind, order, fields) {
  const row = element('div', `setup-row setup-row-${kind}`);
  row.append(element('span', 'setup-index', String(order)), ...fields);
  return row;
}

function giftRow(gift, index) {
  const label = `${index + 1}. hediyenin`;
  return buildRow('gift', index + 1, [
    emojiInput(gift, `${label} emojisi`),
    nameInput(gift, `${label} adı`),
    valueInput(gift, `${label} değeri (₺)`),
  ]);
}

function bonusRow(bonus, index) {
  const label = `${index + 1}. bonusun`;
  return buildRow('bonus', index + 1, [
    emojiInput(bonus, `${label} emojisi`),
    nameInput(bonus, `${label} adı`),
    effectSelect(bonus, `${label} etkisi`),
  ]);
}

export function fillSetupForm(settings) {
  byId('setup-gifts').replaceChildren(...settings.gifts.map(giftRow));
  byId('setup-bonuses').replaceChildren(...settings.bonuses.map(bonusRow));
  showSetupError('');
}

export function showSetupError(message) {
  byId('setup-error').textContent = message;
}

const rowsOf = (id) => [...byId(id).querySelectorAll('.setup-row')];
const fieldValue = (row, name) => row.querySelector(`[name="${name}"]`).value.trim();

function readGiftRow(row) {
  return {
    emoji: fieldValue(row, 'emoji') || DEFAULT_GIFT_EMOJI,
    name: fieldValue(row, 'name'),
    value: Number(fieldValue(row, 'value')),
  };
}

function readBonusRow(row) {
  return {
    emoji: fieldValue(row, 'emoji') || DEFAULT_BONUS_EMOJI,
    name: fieldValue(row, 'name'),
    effect: fieldValue(row, 'effect'),
  };
}

export function readSetupForm() {
  return {
    gifts: rowsOf('setup-gifts').map(readGiftRow),
    bonuses: rowsOf('setup-bonuses').map(readBonusRow),
  };
}
