import fs from 'fs';

async function inspectBak() {
  const filePath = 'C:\\Users\\COMPUTER\\Desktop\\veri\\vPICList_lite_2026_08.bak';
  
  if (!fs.existsSync(filePath)) {
    console.log('Dosya bulunamadı:', filePath);
    return;
  }

  const stat = fs.statSync(filePath);
  console.log(`Dosya Adı: vPICList_lite_2026_08.bak`);
  console.log(`Dosya Boyutu: ${(stat.size / (1024 * 1024)).toFixed(2)} MB (${stat.size} bytes)`);

  const fd = fs.openSync(filePath, 'r');
  const buffer = Buffer.alloc(8192);
  fs.readSync(fd, buffer, 0, 8192, 0);
  fs.closeSync(fd);

  // Search for known magic headers or strings
  const text = buffer.toString('latin1');
  console.log('\n--- Başlık Analizi (İlk 512 bayt özeti) ---');
  console.log(text.substring(0, 512).replace(/[^\x20-\x7E]/g, '.'));

  // Scan for SQL Server / Database strings in first 64KB
  const fd2 = fs.openSync(filePath, 'r');
  const largeBuf = Buffer.alloc(65536);
  fs.readSync(fd2, largeBuf, 0, 65536, 0);
  fs.closeSync(fd2);

  const strMatches = largeBuf.toString('utf8').match(/[A-Za-z0-9_]{4,50}/g) || [];
  const uniqueWords = Array.from(new Set(strMatches)).filter(w => !/^[0-9]+$/.test(w));

  console.log('\n--- Dosya İçi Tespit Edilen Anahtar Kelimeler / Tablo / Veritabanı İsimleri ---');
  console.log(uniqueWords.slice(0, 50).join(', '));
}

inspectBak().catch(console.error);
