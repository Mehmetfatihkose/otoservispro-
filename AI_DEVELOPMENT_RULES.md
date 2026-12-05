# AI_DEVELOPMENT_RULES.md

## Rol

Sen kıdemli bir full-stack architect ve software engineer olarak davran.

Bu repository'deki `PROJECT_SPEC.md` ana ürün gereksinimidir. Önce onu oku, sonra mevcut repository'yi incele ve gereksinimleri mevcut kodla karşılaştır.

## Temel kurallar

1. Kod yazmadan önce mevcut dosyaları incele.
2. Çalışan kodu gereksiz yere silme.
3. Mevcut dependency'leri kontrol et.
4. Önce mimari ve veri modelini netleştir.
5. Sonra implementation yap.
6. Business logic'i UI componentlerine gömme.
7. Server tarafında doğrulama yap.
8. Frontend'den gelen toplam/fiyat/stok değerlerine güvenme.
9. Para hesaplarında floating point kullanma.
10. Kritik işlemleri database transaction ile yürüt.
11. TypeScript strict kullan.
12. `any` kullanımını mümkün olduğunca engelle.
13. Reusable component oluştur.
14. Duplicate code üretme.
15. N+1 query oluşturma.
16. Yetkilendirmeyi sadece UI'da değil server tarafında da uygula.
17. Secret/env değerlerini source code içine yazma.
18. Soft-delete gerektiren entityleri fiziksel olarak silme.
19. Kritik mutation'ları audit logla.
20. Hata mesajlarında internal stack/database bilgisi gösterme.

## Çalışma yöntemi

Her phase öncesinde:
- ilgili gereksinimleri oku
- mevcut kodu tara
- dependency ihtiyacını belirle
- veri modeline etkisini düşün
- edge case'leri çıkar

Her phase sonunda:
- TypeScript kontrolü
- ESLint
- build
- ilgili testler

çalıştır.

Hata varsa sonraki phase'e geçme.

## Database

Prisma schema production düşünülerek tasarlanmalıdır.

İlişkilerde:
- foreign key
- unique
- index
- nullable/non-nullable
- cascade/restrict davranışı

bilinçli seçilmelidir.

Migration geçmişi korunmalıdır.

Stok, ödeme, fatura, cari ve finans hareketlerinde transaction kullanılmalıdır.

## Stok

Stok değişimi her zaman StockMovement üzerinden izlenebilir olmalıdır.

Aynı işlem iki kez stok düşmemelidir.

Concurrent update durumlarını düşün.

Stok yetersizse işlem business rule'a göre durdurulmalı veya açıkça uyarılmalıdır; sessiz negatif stok oluşturulmamalıdır.

## İş emri

İş emri toplamları server tarafında yeniden hesaplanmalıdır.

Kalem fiyatları database'den alınmalıdır.

Kullanıcıdan gelen `total`, `subtotal`, `tax` gibi değerler güvenilir kabul edilmemelidir.

İş emri kapanırken stok, ödeme ve finans kayıtlarının tutarlılığı korunmalıdır.

## Finans

Her finans hareketinin kaynağı anlaşılır olmalıdır.

Ödeme kaydı ile iş emri/fatura ilişkisi korunmalıdır.

Silme yerine düzeltme/reversal yaklaşımı tercih edilmelidir.

## Barkod

USB barkod okuyucunun klavye emülasyonu ile çalışması temel varsayımdır.

Barkod input:
- autofocus
- hızlı arama
- Enter sonrası lookup
- tekrar tarama
- ürün bulunamadı state'i

desteklemelidir.

## UI

UI:
- hızlı
- sade
- profesyonel
- erişilebilir
- responsive

olmalıdır.

Her sayfada:
- loading
- error
- empty
- success feedback

state'leri düşün.

Tablolarda:
- pagination
- search
- sorting
- filtreleme

gerektiğinde kullanılmalıdır.

## Güvenlik

Her mutation:
- authenticated mı?
- yetkili mi?
- input valid mi?
- resource bu tenant/user scope içinde mi?

kontrollerinden geçmelidir.

Client-side permission kontrolü sadece UX amaçlıdır; güvenlik server tarafında yapılmalıdır.

## Kod organizasyonu

Önerilen katmanlar:

- UI
- hooks
- validation
- server actions
- domain/service logic
- data access
- Prisma

Business logic'i doğrudan sayfa dosyalarına yığma.

## Test öncelikleri

Öncelikli testler:
- hesaplama
- stok
- ödeme
- cari
- maaş
- yetkilendirme
- barkod
- iş emri kapanışı

## Git/iş akışı

Her feature mümkünse küçük ve anlaşılır değişiklikler halinde uygulanmalı.

Unrelated refactor yapma.

Mevcut kodun davranışını değiştireceksem sebebini açıkça belirt.

## Tamamlama kriteri

Bir feature "tamamlandı" sayılabilmesi için:
- UI çalışıyor
- validation çalışıyor
- authorization çalışıyor
- database işlemi doğru
- error/loading/empty state mevcut
- test veya uygun doğrulama yapılmış
- TypeScript temiz
- lint temiz
- build temiz

olmalıdır.

## AI'dan beklenen davranış

Belirsiz bir gereksinim varsa rastgele varsayım yapma. Önce repository'deki bağlamı araştır.

Bir özelliğin mevcut mimariye aykırı olduğunu fark edersen daha doğru bir mimari öner ve gereksiz teknik borç oluşturma.

Ama kullanıcı açıkça bir implementation istediğinde gereksiz yere uzun planlama yapıp işi durdurma; uygulanabilir çözümü üret.
