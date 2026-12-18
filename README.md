# Sürpriz Kutular 🎁

13 kutu, 10 hediye, 3 bonus. Hediyeleri gir, kutunu seç, diğer kutuları aç, Kutu Ustası'nın tekliflerini değerlendir ve en büyük hediyeyi kazanmaya çalış.

**Oyna:** https://mertkiziloglu.github.io/surpriz-kutular/

## Nasıl oynanır?

1. Oyun başlamadan **Hazırlık** ekranında 10 hediyeyi (ad, emoji, değer) ve 3 bonusu gir. Hepsi kutulara rastgele dağıtılır; girdiklerin tarayıcıda saklanır.
2. 13 kutudan birini kendine ayır. İçinde her zaman bir hediye vardır.
3. Her turda belirtilen sayıda kutu aç (3 → 2 → 2 → 1). Bonus kutuları bu sayıya dahil değildir.
4. Her turun sonunda Kutu Ustası sana bir hediye çeki teklif eder: kabul et ya da reddedip devam et.
5. Sona iki kutu kalınca kutunu tut ya da son kutuyla değiştir.

### Bonuslar

Her bonusun etkisi hazırlık ekranında seçilir:

- 🎁 **Ekstra ödül:** Bonusu açan oyuncu onu kazanır.
- 📈 **Teklif +%50:** Sıradaki teklif %50 daha yüksek gelir.
- 🔍 **Dürbün:** Kapalı kutulardan birinin içini gösterir.

Açılmadan kalan bonuslar final öncesinde "kaçtı" olarak açılır.

## Hediyeleri düzenleme

En kolayı oyundaki ⚙️ düğmesi. Varsayılan hediyeler ve tur ayarları [`js/config.js`](js/config.js) dosyasında.

## Yerelde çalıştırma

ES modülleri kullandığı için bir yerel sunucu gerekir:

```bash
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini aç. Derleme adımı yoktur; saf HTML, CSS ve JavaScript.
