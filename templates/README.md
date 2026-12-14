# Anonim demo şablonları

Müşteriye "yeni demo hazırlamadan" gönderilecek, hiçbir müşteriye ait bilgi taşımayan hazır tasarımlar.
Her klasör tek başına yayınlanabilir statik site (`tadilat/` hariç build gerekir). Yeni repoya klasörün **içeriğini** kopyalayın.

| Klasör | Sektör | Not |
|---|---|---|
| `mimarlik/` | İç mimarlık / mimarlık | Scroll filmi + 3D "Mekânını tasarla" |
| `mutfak-mobilya/` | Mutfak, banyo, mobilya | Scroll filmi + mutfak planlayıcı (WhatsApp) |
| `tadilat/` | Tadilat, boya, mantolama | Astro (TR + EN): `npm ci && npm run build`, çıktı `dist/`. Önce/sonra karşılaştırma ve scroll filmi |
| `insaat/` | İnşaat / gayrimenkul projesi | Next.js, 3D bina (kat seçimi, kat planı, ödeme planı, randevu). `NEXT_PUBLIC_BASE_PATH=/repo-adı npm run build` → `out/` |
| `celik-yapi/` | Çelik merdiven / çelik yapı | 4 sayfa: ana sayfa, çelik yapı, çatılar, mühendislik + merdiven tasarlayıcı |

Önizleme: `python3 -m http.server 5540` (klasörün içinde).

## Anonimleştirme
- Marka "Örnek …", telefon `0000 000 00 00`, e-posta `info@ornek.com`, WhatsApp `900000000000`, adres/şehir yer tutucu.
- Instagram/Facebook bağlantıları, kurucu adları, referans müşteri listesi, canonical/og:url/JSON-LD, sitemap, KVKK, hakkımızda ve katalog çıkarıldı.
- Logolar nötr yer tutucu ile değiştirildi (`favicon.svg`, `#mark`).
- Müşterilerin **gerçek proje fotoğrafları silindi**; yerlerine film kareleri / 3D render geldi. Yapay zekâ üretimi ve render görseller kaldı.

## Müşteriye uyarlarken
1. Marka adı, logo (`#mark` / `favicon.svg`), telefon, WhatsApp (`js/site.js` / `js/plan.js` / `js/configurator.js` içindeki numara), e-posta.
2. `<meta>` açıklamaları, canonical/og:image (`og.jpg` bilerek eklenmedi).
3. Örnek görselleri müşterinin işleriyle değiştirin.

## Mimarlık: pürüzsüz film
`mimarlik/` açılış filmi dört foto yerine 71 karelik bir diziyi oynatır (`img/film/seq/`). Kareler dört anahtar karenin arasından
`python3 mimarlik/tools/film_frames.py` ile üretilir: eskiz→doku silmesi, mobilyaların nesne nesne belirmesi (zeminden yukarı),
ışıkların sırayla yanması. Bu hesaplanmış bir geçiştir; gerçek kamera hareketi için Higgsfield gibi bir video modeliyle ara videolar üretilip kare dizisine çevrilebilir.
