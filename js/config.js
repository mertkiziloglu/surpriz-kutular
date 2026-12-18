// Oyun ayarları. Hediyeler ve bonuslar oyun öncesi "Hazırlık" ekranından da girilebilir;
// buradakiler ilk açılıştaki varsayılan değerlerdir.

export const GIFT_COUNT = 10;
export const BONUS_COUNT = 3;

export const DEFAULT_GIFTS = [
  { emoji: '🍫', name: 'Çikolata Kutusu', value: 50 },
  { emoji: '☕', name: 'Kahve Kuponu', value: 100 },
  { emoji: '🧸', name: 'Peluş Ayı', value: 150 },
  { emoji: '📚', name: 'Kitap Seti', value: 250 },
  { emoji: '💐', name: 'Çiçek Buketi', value: 400 },
  { emoji: '🎟️', name: 'Konser Bileti', value: 1000 },
  { emoji: '🎧', name: 'Kablosuz Kulaklık', value: 1500 },
  { emoji: '🎮', name: 'Oyun Konsolu', value: 2500 },
  { emoji: '⌚', name: 'Akıllı Saat', value: 5000 },
  { emoji: '🏝️', name: 'Tatil Paketi', value: 25000 },
];

export const DEFAULT_BONUSES = [
  { emoji: '🍬', name: 'Sürpriz Şeker Paketi', effect: 'prize' },
  { emoji: '📈', name: 'Teklif Yükseltici', effect: 'boost' },
  { emoji: '🔍', name: 'Dürbün', effect: 'peek' },
];

// Bir bonus kutusu açıldığında olabilecekler.
export const BONUS_EFFECTS = [
  { id: 'prize', label: 'Ekstra ödül: oyuncu kazanır' },
  { id: 'boost', label: 'Teklif +%50' },
  { id: 'peek', label: 'Dürbün: bir kutunun içini gösterir' },
];

export const DEFAULT_GIFT_EMOJI = '🎁';
export const DEFAULT_BONUS_EMOJI = '⭐';

// Her turda açılacak hediye kutusu sayısı. Bonus kutuları bu sayıya dahil değil.
// Toplam, hediye sayısının 1 eksiği olmalı: sona kalan tek hediye kutusu oyuncunun olur.
export const ROUND_QUOTAS = [3, 3, 2, 1];

// Teklif = kapalı kutulardaki hediyelerin ortalama değeri × turun katsayısı.
// Son turdan sonra teklif gelmez, bu yüzden tur sayısından bir eksik katsayı vardır.
export const OFFER_FACTORS = [0.35, 0.55, 0.8];

// "Teklif +%50" bonusunun her biri teklifi bu kadar artırır.
export const BOOST_STEP = 0.5;

// En değerli bu kadar hediye "büyük ödül" sayılır (panoda ve açılışta vurgulanır).
export const BIG_GIFT_COUNT = 3;
