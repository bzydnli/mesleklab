# MeslekLab

Mesleki ve teknik eğitim için geliştirilen etkileşimli sanal laboratuvar platformu. Öğrencilerin teknik kavramları deney, problem çözme ve uygulamalı görevler aracılığıyla öğrenmesini amaçlar.

**[Uygulamayı keşfet](https://bzydnli.github.io/mesleklab/)**

## Aktif laboratuvarlar

| Laboratuvar | Öğrenme deneyimi |
| --- | --- |
| Algoritma | Bir teslimat robotunun adımlarını tasarlama; sıralama, karar verme, tekrar ve problem çözme. |
| Programlama | Dijital Ürün Stüdyosu'nda gerçek JavaScript koduyla bir bilet uygulaması geliştirme ve test etme. |
| Ağ | Sanal ağ cihazlarını bağlama, IP ve ağ geçidi ayarlarını yapılandırma, ping ile bağlantıyı kontrol etme ve serbest ağ kurma. |

## Geliştirme kapsamı

Platformun mevcut sürümü Bilişim Teknolojileri ve Elektrik-Elektronik alanları için modüler bir laboratuvar yapısı sunmaktadır.

- **Bilişim Teknolojileri:** Yapay zekâ ve makine öğrenmesi, bilgisayar donanımı.
- **Elektrik-Elektronik:** Temel devreler, ölçü aletleri, elektronik elemanlar, osiloskop, sensörler, mikrodenetleyici, PLC ve otomasyon.

Bu başlıklar planlanan modüllerdir; etkileşimli simülasyonları henüz tamamlanmamıştır.

## Öğrenme yaklaşımı

Laboratuvarlar, kavramı tanımadan uygulamaya ve sonucu değerlendirmeye uzanan bir öğrenme akışı üzerine kuruludur. Öğrenci bir problemi ele alır, sistem üzerinde değişiklik yapar, sonucu gözlemler ve çözümünü geliştirir.

## Teknik yapı

React, TypeScript, Vite ve React Router ile geliştirilen uygulama, ortak arayüz bileşenleri ve merkezi laboratuvar tanımları kullanır. Bu yapı yeni modüllerin mevcut gezinme ve görsel tasarım sistemine eklenmesini kolaylaştırır.

| Dizin / dosya | İşlev |
| --- | --- |
| `src/components/` | Ortak arayüz ve etkileşimli laboratuvar bileşenleri |
| `src/data/labs.ts` | Alanlar, laboratuvarlar ve öğrenme hedefleri |
| `src/pages/` | Ana sayfa, alan ve laboratuvar ekranları |
| `src/App.tsx` | Sayfa yönlendirme |
| `src/types.ts` | Veri tipleri |

## Yerel geliştirme

Node.js kurulu bir ortamda:

```bash
npm install
npm run dev
```

Üretim derlemesi:

```bash
npm run build
```

## Yayınlama

Uygulama, GitHub Actions ile derlenerek GitHub Pages üzerinden yayınlanır. Vite taban yolu `/mesleklab/` olarak yapılandırılmıştır.
