# DATABASE_SCHEMA.md

## Amaç

Bu belge PostgreSQL + Prisma veri modelinin referansıdır. İsimler örnek/öneri niteliğindedir; implementation sırasında mevcut repository standartlarıyla uyumlu hale getirilebilir.

## Core

### User
- id
- email
- passwordHash / externalAuthId
- name
- roleId
- isActive
- createdAt
- updatedAt

### Role
- id
- name
- permissions

### Permission
- id
- key
- description

## Customer

Alanlar:
- id
- firstName
- lastName
- phone
- email
- address
- taxNumber
- nationalId (gerekiyorsa; gereksiz tutulmamalı)
- notes
- isActive
- createdAt
- updatedAt
- deletedAt

İlişkiler:
- Customer 1:N Vehicle
- Customer 1:N Payment
- Customer 1:N CustomerTransaction
- Customer 1:N WorkOrder

Index:
- phone
- email

## Vehicle

Alanlar:
- id
- customerId
- plate
- vin
- brand
- model
- modelYear
- engine
- fuelType
- transmission
- color
- mileage
- notes
- isActive
- createdAt
- updatedAt
- deletedAt

Unique:
- plate
- vin

İlişkiler:
- Vehicle N:1 Customer
- Vehicle 1:N WorkOrder
- Vehicle 1:N VehiclePhoto

## WorkOrder

Alanlar:
- id
- orderNumber
- customerId
- vehicleId
- assignedEmployeeId
- status
- priority
- entryDate
- estimatedDeliveryDate
- deliveredAt
- mileage
- fuelLevel
- customerComplaint
- diagnosis
- notes
- subtotal
- discount
- tax
- total
- paidAmount
- balance
- createdById
- createdAt
- updatedAt

Index:
- orderNumber
- status
- createdAt
- vehicleId
- customerId

## WorkOrderItem

Alanlar:
- id
- workOrderId
- type
- productId nullable
- serviceId nullable
- description
- quantity
- unitPrice
- discount
- taxRate
- total

Type:
- PRODUCT
- SERVICE
- LABOR

## Service

Alanlar:
- id
- name
- description
- defaultPrice
- taxRate
- isActive
- deletedAt

## Product

Alanlar:
- id
- name
- sku
- barcode
- brand
- categoryId
- supplierId nullable
- unit
- purchasePrice
- salePrice
- taxRate
- currentStock
- minStock
- maxStock
- shelf
- description
- isActive
- deletedAt
- createdAt
- updatedAt

Unique:
- sku
- barcode

Index:
- sku
- barcode
- categoryId
- supplierId

## ProductCategory

- id
- name
- description
- createdAt
- updatedAt

## StockMovement

Alanlar:
- id
- productId
- type
- quantity
- unitCost
- referenceType
- referenceId
- note
- createdById
- createdAt

Type:
- PURCHASE
- SALE
- SERVICE_USAGE
- RETURN
- ADJUSTMENT
- DAMAGE
- TRANSFER

Index:
- productId
- createdAt
- referenceType
- referenceId

## Supplier

- id
- companyName
- contactName
- phone
- email
- address
- taxNumber
- iban
- notes
- isActive
- deletedAt
- createdAt
- updatedAt

## SupplierTransaction

- id
- supplierId
- type
- amount
- description
- referenceType
- referenceId
- createdAt

Type:
- DEBIT
- CREDIT

## Employee

- id
- userId nullable
- firstName
- lastName
- phone
- position
- baseSalary
- hireDate
- isActive
- createdAt
- updatedAt
- deletedAt

## EmployeeSalary

- id
- employeeId
- periodStart
- periodEnd
- baseSalary
- overtime
- bonus
- commission
- advance
- deduction
- netAmount
- paidAt
- status
- createdAt

## EmployeeBonus

- id
- employeeId
- amount
- reason
- createdAt

## EmployeeAdvance

- id
- employeeId
- amount
- reason
- date
- createdAt

## FinancialTransaction

- id
- type
- category
- amount
- paymentMethod
- description
- referenceType
- referenceId
- createdById
- createdAt

Type:
- INCOME
- EXPENSE

PaymentMethod:
- CASH
- CREDIT_CARD
- DEBIT_CARD
- BANK_TRANSFER
- OTHER

Index:
- createdAt
- type
- category
- paymentMethod

## Payment

- id
- customerId
- workOrderId nullable
- invoiceId nullable
- amount
- paymentMethod
- note
- receivedById
- createdAt

## Invoice

- id
- invoiceNumber
- customerId
- vehicleId nullable
- workOrderId nullable
- status
- subtotal
- discount
- tax
- total
- issuedAt
- dueAt
- createdAt

## InvoiceItem

- id
- invoiceId
- productId nullable
- serviceId nullable
- description
- quantity
- unitPrice
- taxRate
- discount
- total

## CustomerTransaction

- id
- customerId
- type
- amount
- description
- referenceType
- referenceId
- createdAt

Type:
- DEBIT
- CREDIT

## VehiclePhoto

- id
- vehicleId
- url
- storageKey
- caption
- createdAt

## WorkOrderPhoto

- id
- workOrderId
- url
- storageKey
- caption
- createdAt

## Notification

- id
- userId nullable
- type
- title
- message
- readAt
- createdAt

## AuditLog

- id
- userId nullable
- action
- entity
- entityId
- oldValue JSON
- newValue JSON
- ipAddress
- userAgent
- createdAt

Index:
- entity/entityId
- userId
- createdAt

## Settings

- id
- key
- value
- type
- updatedAt

## Veri bütünlüğü

- Para alanlarında Decimal kullan.
- Plaka/VIN/SKU/barkod unique olmalı.
- Stok ve finans mutation'ları transaction içinde yapılmalı.
- Soft-delete kullanılan entityler listelerde filtrelenmeli.
- Foreign key davranışları bilinçli seçilmeli.
- AuditLog append-only olmalı.
