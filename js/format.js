// Küçük DOM ve biçimlendirme yardımcıları.
const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
});

export const formatMoney = (value) => currency.format(value);

export const byId = (id) => document.getElementById(id);

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function giftCard(item) {
  const card = element('div', 'gift-card');
  card.append(
    element('span', 'gift-card-emoji', item.emoji),
    element('span', 'gift-card-name', item.name),
    element('span', 'gift-card-value', formatMoney(item.value)),
  );
  return card;
}
