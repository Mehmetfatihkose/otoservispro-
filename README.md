# OtoServisPro

Profesyonel oto servis yönetim sistemi.

## Proje

OtoServisPro; oto tamir/bakım işletmelerinin müşteri, araç, iş emri, stok, barkod, tedarikçi, personel ve finans süreçlerini tek panelden yönetmesini amaçlar.

## Dokümantasyon

Bu repository'de dört ana doküman vardır:

- `PROJECT_SPEC.md` — ürün gereksinimleri ve kapsam
- `AI_DEVELOPMENT_RULES.md` — AI coding agent geliştirme kuralları
- `DATABASE_SCHEMA.md` — veri modeli ve ilişkiler
- `README.md` — proje başlangıç ve genel bilgiler

## Önerilen stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- PostgreSQL
- Prisma
- Zod
- React Hook Form
- TanStack Table
- Recharts

## Başlangıç

### 1. Repository'yi incele

AI coding agent önce mevcut dosyaları ve `package.json` dosyasını incelemelidir.

### 2. Environment

`.env.example` dosyasını `.env` olarak kopyala ve gerekli değerleri gir.

Minimum:

```env
DATABASE_URL=
AUTH_SECRET=
NEXT_PUBLIC_APP_URL=
```

### 3. Dependency kurulumu

Projenin package manager'ına göre:

```bash
npm install
```

veya:

```bash
pnpm install
```

### 4. Prisma

```bash
npx prisma generate
npx prisma migrate dev
```

Seed varsa:

```bash
npx prisma db seed
```

### 5. Development

```bash
npm run dev
```

## Önerilen geliştirme sırası

1. Repository analizi
2. Prisma schema
3. Migration
4. Authentication
5. RBAC
6. Dashboard shell
7. Customers
8. Vehicles
9. Services
10. Work Orders
11. Products
12. Stock movements
13. Barcode
14. Suppliers
15. Employees
16. Finance
17. Payments
18. Invoices/PDF
19. Reports
20. Notifications
21. Audit log
22. Tests
23. Performance/security review

## Production hedefi

Uygulama production ortamına alınmadan önce:

```bash
npm run lint
npm run build
```

başarılı olmalıdır.

Ayrıca kritik business logic test edilmelidir.

## Önemli

Bu repository'nin ana referansı `PROJECT_SPEC.md` dosyasıdır.

AI coding agent projeyi geliştirirken `AI_DEVELOPMENT_RULES.md` kurallarına uymalı ve veri modeli için `DATABASE_SCHEMA.md` dosyasını referans almalıdır.

İlk hedef MVP'nin tamamlanmasıdır. Gelecekte multi-tenant, WhatsApp, SMS, e-Fatura, online randevu, mobil uygulama ve AI özellikleri eklenebilir.
