# OtoServisPro — Profesyonel Oto Servis Yönetim Sistemi

## 1. Amaç

OtoServisPro; oto tamir, bakım ve servis işletmelerinin müşteri, araç, iş emri, parça, stok, barkod, tedarikçi, personel, finans ve raporlama süreçlerini tek bir web uygulamasından yönetmesini sağlayan production-ready bir SaaS/ERP uygulamasıdır.

Bu proje basit bir CRUD veya demo değildir. Gerçek bir oto servis işletmesinin günlük operasyonlarında kullanılabilecek şekilde tasarlanmalıdır.

## 2. Ana Modüller

- Dashboard
- Müşteri yönetimi
- Araç yönetimi
- Plaka/VIN arama
- Araç servis geçmişi
- İş emri yönetimi
- Hizmet/işçilik yönetimi
- Ürün/parça yönetimi
- Stok yönetimi
- Barkod yönetimi
- USB barkod okuyucu desteği
- Tedarikçi yönetimi
- Müşteri cari hesabı
- Tedarikçi cari hesabı
- Ödeme yönetimi
- Gelir/gider yönetimi
- Personel yönetimi
- Maaş/prim/avans takibi
- Fatura/servis fişi
- PDF ve yazdırma
- Finansal raporlar
- Stok raporları
- Personel raporları
- Audit log
- Kullanıcı ve rol yönetimi
- Bildirimler
- Araç ve iş emri fotoğrafları

## 3. Teknoloji

### Frontend
- Next.js App Router
- React
- TypeScript strict
- Tailwind CSS
- shadcn/ui
- Lucide React
- React Hook Form
- Zod
- TanStack Table
- Recharts

### Backend
- Next.js Server Actions
- Next.js Route Handlers
- Server Components

Gereksiz ayrı Express backend oluşturulmayacaktır.

### Database
- PostgreSQL
- Prisma ORM

### Dosya/medya
Storage provider soyutlanmalı; ilk aşamada local development, production'da S3 uyumlu storage veya Cloudinary kullanılabilecek şekilde tasarlanmalıdır.

## 4. Roller

- SUPER_ADMIN
- ADMIN
- SERVICE_ADVISOR
- MECHANIC
- ACCOUNTANT
- VIEWER

RBAC server tarafında uygulanmalıdır.

## 5. UI/UX

Desktop-first, responsive ve sanayi ortamında hızlı kullanıma uygun olmalıdır.

Sidebar:
- Dashboard
- Araçlar
- Müşteriler
- İş Emirleri
- Stok
- Barkod
- Tedarikçiler
- Personeller
- Finans
- Faturalar
- Raporlar
- Ayarlar

Üst bar:
- Global search
- Bildirimler
- Kullanıcı menüsü

Tasarım premium SaaS/ERP hissi vermeli; gereksiz gradient, aşırı animasyon ve oyuncak görünümlü kartlar kullanılmamalıdır.

## 6. Dashboard

Gösterilecek KPI'lar:
- Bugünkü ciro
- Bu haftaki ciro
- Bu ayki ciro
- Bu ay gider
- Net kâr
- Açık iş emirleri
- Bugün gelen araçlar
- Teslim bekleyen araçlar
- Parça bekleyen araçlar
- Kritik stok
- Ödenecek maaşlar

Grafikler:
- Gelir/gider
- Net kâr
- İş emri trendi
- En çok kullanılan/satılan parçalar
- Personel performansı

## 7. Müşteri

Alanlar:
- ad
- soyad
- telefon
- e-posta
- adres
- TC/Vergi numarası
- not
- aktiflik
- oluşturulma tarihi

Bir müşterinin birden fazla aracı olabilir.

## 8. Araç

Alanlar:
- plaka
- VIN/şase
- marka
- model
- model yılı
- motor
- yakıt tipi
- vites
- renk
- kilometre
- müşteri
- not
- aktiflik

Plaka ve VIN benzersiz olmalıdır.

Araç detayında:
- araç özeti
- son servis
- toplam servis sayısı
- toplam harcama
- servis timeline
- fotoğraflar
- açık iş emirleri

## 9. İş Emri

Alanlar:
- iş emri numarası
- müşteri
- araç
- giriş tarihi
- tahmini teslim tarihi
- kilometre
- yakıt seviyesi
- müşteri şikayeti
- teşhis
- usta/personel
- öncelik
- durum
- not

Durumlar:
- WAITING
- DIAGNOSING
- IN_PROGRESS
- WAITING_PART
- COMPLETED
- DELIVERED
- CANCELLED

Öncelikler:
- LOW
- NORMAL
- HIGH
- URGENT

İş emri; hizmet, parça, işçilik, iskonto, KDV, ödeme ve bakiye içermelidir.

## 10. Hizmet ve İşçilik

Hizmet kataloğu oluşturulabilmelidir.

Örnek:
- Yağ değişimi
- Fren balatası değişimi
- Periyodik bakım
- Klima bakımı

Her satır:
- hizmet
- adet/süre
- birim fiyat
- indirim
- KDV
- toplam

## 11. Stok

Ürün alanları:
- ürün adı
- SKU
- barkod
- marka
- kategori
- birim
- alış fiyatı
- satış fiyatı
- KDV
- mevcut stok
- minimum stok
- maksimum stok
- raf
- tedarikçi
- açıklama

Stok değişimleri hareket tablosundan izlenmelidir.

Movement:
- PURCHASE
- SALE
- SERVICE_USAGE
- RETURN
- ADJUSTMENT
- DAMAGE
- TRANSFER

Stok miktarı transaction içinde güvenli şekilde güncellenmelidir.

## 12. Barkod

USB barkod okuyucu desteklenmelidir. Barkod okuyucu klavye gibi davranacağından standart input ile çalışmalıdır.

Akış:
Barkod okut → ürün bul → sepete/iş emrine ekle → fiyat getir → miktar değiştir → ödeme → stok hareketi oluştur.

Barkod etiketleri için CODE128/EAN gibi formatlar desteklenebilir.

## 13. Tedarikçi

Alanlar:
- firma adı
- yetkili
- telefon
- e-posta
- adres
- vergi numarası
- IBAN
- not

Tedarikçi cari hesabı ve ödeme geçmişi tutulmalıdır.

## 14. Personel

Alanlar:
- ad
- soyad
- telefon
- görev
- maaş
- işe giriş tarihi
- prim sistemi
- durum

Maaş hesabı:
temel maaş + prim + mesai + bonus - avans - kesinti.

## 15. Finans

Gelir:
- servis
- parça
- işçilik
- diğer

Gider:
- ürün alımı
- maaş
- kira
- elektrik
- su
- vergi
- yakıt
- diğer

Ödeme türleri:
- CASH
- CREDIT_CARD
- DEBIT_CARD
- BANK_TRANSFER
- OTHER

Her finans hareketi ilgili entity ile ilişkilendirilebilmelidir.

## 16. Cari

Müşteri ve tedarikçi cari hesapları ayrı takip edilmelidir.

Bakiye hesaplamaları server tarafında yapılmalı ve transaction kayıtları üzerinden izlenebilmelidir.

## 17. Fatura / Servis Fişi

İş emrinden PDF servis fişi/fatura üretilebilmelidir.

İçerik:
- firma
- müşteri
- araç
- plaka
- VIN
- iş emri
- hizmetler
- parçalar
- işçilik
- KDV
- indirim
- toplam
- ödenen
- kalan

Yazdırma desteği olmalıdır.

## 18. Raporlama

Finans:
- günlük/haftalık/aylık/yıllık gelir
- gider
- net kâr
- ödeme yöntemleri

Servis:
- tamamlanan işler
- iptal edilen işler
- personel bazlı işler
- marka/model dağılımı
- en çok yapılan hizmetler

Stok:
- kritik stok
- stok değeri
- en çok kullanılan ürünler
- stok hareketleri

Personel:
- iş sayısı
- prim
- maaş
- mesai

PDF/Excel/CSV export mimarisi hazırlanmalıdır.

## 19. Global Search

Aranabilir:
- plaka
- VIN
- müşteri adı
- telefon
- iş emri numarası
- barkod
- SKU
- ürün adı

## 20. Fotoğraf

Araç ve iş emrine fotoğraf eklenebilmelidir:
- araç genel
- hasar
- motor
- parça
- işlem sonrası

## 21. Teslim

Teslim sırasında:
- teslim tarihi
- teslim eden personel
- teslim alan müşteri
- ödeme durumu
- imza
- teslim notu

kaydedilmelidir.

## 22. Bildirim

Örnekler:
- kritik stok
- geciken teslim
- müşteri borcu
- ödenmemiş maaş
- yaklaşan bakım

SMS/WhatsApp entegrasyonu ileride eklenebilecek şekilde soyutlanmalıdır.

## 23. Güvenlik

- Server-side validation
- Zod
- RBAC
- Authorization
- Secure cookies
- Rate limiting
- CSRF/XSS önlemleri
- Environment variables
- Hassas verilerin client'a gönderilmemesi

## 24. Audit Log

Kritik işlemler:
- kim
- ne yaptı
- ne zaman
- hangi entity
- entity ID
- eski değer
- yeni değer
- IP

ile loglanmalıdır.

## 25. Soft Delete

Customer, Vehicle, Product, Employee, Supplier ve Service için soft delete kullanılmalıdır.

## 26. Performans

Sistem büyük veriyle çalışmalıdır:
- 10k+ müşteri
- 50k+ araç
- 100k+ iş emri
- 1M+ stok hareketi

Pagination, index, select/include optimizasyonu ve N+1 önleme uygulanmalıdır.

Önemli indexler:
- Customer.phone
- Customer.email
- Vehicle.plate
- Vehicle.vin
- Product.barcode
- Product.sku
- WorkOrder.orderNumber
- WorkOrder.status
- WorkOrder.createdAt
- StockMovement.productId
- FinancialTransaction.createdAt

## 27. MVP

İlk sürümde tamamlanması gerekenler:
1. Auth/RBAC
2. Dashboard
3. Customer
4. Vehicle
5. WorkOrder
6. Service
7. Product
8. Inventory
9. Barcode
10. Supplier
11. Employee
12. Finance
13. Payment
14. Invoice/Service receipt
15. Reports
16. Audit log

## 28. Gelecek

Mimari ileride:
- multi-tenant
- multi-branch
- online randevu
- müşteri portalı
- mobil/PWA
- WhatsApp
- SMS
- e-Fatura
- e-Arşiv
- POS
- online ödeme
- AI destekli arıza analizi

eklenmesine uygun olmalıdır.

İlk MVP gereksiz özelliklerle şişirilmemelidir.
