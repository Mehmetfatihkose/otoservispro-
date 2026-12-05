import { PrismaClient, UserRole, FuelType, TransmissionType, WorkOrderStatus, Priority, ItemType, StockMovementType, TransactionType, SalaryStatus, FinanceType, PaymentMethod, InvoiceStatus, NotificationType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding OtoServisPro database...');

  // 1. Settings
  const defaultSettings = [
    { key: 'company_name', value: 'OtoServisPro Oto Bakım & Servis Hizmetleri Ltd. Şti.', type: 'string' },
    { key: 'company_phone', value: '0212 555 0123', type: 'string' },
    { key: 'company_email', value: 'iletisim@otoservispro.com', type: 'string' },
    { key: 'company_address', value: 'İkitelli OSB, Dolapdere Sanayi Sitesi 12. Ada No:45 Başakşehir / İstanbul', type: 'string' },
    { key: 'company_tax_office', value: 'İkitelli Vergi Dairesi', type: 'string' },
    { key: 'company_tax_number', value: '6450123890', type: 'string' },
    { key: 'company_iban', value: 'TR33 0006 2000 0001 2345 6789 01', type: 'string' },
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

  // 2. Users
  const passwordHash = await bcrypt.hash('password123', 10);

  const usersData = [
    { email: 'admin@otoservispro.com', name: 'Mustafa Kaya (Yönetici)', role: UserRole.SUPER_ADMIN },
    { email: 'danisman@otoservispro.com', name: 'Ali Yılmaz (Servis Danışmanı)', role: UserRole.SERVICE_ADVISOR },
    { email: 'usta.ahmet@otoservispro.com', name: 'Ahmet Demir Usta', role: UserRole.MECHANIC },
    { email: 'usta.mehmet@otoservispro.com', name: 'Mehmet Öztürk Usta', role: UserRole.MECHANIC },
    { email: 'muhasebe@otoservispro.com', name: 'Fatma Şahin (Ön Muhasebe)', role: UserRole.ACCOUNTANT },
    { email: 'izleyici@otoservispro.com', name: 'Kemal Aksoy (İzleyici)', role: UserRole.VIEWER },
  ];

  const createdUsers: Record<string, any> = {};
  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, password: passwordHash },
      create: { email: u.email, name: u.name, role: u.role, password: passwordHash },
    });
    createdUsers[u.email] = user;
  }

  // 3. Employees
  const employeeData = [
    {
      userId: createdUsers['usta.ahmet@otoservispro.com'].id,
      firstName: 'Ahmet',
      lastName: 'Demir',
      phone: '0532 111 2233',
      position: 'Baş Mekanik Ustası',
      baseSalary: 45000,
      commissionRate: 5,
    },
    {
      userId: createdUsers['usta.mehmet@otoservispro.com'].id,
      firstName: 'Mehmet',
      lastName: 'Öztürk',
      phone: '0533 222 3344',
      position: 'Elektrik & Diyagnoz Ustası',
      baseSalary: 42000,
      commissionRate: 4,
    },
    {
      userId: createdUsers['danisman@otoservispro.com'].id,
      firstName: 'Ali',
      lastName: 'Yılmaz',
      phone: '0535 333 4455',
      position: 'Servis Danışmanı & Kabul',
      baseSalary: 35000,
      commissionRate: 2,
    },
    {
      userId: createdUsers['muhasebe@otoservispro.com'].id,
      firstName: 'Fatma',
      lastName: 'Şahin',
      phone: '0536 444 5566',
      position: 'Muhasebe & Finans Uzmanı',
      baseSalary: 38000,
      commissionRate: 0,
    },
    {
      firstName: 'Can',
      lastName: 'Yıldız',
      phone: '0537 555 6677',
      position: 'Motor & Şanzıman Ustası',
      baseSalary: 40000,
      commissionRate: 5,
    },
  ];

  const createdEmployees: any[] = [];
  for (const emp of employeeData) {
    const existing = await prisma.employee.findFirst({ where: { phone: emp.phone } });
    if (existing) {
      createdEmployees.push(existing);
    } else {
      const created = await prisma.employee.create({ data: emp });
      createdEmployees.push(created);
    }
  }

  // 4. Product Categories
  const categories = [
    { name: 'Motor Yağları ve Sıvılar', description: 'Sentetik motor yağları, antifriz, fren ve direksiyon hidrolikleri' },
    { name: 'Filtreler', description: 'Yağ, hava, polen ve yakıt filtreleri' },
    { name: 'Fren Sistemi', description: 'Ön ve arka fren balataları, diskler, kaliperler' },
    { name: 'Ateşleme & Yakıt', description: 'Bujiler, bobinler, enjektör parçaları' },
    { name: 'Süspansiyon & Direksiyon', description: 'Amortisörler, rot başları, salıncaklar, z-rotlar' },
    { name: 'Debriyaj & Şanzıman', description: 'Baskı balata setleri, volan, debriyaj bilyaları' },
    { name: 'Elektrik & Aydınlatma', description: 'Aküler, ampuller, sensörler, marş motorları' },
  ];

  const createdCategories: Record<string, any> = {};
  for (const cat of categories) {
    const record = await prisma.productCategory.upsert({
      where: { name: cat.name },
      update: { description: cat.description },
      create: cat,
    });
    createdCategories[cat.name] = record;
  }

  // 5. Suppliers
  const suppliers = [
    {
      companyName: 'Özler Otomotiv Yedek Parça A.Ş.',
      contactName: 'Selim Özler',
      phone: '0212 671 1020',
      email: 'siparis@ozleroto.com',
      address: 'İkitelli OSB Demirciler Sanayi Sitesi No:18 İstanbul',
      taxNumber: '6850239401',
      taxOffice: 'İkitelli',
      iban: 'TR44 0001 5001 5800 7301 2948 11',
      balance: 14500,
    },
    {
      companyName: 'Castrol Madeni Yağlar Dağıtım',
      contactName: 'Murat Aydın',
      phone: '0216 450 8899',
      email: 'istanbul.bolge@castrolbayi.com',
      address: 'Dudullu Organize Sanayi Bölgesi 2. Cadde No:8 Ümraniye / İstanbul',
      taxNumber: '2100458920',
      taxOffice: 'Sarıgazi',
      iban: 'TR12 0006 2000 4500 0012 3456 78',
      balance: 8200,
    },
    {
      companyName: 'Bosch Car Parts Toptan Dağıtım',
      contactName: 'Erkan Çetin',
      phone: '0212 485 3040',
      email: 'info@boschtoptan.com',
      address: 'Güngören Bağcılar Sanayi Sitesi 14. Blok No:22 İstanbul',
      taxNumber: '1900384729',
      taxOffice: 'Güneşli',
      iban: 'TR78 0006 4000 0011 2233 4455 66',
      balance: 0,
    },
  ];

  const createdSuppliers: Record<string, any> = {};
  for (const s of suppliers) {
    const existing = await prisma.supplier.findFirst({ where: { phone: s.phone } });
    if (existing) {
      createdSuppliers[s.companyName] = existing;
    } else {
      const created = await prisma.supplier.create({ data: s });
      createdSuppliers[s.companyName] = created;
    }
  }

  // 6. Products
  const products = [
    {
      name: 'Castrol Edge 5W-30 LL Motor Yağı 4L',
      sku: 'OIL-CAS-5W30-4L',
      barcode: '8690123456011',
      brand: 'Castrol',
      categoryName: 'Motor Yağları ve Sıvılar',
      supplierName: 'Castrol Madeni Yağlar Dağıtım',
      unit: 'ADET',
      purchasePrice: 1100,
      salePrice: 1650,
      taxRate: 20,
      currentStock: 24,
      minStock: 8,
      shelf: 'A-01-01',
      description: 'Tam sentetik LongLife motor yağı. VW 504 00/507 00, BMW LL-04 onaylı.',
    },
    {
      name: 'Castrol Magnatec 5W-40 4L',
      sku: 'OIL-CAS-5W40-4L',
      barcode: '8690123456028',
      brand: 'Castrol',
      categoryName: 'Motor Yağları ve Sıvılar',
      supplierName: 'Castrol Madeni Yağlar Dağıtım',
      unit: 'ADET',
      purchasePrice: 950,
      salePrice: 1450,
      taxRate: 20,
      currentStock: 18,
      minStock: 6,
      shelf: 'A-01-02',
      description: 'Stop-start teknolojili benzin ve dizel araçlar için motor yağı.',
    },
    {
      name: 'Bosch Yağ Filtresi F026407005 (VAG Grubu)',
      sku: 'FLT-BSH-OIL-005',
      barcode: '4047024316001',
      brand: 'Bosch',
      categoryName: 'Filtreler',
      supplierName: 'Bosch Car Parts Toptan Dağıtım',
      unit: 'ADET',
      purchasePrice: 180,
      salePrice: 320,
      taxRate: 20,
      currentStock: 15,
      minStock: 5,
      shelf: 'B-02-04',
      description: 'Volkswagen Golf, Passat, Seat Leon 1.6/2.0 TDI uyumlu yağ filtresi.',
    },
    {
      name: 'Mann Hava Filtresi C25115 (Renault/Dacia)',
      sku: 'FLT-MAN-AIR-115',
      barcode: '4011558021151',
      brand: 'Mann Filter',
      categoryName: 'Filtreler',
      supplierName: 'Özler Otomotiv Yedek Parça A.Ş.',
      unit: 'ADET',
      purchasePrice: 220,
      salePrice: 390,
      taxRate: 20,
      currentStock: 12,
      minStock: 4,
      shelf: 'B-02-05',
      description: 'Megane 4, Clio 4/5, Duster 1.5 dCi hava filtresi.',
    },
    {
      name: 'Bosch Karbonlu Polen Filtresi 1987432397',
      sku: 'FLT-BSH-CAB-397',
      barcode: '4047024765397',
      brand: 'Bosch',
      categoryName: 'Filtreler',
      supplierName: 'Bosch Car Parts Toptan Dağıtım',
      unit: 'ADET',
      purchasePrice: 210,
      salePrice: 380,
      taxRate: 20,
      currentStock: 14,
      minStock: 5,
      shelf: 'B-02-06',
      description: 'Aktif karbonlu kabin içi hava filtresi.',
    },
    {
      name: 'Ferodo Ön Fren Balata Takımı FDB1641',
      sku: 'BRK-FER-PAD-1641',
      barcode: '4044197361641',
      brand: 'Ferodo',
      categoryName: 'Filtreler',
      supplierName: 'Özler Otomotiv Yedek Parça A.Ş.',
      unit: 'TAKIM',
      purchasePrice: 750,
      salePrice: 1250,
      taxRate: 20,
      currentStock: 8,
      minStock: 3,
      shelf: 'C-01-02',
      description: 'VAG ve Ford grubu ön fren balata takımı.',
    },
    {
      name: 'Brembo Ön Fren Diski 09.9145.11 (Çift)',
      sku: 'BRK-BRM-DSC-9145',
      barcode: '8020584914511',
      brand: 'Brembo',
      categoryName: 'Fren Sistemi',
      supplierName: 'Özler Otomotiv Yedek Parça A.Ş.',
      unit: 'TAKIM',
      purchasePrice: 1900,
      salePrice: 2950,
      taxRate: 20,
      currentStock: 4,
      minStock: 2,
      shelf: 'C-02-01',
      description: 'Hava kanallı ön fren disk takımı 288mm.',
    },
    {
      name: 'Valeo Debriyaj Seti 826315 (Baskı + Balata + Bilya)',
      sku: 'CLT-VAL-SET-315',
      barcode: '3276428263155',
      brand: 'Valeo',
      categoryName: 'Debriyaj & Şanzıman',
      supplierName: 'Özler Otomotiv Yedek Parça A.Ş.',
      unit: 'TAKIM',
      purchasePrice: 3600,
      salePrice: 5400,
      taxRate: 20,
      currentStock: 2,
      minStock: 2,
      shelf: 'D-01-01',
      description: 'Renault 1.5 dCi 6 ileri debriyaj seti.',
    },
    {
      name: 'NGK Lazer İridyum Buji Takımı (4 Adet)',
      sku: 'IGN-NGK-SPK-4SET',
      barcode: '87295149622',
      brand: 'NGK',
      categoryName: 'Ateşleme & Yakıt',
      supplierName: 'Bosch Car Parts Toptan Dağıtım',
      unit: 'TAKIM',
      purchasePrice: 800,
      salePrice: 1300,
      taxRate: 20,
      currentStock: 10,
      minStock: 3,
      shelf: 'E-01-03',
      description: 'Uzun ömürlü lazer iridyum ateşleme bujisi seti.',
    },
    {
      name: 'Varta 12V 72Ah 680A Blue Dynamic Akü',
      sku: 'ELC-VAR-BAT-72AH',
      barcode: '4016987119532',
      brand: 'Varta',
      categoryName: 'Elektrik & Aydınlatma',
      supplierName: 'Özler Otomotiv Yedek Parça A.Ş.',
      unit: 'ADET',
      purchasePrice: 2400,
      salePrice: 3400,
      taxRate: 20,
      currentStock: 3,
      minStock: 2,
      shelf: 'E-02-01',
      description: 'Avrupa tipi yüksek marş gücüne sahip starter akü.',
    },
  ];

  const createdProducts: Record<string, any> = {};
  for (const p of products) {
    const cat = createdCategories[p.categoryName];
    const sup = createdSuppliers[p.supplierName];

    const record = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        barcode: p.barcode,
        brand: p.brand,
        categoryId: cat?.id,
        supplierId: sup?.id,
        unit: p.unit,
        purchasePrice: p.purchasePrice,
        salePrice: p.salePrice,
        taxRate: p.taxRate,
        currentStock: p.currentStock,
        minStock: p.minStock,
        shelf: p.shelf,
        description: p.description,
      },
      create: {
        name: p.name,
        sku: p.sku,
        barcode: p.barcode,
        brand: p.brand,
        categoryId: cat?.id,
        supplierId: sup?.id,
        unit: p.unit,
        purchasePrice: p.purchasePrice,
        salePrice: p.salePrice,
        taxRate: p.taxRate,
        currentStock: p.currentStock,
        minStock: p.minStock,
        shelf: p.shelf,
        description: p.description,
      },
    });
    createdProducts[p.sku] = record;
  }

  // 7. Services (Catalog)
  const services = [
    {
      name: 'Periyodik Bakım İşçiliği (Yağ + 4 Filtre Değişimi)',
      code: 'SRV-PER-001',
      category: 'Periyodik Bakım',
      description: 'Motor yağı, yağ filtresi, hava filtresi, polen ve yakıt filtresi değişimi ve 30 nokta genel kontrol.',
      defaultPrice: 1200,
      taxRate: 20,
      standardDurationMinutes: 60,
    },
    {
      name: 'Ön Fren Balatası Değişimi İşçiliği',
      code: 'SRV-BRK-001',
      category: 'Fren Sistemi',
      description: 'Ön tekerleklerin sökülmesi, kaliper temizliği, balata montajı ve fren hidrolik kontrolü.',
      defaultPrice: 600,
      taxRate: 20,
      standardDurationMinutes: 45,
    },
    {
      name: 'Ön Fren Diski ve Balata Değişimi İşçiliği',
      code: 'SRV-BRK-002',
      category: 'Fren Sistemi',
      description: 'Ön disk ve balataların komple yenilenmesi, porya yüzey temizliği ve torklanması.',
      defaultPrice: 900,
      taxRate: 20,
      standardDurationMinutes: 75,
    },
    {
      name: 'Bilgisayarlı Arıza Tespit & Detaylı Diyagnoz',
      code: 'SRV-DIAG-001',
      category: 'Elektronik & Arıza Tespit',
      description: 'OBD portu üzerinden tüm ECU arıza kodlarının taranması, canlı veri analizi ve arıza tespiti.',
      defaultPrice: 500,
      taxRate: 20,
      standardDurationMinutes: 30,
    },
    {
      name: 'Debriyaj Baskı Balata Değişimi İşçiliği',
      code: 'SRV-CLT-001',
      category: 'Mekanik & Şanzıman',
      description: 'Şanzıman indirme, volan kontrolü, debriyaj seti montajı ve şanzıman yağı kontrolü.',
      defaultPrice: 3500,
      taxRate: 20,
      standardDurationMinutes: 240,
    },
    {
      name: 'Klima Gaz Dolumu ve Kaçak Kontrolü',
      code: 'SRV-AC-001',
      category: 'Klima & Isıtma',
      description: 'Klima sisteminde vakum testi, UV kaçak kontrolü, PAG yağı ilavesi ve R134a gaz dolumu.',
      defaultPrice: 1100,
      taxRate: 20,
      standardDurationMinutes: 45,
    },
    {
      name: 'Akü Testi ve Değişim İşçiliği',
      code: 'SRV-ELC-001',
      category: 'Elektrik',
      description: 'Şarj dinamosu ve akü voltaj testi, hafıza korumalı yeni akü montajı.',
      defaultPrice: 250,
      taxRate: 20,
      standardDurationMinutes: 20,
    },
  ];

  const createdServices: Record<string, any> = {};
  for (const s of services) {
    const record = await prisma.service.upsert({
      where: { code: s.code },
      update: s,
      create: s,
    });
    createdServices[s.code] = record;
  }

  // 8. Customers & Vehicles
  const customersData = [
    {
      firstName: 'Serkan',
      lastName: 'Korkmaz',
      phone: '0542 555 1122',
      email: 'serkan.korkmaz@gmail.com',
      address: 'Atakent Mah. 222. Cadde No:14 Küçükçekmece / İstanbul',
      taxNumber: '29384756102',
      notes: 'Sadık müşteri, her 10.000 km bakımını burada yaptırır.',
      vehicles: [
        {
          plate: '34 SK 4120',
          vin: 'WVWZZZ3CZWE129841',
          brand: 'Volkswagen',
          model: 'Passat 1.6 TDI B8',
          modelYear: 2019,
          engine: '1.6 TDI 120 HP',
          fuelType: FuelType.DIESEL,
          transmission: TransmissionType.AUTOMATIC,
          color: 'Füme',
          mileage: 128450,
          notes: 'DSG kavrama 90.000 kmde yetkili serviste değişmiş.',
        },
      ],
    },
    {
      firstName: 'Emre',
      lastName: 'Yıldırım',
      phone: '0533 777 8899',
      email: 'emre.yildirim@holding.com',
      address: 'Levent Mah. Çamlık Sok. No:5 Beşiktaş / İstanbul',
      taxNumber: '8392019482',
      notes: 'Firma adına fatura kesilecek.',
      vehicles: [
        {
          plate: '34 EY 9021',
          vin: 'WBA3D31080F124987',
          brand: 'BMW',
          model: '320d M Sport',
          modelYear: 2021,
          engine: '2.0 TwinPower 190 HP',
          fuelType: FuelType.DIESEL,
          transmission: TransmissionType.AUTOMATIC,
          color: 'Estoril Mavi',
          mileage: 64200,
          notes: 'Sadece orijinal Castrol ve Bosch parça kullanılmalı.',
        },
        {
          plate: '34 FTR 44',
          vin: 'VF1RFB00862918234',
          brand: 'Renault',
          model: 'Megane 4 Touch 1.5 dCi',
          modelYear: 2018,
          engine: '1.5 dCi 110 HP',
          fuelType: FuelType.DIESEL,
          transmission: TransmissionType.MANUAL,
          color: 'Beyaz',
          mileage: 178900,
          notes: 'Şirket havuz aracı.',
        },
      ],
    },
    {
      firstName: 'Merve',
      lastName: 'Aydın',
      phone: '0530 123 4567',
      email: 'merve.aydin@hotmail.com',
      address: 'Bahçeşehir 2. Kısım Şelale Evleri No:9 Başakşehir / İstanbul',
      taxNumber: '11827364501',
      notes: 'Hafta içi saat 18:00 sonrası teslim alabilir.',
      vehicles: [
        {
          plate: '06 TR 8940',
          vin: 'JTDKN36U401928374',
          brand: 'Toyota',
          model: 'Corolla 1.8 Hybrid Dream',
          modelYear: 2022,
          engine: '1.8 VVT-i Hybrid 122 HP',
          fuelType: FuelType.HYBRID,
          transmission: TransmissionType.AUTOMATIC,
          color: 'Gümüş Gri',
          mileage: 42100,
          notes: 'Hibrit sistem garantisi devam ediyor.',
        },
      ],
    },
    {
      firstName: 'Hasan',
      lastName: 'Çelik (Çelik Nakliyat)',
      phone: '0532 999 0011',
      email: 'hasan@celiknakliyat.com',
      address: 'Hadımköy Yolu Cad. No:88 Esenyurt / İstanbul',
      taxNumber: '2450198273',
      notes: 'Filo araçları için vadeli ödeme anlaşması var.',
      vehicles: [
        {
          plate: '34 CLK 55',
          vin: 'WF0KXXGCHK1029384',
          brand: 'Ford',
          model: 'Focus Titanium 1.5 TDCi',
          modelYear: 2017,
          engine: '1.5 TDCi 120 HP',
          fuelType: FuelType.DIESEL,
          transmission: TransmissionType.AUTOMATIC,
          color: 'Manyetik Gri',
          mileage: 215000,
          notes: 'Yoğun şehir dışı seyahat yapan araç.',
        },
      ],
    },
  ];

  const createdCustomers: any[] = [];
  const createdVehicles: any[] = [];

  for (const cData of customersData) {
    let customer = await prisma.customer.findFirst({ where: { phone: cData.phone } });
    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          firstName: cData.firstName,
          lastName: cData.lastName,
          phone: cData.phone,
          email: cData.email,
          address: cData.address,
          taxNumber: cData.taxNumber,
          notes: cData.notes,
        },
      });
    }
    createdCustomers.push(customer);

    for (const vData of cData.vehicles) {
      let vehicle = await prisma.vehicle.findUnique({ where: { plate: vData.plate } });
      if (!vehicle) {
        vehicle = await prisma.vehicle.create({
          data: {
            customerId: customer.id,
            plate: vData.plate,
            vin: vData.vin,
            brand: vData.brand,
            model: vData.model,
            modelYear: vData.modelYear,
            engine: vData.engine,
            fuelType: vData.fuelType,
            transmission: vData.transmission,
            color: vData.color,
            mileage: vData.mileage,
            notes: vData.notes,
          },
        });
      }
      createdVehicles.push(vehicle);
    }
  }

  // 9. Work Orders & Invoices & Payments
  const advisorUser = createdUsers['danisman@otoservispro.com'];
  const ahmetUsta = createdEmployees[0];
  const mehmetUsta = createdEmployees[1];

  // Work Order 1: Delivered & Fully Paid
  const v1 = createdVehicles[0]; // 34 SK 4120
  const c1 = createdCustomers[0];

  const wo1 = await prisma.workOrder.upsert({
    where: { orderNumber: 'WO-2026-0001' },
    update: {},
    create: {
      orderNumber: 'WO-2026-0001',
      customerId: c1.id,
      vehicleId: v1.id,
      assignedEmployeeId: ahmetUsta.id,
      createdById: advisorUser.id,
      status: WorkOrderStatus.DELIVERED,
      priority: Priority.NORMAL,
      entryDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      estimatedDeliveryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      deliveredBy: 'Ali Yılmaz',
      deliveryNotes: 'Araç test sürüşü yapıldı, müşteri memnuniyeti ile teslim edildi.',
      mileage: 128450,
      fuelLevel: 'HALF',
      customerComplaint: 'Periyodik 130.000 km bakımı yapılacak. Frene basınca hafif ötme sesi geliyor.',
      diagnosis: 'Ön fren balataları %20 seviyesine inmiş, diskler iyi durumda. Motor yağı ve 4 filtre yenilendi.',
      subtotal: 3560,
      discount: 160,
      tax: 680,
      total: 4080,
      paidAmount: 4080,
      balance: 0,
      items: {
        create: [
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['OIL-CAS-5W30-4L'].id,
            description: 'Castrol Edge 5W-30 LL Motor Yağı 4L',
            quantity: 1,
            unitPrice: 1650,
            discount: 50,
            taxRate: 20,
            total: 1920,
          },
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['FLT-BSH-OIL-005'].id,
            description: 'Bosch Yağ Filtresi F026407005',
            quantity: 1,
            unitPrice: 320,
            discount: 0,
            taxRate: 20,
            total: 384,
          },
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['FLT-BSH-CAB-397'].id,
            description: 'Bosch Karbonlu Polen Filtresi',
            quantity: 1,
            unitPrice: 380,
            discount: 0,
            taxRate: 20,
            total: 456,
          },
          {
            type: ItemType.SERVICE,
            serviceId: createdServices['SRV-PER-001'].id,
            description: 'Periyodik Bakım İşçiliği (Yağ + Filtre Değişimi)',
            quantity: 1,
            unitPrice: 1200,
            discount: 100,
            taxRate: 20,
            total: 1320,
          },
        ],
      },
    },
  });

  // Create payment for WO-2026-0001
  await prisma.payment.create({
    data: {
      customerId: c1.id,
      workOrderId: wo1.id,
      amount: 4080,
      paymentMethod: PaymentMethod.CREDIT_CARD,
      note: 'İş emri WO-2026-0001 teslimat ödemesi (Kredi Kartı Tek Çekim)',
      receivedById: advisorUser.id,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  // Create financial income transaction
  await prisma.financialTransaction.create({
    data: {
      type: FinanceType.INCOME,
      category: 'Servis Geliri',
      amount: 4080,
      paymentMethod: PaymentMethod.CREDIT_CARD,
      description: 'WO-2026-0001 nolu iş emri tahsilatı (34 SK 4120 - Serkan Korkmaz)',
      referenceType: 'WorkOrder',
      referenceId: wo1.id,
      createdById: advisorUser.id,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  // Work Order 2: In Progress
  const v2 = createdVehicles[1]; // 34 EY 9021 (BMW 320d)
  const c2 = createdCustomers[1];

  await prisma.workOrder.upsert({
    where: { orderNumber: 'WO-2026-0002' },
    update: {},
    create: {
      orderNumber: 'WO-2026-0002',
      customerId: c2.id,
      vehicleId: v2.id,
      assignedEmployeeId: ahmetUsta.id,
      createdById: advisorUser.id,
      status: WorkOrderStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      entryDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      estimatedDeliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      mileage: 64200,
      fuelLevel: 'THREE_QUARTERS',
      customerComplaint: 'Yüksek hızda frene basınca direksiyonda titreme ve sağ ön taraftan gıcırtı sesi.',
      diagnosis: 'Ön fren disklerinde salgı/eğrilik tespit edildi. Ön disk ve balata takımı yenileniyor.',
      subtotal: 4800,
      discount: 200,
      tax: 920,
      total: 5520,
      paidAmount: 2000,
      balance: 3520,
      items: {
        create: [
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['BRK-BRM-DSC-9145'].id,
            description: 'Brembo Ön Fren Diski 09.9145.11 (Çift)',
            quantity: 1,
            unitPrice: 2950,
            discount: 100,
            taxRate: 20,
            total: 3420,
          },
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['BRK-FER-PAD-1641'].id,
            description: 'Ferodo Ön Fren Balata Takımı',
            quantity: 1,
            unitPrice: 1250,
            discount: 50,
            taxRate: 20,
            total: 1440,
          },
          {
            type: ItemType.SERVICE,
            serviceId: createdServices['SRV-BRK-002'].id,
            description: 'Ön Fren Diski ve Balata Değişimi İşçiliği',
            quantity: 1,
            unitPrice: 900,
            discount: 50,
            taxRate: 20,
            total: 1020,
          },
        ],
      },
    },
  });

  // Work Order 3: Waiting Part (Renault Megane Debriyaj)
  const v3 = createdVehicles[2]; // 34 FTR 44
  await prisma.workOrder.upsert({
    where: { orderNumber: 'WO-2026-0003' },
    update: {},
    create: {
      orderNumber: 'WO-2026-0003',
      customerId: c2.id,
      vehicleId: v3.id,
      assignedEmployeeId: mehmetUsta.id,
      createdById: advisorUser.id,
      status: WorkOrderStatus.WAITING_PART,
      priority: Priority.URGENT,
      entryDate: new Date(),
      estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      mileage: 178900,
      fuelLevel: 'QUARTER',
      customerComplaint: 'Debriyaj pedalı dipte kavrıyor, yokuşta kaçırma yapıyor ve vitesten zor çıkıyor.',
      diagnosis: 'Baskı balata aşınmış ve bilya dağılmak üzere. Şanzıman inecek, debriyaj seti tedariği bekleniyor.',
      subtotal: 8900,
      discount: 0,
      tax: 1780,
      total: 10680,
      paidAmount: 0,
      balance: 10680,
      items: {
        create: [
          {
            type: ItemType.PRODUCT,
            productId: createdProducts['CLT-VAL-SET-315'].id,
            description: 'Valeo Debriyaj Seti 826315 (Baskı + Balata + Bilya)',
            quantity: 1,
            unitPrice: 5400,
            discount: 0,
            taxRate: 20,
            total: 6480,
          },
          {
            type: ItemType.SERVICE,
            serviceId: createdServices['SRV-CLT-001'].id,
            description: 'Debriyaj Baskı Balata Değişimi İşçiliği',
            quantity: 1,
            unitPrice: 3500,
            discount: 0,
            taxRate: 20,
            total: 4200,
          },
        ],
      },
    },
  });

  // Work Order 4: Diagnosing (Toyota Corolla)
  const v4 = createdVehicles[3]; // 06 TR 8940
  const c3 = createdCustomers[2];
  await prisma.workOrder.upsert({
    where: { orderNumber: 'WO-2026-0004' },
    update: {},
    create: {
      orderNumber: 'WO-2026-0004',
      customerId: c3.id,
      vehicleId: v4.id,
      assignedEmployeeId: mehmetUsta.id,
      createdById: advisorUser.id,
      status: WorkOrderStatus.DIAGNOSING,
      priority: Priority.NORMAL,
      entryDate: new Date(),
      estimatedDeliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      mileage: 42100,
      fuelLevel: 'HALF',
      customerComplaint: 'Klima soğutmuyor, sadece ılık hava üflüyor. Göstergede bazen sarı ikaz lambası yanıp sönüyor.',
      diagnosis: 'Diyagnoz cihazı bağlandı. Gaz basıncı düşük, klima gazı kaçak testi yapılıyor.',
      subtotal: 1600,
      discount: 0,
      tax: 320,
      total: 1920,
      paidAmount: 0,
      balance: 1920,
      items: {
        create: [
          {
            type: ItemType.SERVICE,
            serviceId: createdServices['SRV-DIAG-001'].id,
            description: 'Bilgisayarlı Arıza Tespit & Detaylı Diyagnoz',
            quantity: 1,
            unitPrice: 500,
            discount: 0,
            taxRate: 20,
            total: 600,
          },
          {
            type: ItemType.SERVICE,
            serviceId: createdServices['SRV-AC-001'].id,
            description: 'Klima Gaz Dolumu ve Kaçak Kontrolü',
            quantity: 1,
            unitPrice: 1100,
            discount: 0,
            taxRate: 20,
            total: 1320,
          },
        ],
      },
    },
  });

  // 10. Sample Financial Expenses & Incomes
  const expenses = [
    {
      type: FinanceType.EXPENSE,
      category: 'Kira Gideri',
      amount: 45000,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Ağustos 2026 Sanayi Dükkan Kirası',
    },
    {
      type: FinanceType.EXPENSE,
      category: 'Elektrik & Su',
      amount: 6850,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'BEDAŞ Sanayi Elektrik Faturası',
    },
    {
      type: FinanceType.EXPENSE,
      category: 'Yedek Parça Alımı',
      amount: 28400,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      description: 'Castrol ve Bosch toptan parça alımı faturası',
    },
  ];

  for (const exp of expenses) {
    await prisma.financialTransaction.create({
      data: {
        ...exp,
        createdById: advisorUser.id,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // 11. Initial Notifications
  const notifications = [
    {
      type: NotificationType.WARNING,
      title: 'Kritik Stok Uyarısı',
      message: 'Valeo Debriyaj Seti (CLT-VAL-SET-315) stok miktarı 2 adete düştü. Yeni sipariş verilmesi önerilir.',
      link: '/inventory',
    },
    {
      type: NotificationType.CRITICAL,
      title: 'Acil İş Emri Parça Bekliyor',
      message: 'WO-2026-0003 nolu iş emri için debriyaj seti tedariği bekleniyor.',
      link: '/work-orders/WO-2026-0003',
    },
    {
      type: NotificationType.INFO,
      title: 'Yeni Müşteri Kaydı',
      message: 'Hasan Çelik (Çelik Nakliyat) sisteme eklendi ve aracı 34 CLK 55 kaydedildi.',
      link: '/customers',
    },
  ];

  for (const n of notifications) {
    await prisma.notification.create({
      data: {
        ...n,
        userId: advisorUser.id,
      },
    });
  }

  // 12. Audit Log sample
  await prisma.auditLog.create({
    data: {
      userId: advisorUser.id,
      action: 'CREATE_WORK_ORDER',
      entity: 'WorkOrder',
      entityId: 'WO-2026-0001',
      newValue: { orderNumber: 'WO-2026-0001', total: 4080, status: 'DELIVERED' },
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
