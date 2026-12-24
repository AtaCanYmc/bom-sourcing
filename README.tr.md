<p align="center">
  <a href="https://atacanymc.com.tr/bom-sourcing/tr/"><img src="docs/assets/social-preview.png" alt="bom-sourcing: listedeki her parça projenizdeki bir satıra dayanır" width="880" /></a>
</p>

# bom-sourcing

[![CI](https://github.com/AtaCanYmc/bom-sourcing/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/bom-sourcing/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/AtaCanYmc/bom-sourcing?include_prereleases&label=release)](https://github.com/AtaCanYmc/bom-sourcing/releases)
[![License: MIT](https://img.shields.io/github/license/AtaCanYmc/bom-sourcing)](LICENSE)

[English](README.md) | Türkçe | [Web sitesi](https://atacanymc.com.tr/bom-sourcing/tr/) | [Dokümantasyon](docs/README.md)

Donanım, IoT veya maker projenizi okuyup Malzeme Listesini (BOM) yazan ajan yeteneği. Her parça, kendisini gerektiren dosyayı ve satırı kaynak gösterir. İstediğinizde [robo-market-search](https://github.com/AtaCanYmc/robo-market-search) üzerinden canlı mağaza fiyatlarını, stokları ve kargoyu da karşılaştırır.

- **İzlenebilir**: her öğe `path:line` kanıtı taşır. İkili şemalarda sayfa ve bileşen referansı kullanılır.
- **Bilinmeyeni gizlemez**: çelişen adetler açıklamasıyla birlikte `null` olur. Eksik değerler doğrulanmak üzere işaretlenir.
- **Elektriksel kısıtlara uyar**: yalnızca SPI destekleyen bir ekran, I2C ekranın ucuz alternatifi olarak önerilmez.
- **Önce çevrimdışı**: BOM çıkarımı ağ kullanmaz. Canlı mod yalnızca bileşen arama terimlerini gönderir.

## Bölümler

- [Hızlı Başlangıç](#hızlı-başlangıç)
- [Örnek Çıktı](#örnek-çıktı)
- [Nasıl Çalışır](#nasıl-çalışır)
- [BOM Öğe Sözleşmesi](#bom-öğe-sözleşmesi)
- [Canlı Tedarik](#canlı-tedarik)
- [Depo Yapısı](#depo-yapısı)
- [Doğrulama](#doğrulama)
- [Sıkça Sorulan Sorular](#sıkça-sorulan-sorular)
- [Proje](#proje)

## Hızlı Başlangıç

[Skills CLI](https://skills.sh) ile kurun. Tüm projelerde kullanmak için `-g` ekleyin.

```bash
npx skills add AtaCanYmc/bom-sourcing
```

Ya da bir Claude Code oturumu içinden eklenti olarak kurun:

```text
/plugin marketplace add AtaCanYmc/bom-sourcing
/plugin install bom-sourcing@bom-sourcing
```

Ardından ajanınızı bir donanım projesinde açıp şunu isteyin:

```text
Bu projeden çevrimdışı BOM çıkar. JSON da ekle.
```

[Başlangıç rehberi](docs/getting-started.md) (İngilizce) sembolik bağ ile kurulumu, Cursor, Antigravity ve Gemini CLI manifestlerini, canlı tedarik kurulumunu ve sorun gidermeyi anlatır.

## Örnek Çıktı

ESP32 tabanlı bir hava durumu düğümü için [tests/fixtures/offline-hardware.json](tests/fixtures/offline-hardware.json) dosyasının kısaltılmış ve çevrilmiş hali:

| Parça | Adet | Durum | Kanıt | Not |
| :--- | :---: | :--- | :--- | :--- |
| ESP32-WROOM-32 Development Board | 1 | `confirmed` | `README.md:12`, `platformio.ini:4` | Pin sayısını ve USB port tipini doğrulayın. |
| BME280 I2C 3.3V Sensor Module | 1 | `confirmed` | `src/main.cpp:18-24` | Yerine BMP280 kullanmayın. Nem sensörü yoktur. |
| 5V USB Cable and Jumper Wires | `null` | `inferred_required` | `README.md:12`, `src/main.cpp:18` | Bağlantılardan çıkarıldı. Konnektörü ve uzunluğu doğrulayın. |

## Nasıl Çalışır

Çıkarım ve canlı katalog sorguları ayrı aşamalardır. İkinci aşama yalnızca siz istediğinizde çalışır.

![BOM Tedarik İş Akışı Mimarisi](assets/workflow-architecture.tr.svg)

## BOM Öğe Sözleşmesi

Çevrimdışı ve canlı çıktıda her öğe aynı on alanı taşır. Enum değerlerinin tanımları [docs/bom-contract.md](docs/bom-contract.md) dosyasında, makine tarafından okunabilir sürüm [schemas/bom-output.schema.json](schemas/bom-output.schema.json) dosyasındadır.

| Alan | Tür | Sözleşme |
| :--- | :--- | :--- |
| `raw_name` | String | Projede geçen tam ifade veya çıkarımla eklenen öğeler için etiketli eksik işlev tanımı. |
| `canonical_name` | String | Zorunlu teknik kısıtları koruyan aranabilir standart bileşen adı. |
| `quantity` | Integer veya `null` | Biliniyorsa pozitif tam sayı, bilinmiyorsa `null`. Tahminler `notes` alanında açıklanmalıdır. |
| `status` | Enum | `confirmed`, `inferred_required` veya `optional_or_assumed` değerlerinden biri. |
| `source_files` | String Dizisi | Proje göreceli `path:line` aralıkları veya ikili dosyalar için sayfa ve özellik tanımlayıcıları. |
| `constraints` | Object | Elektriksel, protokol, güç, boyutsal, konnektör ve form faktörü gereksinimleri. |
| `search_queries` | String Dizisi | Parça kodları, modül varyantları ve Türkçe veya İngilizce adları içeren alternatif arama terimleri. |
| `match_confidence` | Enum | `exact`, `partial`, `ambiguous` veya `unmatched` değerlerinden biri. |
| `stock_status` | Enum | `in_stock`, `low_stock`, `out_of_stock` veya `unknown` değerlerinden biri. |
| `notes` | String | Varsayımlar, çelişkiler, doğrulama ihtiyaçları, uyumluluk ve stok uyarıları. |

## Canlı Tedarik

[robo-market-search](https://github.com/AtaCanYmc/robo-market-search) aracını kurun, ardından ajanınıza teslimat yerini, para birimini ve adedi verin:

```text
Bu BOM için canlı tedarik yap. Teslimat Ankara, fiyatlar TRY, 2 cihaza yetecek kadar.
Tek mağaza ile bölünmüş siparişi kargo dahil karşılaştır.
```

Yetenek, herhangi bir arayüzü çağırmadan önce kurulu sürümü denetler:

| Arayüz | Keşif | Temel İşlemler |
| :--- | :--- | :--- |
| CLI (`robo-search`) | `robo-search --help` | `robo-search search "<query>"`, `robo-search cart "<item1>" "<item2>"` |
| Python SDK (`robo_market_search`) | `from robo_market_search import Client` | `Client().search(query, limit_per_store=5)`, `Client().cart_search(queries=queries, limit_per_store=5)` |
| MCP Sunucusu (`robo-mcp`) | Kayıtlı araç şemalarını denetle | Aktif sunucu derlemesinin sunduğu arama ve sepet araçları |
| REST API | Çalışan sunucunun `/docs` veya OpenAPI şemasını denetle | `GET /api/v1/search?q=...`, `POST /api/v1/cart/optimize` |

Sonuç bir karşılaştırmadır, sipariş değildir. Aday kontrolleri ve sepet kuralları için [docs/live-sourcing.md](docs/live-sourcing.md) dosyasına bakın.

## Depo Yapısı

| Yol | İçerik |
| :--- | :--- |
| [bom-sourcing/](bom-sourcing/README.md) | Kurulabilir yetenek: `SKILL.md` ve arayüz referansı. |
| [docs/](docs/README.md) | Rehberler, referans sayfaları ve statik web sitesi. |
| [schemas/](schemas/bom-output.schema.json) | BOM çıktısı için JSON Şeması. |
| [scripts/](scripts/) | Bağımlılıksız BOM ve dokümantasyon doğrulayıcıları. |
| [tests/fixtures/](tests/fixtures/) | Çevrimdışı, çelişen adet ve uyumsuz varyant örnekleri. |
| [assets/](assets/) | Logo ve iş akışı diyagramları. |

Claude Code, Cursor, Antigravity ve Gemini CLI manifestleri depo kökünde, `.claude-plugin/` ve `.cursor-plugin/` klasörlerindedir.

## Doğrulama

İki komut da yalnızca Python standart kütüphanesini kullanır ve CI içinde çalışır:

```bash
python3 scripts/validate_bom.py tests/fixtures/*.json
python3 scripts/check_docs.py
```

Bir ajanın ürettiği JSON çıktısını denetlemek için kendi dosyanızı `validate_bom.py` betiğine verin.

## Sıkça Sorulan Sorular

#### Canlı tedarik proje kaynak dosyalarını veya kimlik bilgilerini yükler mi?

Yetenek, ajana yalnızca bileşen arama terimlerini göndermesini söyler. Proje dosyaları, gizli anahtarlar, kimlik bilgileri ve ilgisiz kodlar yerel ortamda kalmalıdır. Çevrimdışı mod hiçbir katalog aracını çağırmaz.

#### Katalog optimizasyon sonuçları neden doğrulanır?

Optimizasyon aracı elektriksel olarak uyumsuz bir varyant seçebilir, güncel olmayan kargo varsayımları kullanabilir veya tekrar eden adetleri hatalı işleyebilir. Yetenek, bir plan önermeden önce bu çıktıyı projenin kısıtlarına göre denetlenecek kanıt olarak ele alır.

#### Bu yeteneği kapalı veya ticari depolarda kullanabilir miyim?

Evet. MIT Lisansı atıf koşuluyla özel, kurum içi ve ticari kullanıma izin verir.

## Proje

- [Katkı rehberi](CONTRIBUTING.md)
- [Güvenlik politikası](SECURITY.md)
- [Yol haritası](ROADMAP.md)
- [Değişiklik günlüğü](CHANGELOG.md)
- [MIT Lisansı](LICENSE)
