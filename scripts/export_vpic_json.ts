import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

async function exportAllVehicles() {
  console.log('--- vPICList_Lite Veritabanından Tüm 12.103 Marka ve 26.212 Model Dışa Aktarılıyor ---');

  const sqlQuery = `
    SET NOCOUNT ON;
    SELECT 
      LTRIM(RTRIM(m.Name)) + '^' + LTRIM(RTRIM(mo.Name))
    FROM Make_Model mm
    INNER JOIN Make m ON mm.MakeId = m.Id
    INNER JOIN Model mo ON mm.ModelId = mo.Id
    WHERE m.Name IS NOT NULL AND mo.Name IS NOT NULL AND LEN(m.Name) > 1 AND LEN(mo.Name) > 0
    ORDER BY m.Name, mo.Name;
  `;

  // Write query to temporary sql file
  const tempSqlFile = path.join(process.cwd(), 'scripts', 'temp_export.sql');
  const tempTxtFile = path.join(process.cwd(), 'scripts', 'temp_vehicles.txt');
  fs.writeFileSync(tempSqlFile, sqlQuery, 'utf8');

  console.log('SQLCMD ile veriler çekiliyor...');
  const sqlCmdExe = 'C:\\Program Files\\Microsoft SQL Server\\Client SDK\\ODBC\\180\\Tools\\Binn\\SQLCMD.EXE';

  execFileSync(sqlCmdExe, [
    '-S', '.\\SQLEXPRESS',
    '-E',
    '-C',
    '-d', 'vPICList_Lite',
    '-i', tempSqlFile,
    '-o', tempTxtFile,
    '-W',
    '-h', '-1',
  ], { stdio: 'inherit' });

  console.log('Veriler ayrıştırılıyor ve JSON olarak yapılandırılıyor...');
  const content = fs.readFileSync(tempTxtFile, 'utf8');
  const lines = content.split(/\r?\n/);

  const brandToModels: Record<string, string[]> = {};
  const allBrandsSet = new Set<string>();

  // Add Turkish domestic & common brands explicitly first
  const turkishDomestic: Record<string, string[]> = {
    'Tofaş': ['Şahin', 'Doğan', 'Kartal', 'Serçe', 'Murat 131', 'Murat 124', 'Doğan SLX', 'Şahin S', 'Kartal SLX'],
    'Togg': ['T10X', 'T10F'],
    'Renault': ['Toros (R12)', 'R9 (Broadway)', 'R9 (Spring)', 'R9 (Fairway)', 'R11 (Flash)', 'R11 (Rainbow)', 'R19 (Europa)', 'R21 (Manager)', 'R21 (Concorde)', 'Megane', 'Clio', 'Symbol', 'Fluence', 'Austral', 'Captur', 'Talisman', 'Kadjar', 'Scenic', 'Laguna', 'Latitude', 'Kangoo', 'Master', 'Trafic', 'Express', 'Koleos', 'Modus', 'Twingo', 'Zoe'],
    'Fiat': ['Egea', 'Egea Cross', 'Linea', 'Doblo', 'Fiorino', 'Albea', 'Palio', 'Siena', 'Uno', 'Tempra', 'Tipo', 'Punto', 'Grande Punto', 'Punto Evo', 'Bravo', 'Brava', 'Marea', 'Stilo', '500', '500L', '500X', 'Panda', 'Ducato', 'Scudo', 'Freemont', '126 Bis'],
    'Ford': ['Focus', 'Fiesta', 'Courier', 'Connect', 'Transit', 'Transit Custom', 'Mondeo', 'Kuga', 'Puma', 'EcoSport', 'Ranger', 'Escort', 'Taunus', 'Granada', 'Sierra', 'C-Max', 'S-Max', 'B-Max', 'Fusion', 'Ka', 'Mustang'],
    'Volkswagen': ['Passat', 'Golf', 'Polo', 'Tiguan', 'Caddy', 'Transporter', 'Caravelle', 'Crafter', 'Jetta', 'Bora', 'Vento', 'Scirocco', 'Arteon', 'T-Roc', 'Taigo', 'Touareg', 'Touran', 'Amarok', 'Beetle', 'Lupo', 'Fox', 'Sharan', 'ID.3', 'ID.4', 'ID.7'],
    'Toyota': ['Corolla', 'Yaris', 'C-HR', 'RAV4', 'Auris', 'Avensis', 'Hilux', 'Proace', 'Proace City', 'Camry', 'Land Cruiser', 'Yaris Cross', 'Corolla Cross', 'Verso', 'Aygo', 'Prius'],
    'Hyundai': ['i10', 'i20', 'i30', 'Elantra', 'Accent Blue', 'Accent Era', 'Accent (Milenyum)', 'Accent (Yumurta)', 'Tucson', 'Kona', 'Santa Fe', 'Bayon', 'Getz', 'Matrix', 'Atos', 'H-100', 'Staria', 'Genesis', 'ix35', 'ix20', 'Ioniq 5', 'Ioniq 6'],
  };

  for (const [b, mList] of Object.entries(turkishDomestic)) {
    allBrandsSet.add(b);
    if (!brandToModels[b]) brandToModels[b] = [];
    for (const m of mList) {
      if (!brandToModels[b].includes(m)) {
        brandToModels[b].push(m);
      }
    }
  }

  let count = 0;
  for (const line of lines) {
    if (!line || !line.includes('^')) continue;
    const parts = line.split('^').map((s) => s.trim());
    if (parts.length < 2) continue;
    const [makeRaw, modelRaw] = parts;
    if (!makeRaw || !modelRaw) continue;

    // Clean make name
    const make = makeRaw.trim();
    const model = modelRaw.trim();

    allBrandsSet.add(make);
    if (!brandToModels[make]) {
      brandToModels[make] = [];
    }
    if (!brandToModels[make].includes(model)) {
      brandToModels[make].push(model);
      count++;
    }
  }

  console.log(`Toplam ${allBrandsSet.size} Marka ve ${count} Model başarıyla işlendi.`);

  // Save to src/data/allVehicleCatalog.json
  const outputFile = path.join(process.cwd(), 'src', 'data', 'allVehicleCatalog.json');
  fs.writeFileSync(outputFile, JSON.stringify(brandToModels, null, 2), 'utf8');

  // Clean temp files
  try {
    fs.unlinkSync(tempSqlFile);
    fs.unlinkSync(tempTxtFile);
  } catch {}

  console.log(`✅ Kaydedildi: ${outputFile} (${(fs.statSync(outputFile).size / (1024 * 1024)).toFixed(2)} MB)`);
}

exportAllVehicles().catch(console.error);
