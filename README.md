# Sürpriz Kutular 🎁

13 kutu, 10 hediye, 3 bonus. Hediyeleri gir, kutunu seç, diğer kutuları aç, Kutu Ustası'nın tekliflerini tart ve en büyük hediyeyi kazanmaya çalış. Neyin nerede olduğunu yalnızca açılan kutular söyler.

**Oyna:** https://mertkiziloglu.github.io/surpriz-kutular/

## Nasıl oynanır?

1. **Hediye listesi**ne 10 hediyeyi (ad, emoji, değer) ve 3 bonusu gir. Hepsi kutulara rastgele dağıtılır; liste tarayıcıda saklanır. İlk açılışta liste kendiliğinden açılır.
2. 13 kutudan birini kendine ayır. İçinde her zaman bir hediye vardır.
3. Her turda belirtilen sayıda kutu aç (3, 2, 2, 1). Bonus kutuları bu sayıya dahil değildir.
4. Her turun sonunda Kutu Ustası bir hediye çeki teklif eder: kabul et ya da reddedip devam et.
5. Sona iki kutu kalınca kutunu tut ya da son kutuyla değiştir.

Ödül listesi oyun sırasında görünmez. Sağdaki fişte yalnızca açılan kutular ("Çıkanlar") listelenir. Oyun bitince açılmamış kutular kapalı kalır; istersen "Tüm kutuları aç" ile hepsini görebilirsin.

### Bonuslar

Her bonusun etkisi hediye listesinde seçilir:

- **Ekstra ödül:** Bonusu açan oyuncu onu kazanır.
- **Teklif +%50:** Sıradaki teklif %50 daha yüksek gelir.
- **Dürbün:** Kapalı kutulardan birinin içini gösterir.

Açılmadan kalan bonuslar final öncesinde "kaçan bonus" olarak kapanır.

## Hediyeleri düzenleme

Oyundaki **Hediye listesi** düğmesini kullan (oyuncu görmesin, kaydedince yeni oyun başlar). Örnek liste ve tur ayarları [`js/config.js`](js/config.js) dosyasında.

## Yerelde çalıştırma

ES modülleri kullandığı için bir yerel sunucu gerekir:

```bash
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini aç. Derleme adımı yoktur; saf HTML, CSS ve JavaScript.
