/**
 * OtoAPI Bağlantı ve Test Betiği
 * 
 * Kullanım:
 * 1. .env dosyasına OTOAPI_KEY=oa_... ekleyin
 *    veya
 * 2. Doğrudan parametre olarak verin:
 *    npx tsx scripts/test_otoapi.ts oa_xxxxxxxxxxxxxxxxxxxx
 */

const apiKey = process.argv[2] || process.env.OTOAPI_KEY;

if (!apiKey) {
  console.log('\n❌ HATA: API Anahtarı bulunamadı!');
  console.log('Kullanım: npx tsx scripts/test_otoapi.ts <API_KEY>');
  console.log('veya .env dosyasına OTOAPI_KEY=oa_... ekleyin.\n');
  process.exit(1);
}

const BASE_URL = 'https://otoapi.net/api/v1';

async function request(endpoint: string) {
  const url = `${BASE_URL}${endpoint}`;
  console.log(`📡 İstek atılıyor: ${url}`);
  const res = await fetch(url, {
    headers: {
      'Accept': 'application/json',
      'X-API-Key': apiKey!,
    },
  });
  return res.json();
}

async function main() {
  console.log('====================================');
  console.log('🚗 OTOAPI.NET BAĞLANTI TESTİ');
  console.log('====================================\n');

  // 1. Kota ve Hesap Durumu
  console.log('1️⃣ Kota ve Plan Durumu Kontrol Ediliyor...');
  const usage = await request('/usage');
  console.log('Sonuç:', JSON.stringify(usage, null, 2));

  // 2. Katalog İstatistikleri
  console.log('\n2️⃣ Katalog İstatistikleri Alınıyor...');
  const stats = await request('/stats');
  console.log('Sonuç:', JSON.stringify(stats, null, 2));

  // 3. Örnek Marka Arama (Renault)
  console.log('\n3️⃣ Marka Arama Testi (Renault)...');
  const brands = await request('/brands?q=Renault');
  console.log('Sonuç:', JSON.stringify(brands, null, 2));

  if (brands.ok && brands.data && brands.data.length > 0) {
    const brandId = brands.data[0].id;
    console.log(`\n4️⃣ ${brands.data[0].name} (ID: ${brandId}) Modelleri Alınıyor...`);
    const models = await request(`/models?brand_id=${brandId}&offset=0`);
    console.log('Sonuç:', JSON.stringify(models, null, 2));
  }

  console.log('\n✅ Test başarıyla tamamlandı!');
}

main().catch((err) => {
  console.error('\n❌ İstek sırasında bir hata oluştu:', err);
});
