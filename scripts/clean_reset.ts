import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function cleanReset() {
  console.log('--- TÜM ÖRNEK VERİLER SIFIRLANIYOR (CLEAN RESET) ---');

  // 1. Transactional & Sub Tables
  console.log('1. Bildirimler ve loglar temizleniyor...');
  await prisma.notification.deleteMany({});
  await prisma.auditLog.deleteMany({});

  console.log('2. Faturalar ve ödemeler temizleniyor...');
  await prisma.invoiceItem.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.payment.deleteMany({});

  console.log('3. İş emirleri ve kalemler temizleniyor...');
  await prisma.workOrderItem.deleteMany({});
  await prisma.workOrder.deleteMany({});

  console.log('4. Stok hareketleri ve ürünler temizleniyor...');
  await prisma.stockMovement.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.productCategory.deleteMany({});

  console.log('5. Araçlar ve müşteri hareketleri temizleniyor...');
  await prisma.vehiclePhoto.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.customerTransaction.deleteMany({});
  await prisma.customer.deleteMany({});

  console.log('6. Tedarikçiler temizleniyor...');
  await prisma.supplierTransaction.deleteMany({});
  await prisma.supplier.deleteMany({});

  console.log('7. Personel bordro ve kayıtları temizleniyor...');
  await prisma.employeeAdvance.deleteMany({});
  await prisma.employeeBonus.deleteMany({});
  await prisma.employeeSalary.deleteMany({});
  await prisma.employee.deleteMany({});

  console.log('8. Kasa ve finansal işlemler temizleniyor...');
  await prisma.financialTransaction.deleteMany({});

  console.log('9. Hizmet kataloğu temizleniyor...');
  await prisma.service.deleteMany({});

  console.log('10. Kullanıcılar temizleniyor (Admin hariç)...');
  await prisma.user.deleteMany({
    where: {
      email: {
        not: 'admin@otoservispro.com',
      },
    },
  });

  // Ensure Admin User Exists with Admin123!
  const passwordHash = await bcrypt.hash('Admin123!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@otoservispro.com' },
    update: {
      name: 'Yönetici (Admin)',
      role: UserRole.SUPER_ADMIN,
      password: passwordHash,
      isActive: true,
    },
    create: {
      email: 'admin@otoservispro.com',
      name: 'Yönetici (Admin)',
      role: UserRole.SUPER_ADMIN,
      password: passwordHash,
      isActive: true,
    },
  });

  // Default Essential Settings
  const defaultSettings = [
    { key: 'company_name', value: 'OtoServisPro Oto Bakım & Servis', type: 'string' },
    { key: 'company_phone', value: '0212 555 0123', type: 'string' },
    { key: 'company_email', value: 'iletisim@otoservispro.com', type: 'string' },
    { key: 'company_address', value: 'Sanayi Sitesi, No:1', type: 'string' },
    { key: 'company_tax_office', value: 'Merkez V.D.', type: 'string' },
    { key: 'company_tax_number', value: '1234567890', type: 'string' },
    { key: 'company_iban', value: 'TR00 0000 0000 0000 0000 0000 00', type: 'string' },
    { key: 'tax_rate_default', value: '20', type: 'number' },
    { key: 'currency_symbol', value: '₺', type: 'string' },
  ];

  for (const s of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  console.log('✅ TÜM ÖRNEK VERİLER BAŞARIYLA SIFIRLANDI!');
  console.log('Yönetici Girişi: admin@otoservispro.com / Admin123!');
}

cleanReset()
  .catch((e) => {
    console.error('Hata:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
