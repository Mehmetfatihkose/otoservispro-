import { FuelType, TransmissionType } from '@/types';
import rawAllVehicles from './allVehicleCatalog.json';

export interface EngineOption {
  name: string;
  engineCapacity?: string;
  horsepower?: string;
  fuelType: FuelType;
  transmission: TransmissionType;
  startYear?: number;
  endYear?: number;
}

// 20 Most Frequent Workshop Brands in Turkey
export const TOP_FREQUENT_BRANDS = [
  'Fiat',
  'Renault',
  'Volkswagen',
  'Ford',
  'Opel',
  'Peugeot',
  'Toyota',
  'Hyundai',
  'Dacia',
  'Citroën',
  'Honda',
  'Nissan',
  'Skoda',
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Seat',
  'Kia',
  'Tofaş',
  'Togg',
];

// Complete A-Z Brand List (130 Brands from A to Z)
export const POPULAR_CAR_BRANDS = [
  'Abarth',
  'AC',
  'Acura',
  'Adler',
  'Alfa Romeo',
  'Anadol',
  'ARO',
  'Aston Martin',
  'Audi',
  'Austin',
  'Autobianchi',
  'Bentley',
  'BMW',
  'Bugatti',
  'Buick',
  'BYD',
  'Cadillac',
  'Checker',
  'Chery',
  'Chevrolet',
  'Chrysler',
  'Citroën',
  'Cizeta',
  'Cupra',
  'Dacia',
  'Daewoo',
  'Daihatsu',
  'Datsun',
  'Delage',
  'De Tomaso',
  'DFM',
  'DMC',
  'Dodge',
  'DR Motor',
  'DS',
  'Eagle',
  'Ferrari',
  'Fiat',
  'Ford',
  'GAZ',
  'Geely',
  'GMC',
  'Goggomobil',
  'Hennessey',
  'Honda',
  'Horch',
  'Hummer',
  'Hyundai',
  'Ikco',
  'Infiniti',
  'Intermeccanica',
  'Isuzu',
  'Iveco',
  'Jaecoo',
  'Jaguar',
  'Jeep',
  'JMC',
  'Kaiser',
  'Kia',
  'Koenigsegg',
  'Lada',
  'Lamborghini',
  'Lancia',
  'Land Rover',
  'Leapmotor',
  'Lexus',
  'Lincoln',
  'Lotus',
  'Maserati',
  'Maxus',
  'Maybach',
  'Mazda',
  'McLaren',
  'Mercedes-Benz',
  'Mercury',
  'MG',
  'MINI',
  'Mitsubishi',
  'Moskwitsch',
  'Nissan',
  'Oldsmobile',
  'Oltcit',
  'Omoda',
  'Opel',
  'Packard',
  'Pagani',
  'Peugeot',
  'Plymouth',
  'Pontiac',
  'Porsche',
  'Proton',
  'Renault',
  'Rolls-Royce',
  'Rover',
  'Saab',
  'Saleen',
  'Seat',
  'Seres',
  'Siata',
  'Simca',
  'Skoda',
  'Skywell',
  'Smart',
  'SsangYong / KGM',
  'Studebaker',
  'Subaru',
  'Suzuki',
  'SWM',
  'Syrena',
  'Şamil',
  'Tata',
  'Tesla',
  'Tofaş',
  'Togg',
  'Toyota',
  'Trabant',
  'Triumph',
  'TVR',
  'Venturi',
  'Vignale',
  'Volga',
  'Volkswagen',
  'Volvo',
  'Voyah',
  'Warszawa',
  'Wartburg',
  'W Motors',
  'Zastava',
  'ZIS',
  'ZiL',
];

// Master Turkish & Global Market Models Dictionary (130 Brands)
export const TURKISH_MARKET_VEHICLES: Record<string, string[]> = {
  // A
  Abarth: ['595', '695', '124 Spider', 'Punto Evo', 'Grande Punto', '500', '500e', 'Biposto'],
  AC: ['Cobra', 'Ace', 'Aceca', '378 GT Zagato', 'Greyhound'],
  Acura: ['NSX', 'Integra', 'MDX', 'RDX', 'TLX', 'RSX', 'TSX', 'RL', 'ILX', 'ZDX'],
  Adler: ['Trumpf', 'Trumpf Junior', 'Autobahn', 'Diplomat', 'Primus'],
  'Alfa Romeo': ['Giulietta', 'Giulia', 'Stelvio', 'Tonale', 'MiTo', '156', '159', '147', '145', '146', '166', 'GT', 'GTV', 'Brera', 'Spider', '4C', '8C Competizione', 'Junior'],
  Anadol: ['A1 (Mk I / Mk II)', 'A2 (Zafer / SL)', 'Böcek', 'SV 1600', 'A8-16', 'Otosan 500 Pick-up', 'Çağdaş', 'A4'],
  ARO: ['10', '24', '244', '240', '243', '324', 'Spartana'],
  'Aston Martin': ['DB11', 'DB12', 'Vantage', 'DBX', 'DBS', 'Vanquish', 'Rapide', 'DB9', 'DB7', 'Virage', 'Valkyrie'],
  Audi: ['A3', 'A4', 'A6', 'A5', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'A1', 'A7', 'A8', 'Q4 e-tron', 'Q8 e-tron', 'e-tron', 'e-tron GT', 'TT', 'R8', 'RS3', 'RS4', 'RS5', 'RS6', 'RS7', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'SQ5', 'SQ7', '80', '90', '100'],
  Austin: ['Mini', 'Metro', 'Maestro', 'Montego', 'Cambridge', 'Healey', 'Allegro', 'Princess', 'Maxi'],
  Autobianchi: ['A112', 'Y10', 'Bianchina', 'Primula', 'Stellina', 'Giardiniera'],

  // B
  Bentley: ['Continental GT', 'Flying Spur', 'Bentayga', 'Mulsanne', 'Arnage', 'Brooklands', 'Azure', 'Turbo R'],
  BMW: ['3 Serisi', '5 Serisi', '1 Serisi', '4 Serisi', '2 Serisi', 'X1', 'X3', 'X5', 'X2', 'X4', 'X6', 'X7', '7 Serisi', '6 Serisi', '8 Serisi', 'Z4', 'i3', 'i4', 'i5', 'i7', 'iX', 'iX1', 'iX2', 'iX3', 'M2', 'M3', 'M4', 'M5', 'M8', 'XM'],
  Bugatti: ['Chiron', 'Veyron', 'Divo', 'EB110', 'Tourbillon', 'Centodieci', 'Bolide'],
  Buick: ['Regal', 'Enclave', 'Encore', 'Century', 'Riviera', 'LeSabre', 'Park Avenue', 'Skylark', 'Electra', 'Lucerne'],
  BYD: ['Atto 3', 'Seal', 'Seal U', 'Dolphin', 'Han', 'Tang', 'Song Plus', 'Seagull', 'Yuan Plus'],

  // C
  Cadillac: ['Escalade', 'CTS', 'ATS', 'XT4', 'XT5', 'XT6', 'SRX', 'DeVille', 'Eldorado', 'Seville', 'Fleetwood', 'Lyriq', 'DTS', 'STS'],
  Checker: ['Marathon', 'Aerobus', 'Superba', 'Taxicab'],
  Chery: ['Omoda 5', 'Tiggo 7 Pro', 'Tiggo 8 Pro', 'Tiggo 7 Pro Max', 'Tiggo 8 Pro Max', 'Tiggo 4 Pro', 'Tiggo 3', 'Tiggo', 'Alia', 'Kimo', 'Chance', 'Niche'],
  Chevrolet: ['Cruze', 'Aveo', 'Lacetti', 'Kalos', 'Captiva', 'Spark', 'Trax', 'Epica', 'Rezzo', 'Evanda', 'Malibu', 'Camaro', 'Corvette', 'Tahoe', 'Suburban', 'Impala', 'Blazer'],
  Chrysler: ['300C', 'Voyager', 'Grand Voyager', 'PT Cruiser', 'Sebring', 'Pacifica', 'Crossfire', 'Town & Country', 'LeBaron', 'Neon', 'Concorde'],
  Citroën: ['C3', 'C4', 'C-Elysée', 'Berlingo', 'C3 Aircross', 'C5 Aircross', 'C4 Cactus', 'C4 X', 'C5', 'C5 X', 'C4 Picasso', 'Grand C4 Picasso', 'Nemo', 'Jumper', 'Jumpy', 'Spacetourer', 'Saxo', 'Xsara', 'Xsara Picasso', 'C1', 'C2', 'Ami'],
  Cizeta: ['V16T'],
  Cupra: ['Formentor', 'Leon', 'Ateca', 'Born', 'Tavascan', 'Terramar'],

  // D
  Dacia: ['Duster', 'Sandero', 'Sandero Stepway', 'Logan', 'Logan MCV', 'Dokker', 'Lodgy', 'Jogger', 'Spring', 'Solenza', 'Nova', 'SuperNova'],
  Daewoo: ['Tico', 'Matiz', 'Nexia', 'Nubira', 'Lanos', 'Leganza', 'Kalos', 'Tacuma', 'Racer', 'Espero', 'Damas'],
  Daihatsu: ['Terios', 'Sirion', 'Cuore', 'Materia', 'Copen', 'Feroza', 'Move', 'Applause', 'Charade', 'YRV'],
  Datsun: ['240Z', '260Z', '280ZX', 'Cherry', 'Bluebird', 'Sunny', '120Y', 'GO', 'mi-DO', 'on-DO', '160J'],
  Delage: ['D6', 'D8', 'D12'],
  'De Tomaso': ['Pantera', 'Mangusta', 'Deauville', 'Longchamp', 'P72', 'Guara', 'Vallelunga'],
  DFM: ['Rich', 'Succe', 'Fengshen', 'Glory 580', 'Captain', 'Rich 6', 'Box', 'Joyear'],
  DMC: ['DeLorean DMC-12'],
  Dodge: ['RAM 1500', 'Durango', 'Challenger', 'Charger', 'Nitro', 'Caliber', 'Journey', 'Viper', 'Caravan', 'Dart', 'Avenger', 'Magnum'],
  'DR Motor': ['DR 3', 'DR 4', 'DR 5', 'DR 6', 'DR 1', 'DR F35', 'DR 5.0', 'DR 6.0', 'DR PK8'],
  DS: ['DS 4', 'DS 7 Crossback', 'DS 3', 'DS 3 Crossback', 'DS 9', 'DS 5'],

  // E - F
  Eagle: ['Talon', 'Vision', 'Premier', 'Summit', 'Medallion'],
  Ferrari: ['488 GTB', 'F8 Tributo', 'Roma', '296 GTB', 'SF90 Stradale', 'Purosangue', 'Portofino', '458 Italia', 'California', 'F430', '360 Modena', 'F355', '812 Superfast', 'GTC4Lusso', '599 GTB', 'F12 Berlinetta'],
  Fiat: ['Egea', 'Egea Cross', 'Doblo', 'Fiorino', 'Linea', 'Punto', 'Grande Punto', 'Punto Evo', 'Albea', 'Palio', 'Siena', 'Tipo', 'Uno', 'Tempra', 'Brava', 'Bravo', 'Marea', 'Stilo', 'Panda', '500', '500L', '500X', '500e', 'Ducato', 'Scudo', 'Talento', 'Freemont', 'Fullback', 'Sedici', '126 Bis', '131 Mirafiori'],
  Ford: ['Focus', 'Fiesta', 'Courier', 'Connect', 'Custom', 'Transit', 'Kuga', 'Puma', 'Mondeo', 'C-Max', 'Grand C-Max', 'B-Max', 'Ranger', 'EcoSport', 'Fusion', 'Ka', 'Ka+', 'S-Max', 'Galaxy', 'Taunus', 'Escort', 'Granada', 'Sierra', 'Mustang', 'Mustang Mach-E', 'Explorer'],

  // G
  GAZ: ['Gazelle', 'Gazelle Next', 'Volga (GAZ-24)', 'Volga (GAZ-3110)', 'Chaika', 'Sobol', 'GAZ-69', 'GAZ-53'],
  Geely: ['Coolray', 'Emgrand', 'Monjaro', 'Geometry E', 'Geometry C', 'CK', 'MK', 'Echo', 'FC', 'Panda'],
  GMC: ['Yukon', 'Sierra', 'Savana', 'Canyon', 'Envoy', 'Acadia', 'Suburban', 'Jimmy', 'Terrain'],
  Goggomobil: ['T 250', 'TS 250', 'T 300', 'Coupe', 'Dart'],

  // H
  Hennessey: ['Venom GT', 'Venom F5', 'Mammoth', 'VelociRaptor'],
  Honda: ['Civic', 'City', 'CR-V', 'HR-V', 'Jazz', 'Accord', 'ZR-V', 'Prelude', 'Integra', 'S2000', 'Legend', 'CR-Z', 'Shuttle', 'e:Ny1'],
  Horch: ['853', '930', '830', 'Sachsenring'],
  Hummer: ['H1', 'H2', 'H3', 'Hummer EV'],
  Hyundai: ['i20', 'i10', 'i30', 'Accent', 'Accent Blue', 'Accent Era', 'Accent Milenyum', 'Accent Yumurta', 'Tucson', 'Elantra', 'Bayon', 'Kona', 'Santa Fe', 'Getz', 'Matrix', 'Staria', 'H-100', 'H-350', 'ix35', 'ix20', 'Atos', 'Coupe', 'Ioniq 5', 'Ioniq 6'],

  // I - J
  Ikco: ['Samand', 'Soren', 'Dena', 'Runna', 'Paykan', 'Arisun', 'Tara'],
  Infiniti: ['Q30', 'Q50', 'Q60', 'Q70', 'QX30', 'QX50', 'QX70', 'FX35', 'FX37', 'FX45', 'G35', 'G37', 'EX35'],
  Intermeccanica: ['Italia', 'Indra', 'Speedster', 'Griffith'],
  Isuzu: ['D-Max', 'D-Max V-Cross', 'NPR', 'NQR', 'NLR', 'TFS', 'Rodeo', 'D-Max D-Cross', 'Trooper'],
  Iveco: ['Daily', 'Daily Panelvan', 'Daily Şasi', 'Eurocargo', 'Stralis', 'S-Way', 'Trakker'],
  Jaecoo: ['Jaecoo 7', 'Jaecoo 8'],
  Jaguar: ['XF', 'XE', 'XJ', 'F-Pace', 'E-Pace', 'I-Pace', 'F-Type', 'S-Type', 'X-Type', 'XK8'],
  Jeep: ['Renegade', 'Compass', 'Grand Cherokee', 'Cherokee', 'Wrangler', 'Avenger', 'Patriot', 'Commander', 'Gladiator'],
  JMC: ['Vigus', 'Baodian', 'Carrying', 'Boarding'],

  // K
  Kaiser: ['Manhattan', 'Henry J', 'Darrin', 'Virginian', 'Custom'],
  Kia: ['Sportage', 'Ceed', 'Proceed', 'XCeed', 'Rio', 'Picanto', 'Stonic', 'Cerato', 'Sorento', 'Bongo', 'EV6', 'EV9', 'EV3', 'Soul', 'Niro', 'Carens', 'Carnival', 'Sephia', 'Shuma', 'Venga', 'Magentis'],
  Koenigsegg: ['Jesko', 'Agera', 'CCX', 'Regera', 'Gemera', 'One:1', 'CC8S'],

  // L
  Lada: ['Niva (4x4)', 'Samara', 'Vega (2110 / 2111 / 2112)', 'Kalina', 'Granta', '2107', '2105', '2104', '2106', 'Priora', 'Largus'],
  Lamborghini: ['Huracan', 'Urus', 'Revuelto', 'Aventador', 'Gallardo', 'Murcielago', 'Diablo', 'Countach'],
  Lancia: ['Delta', 'Ypsilon', 'Thema', 'Dedra', 'Prisma', 'Lybra', 'Kappa', 'Phedra', 'Fulvia', 'Stratos'],
  'Land Rover': ['Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Range Rover Velar', 'Discovery', 'Discovery Sport', 'Defender', 'Freelander', 'Freelander 2'],
  Leapmotor: ['T03', 'C11', 'C10', 'C16'],
  Lexus: ['RX', 'NX', 'UX', 'ES', 'IS', 'GS', 'LS', 'LBX', 'LM', 'CT 200h', 'RC', 'LC'],
  Lincoln: ['Navigator', 'Town Car', 'Aviator', 'Continental', 'Corsair', 'MKZ', 'MKX', 'MKS', 'Nautilus'],
  Lotus: ['Emira', 'Elise', 'Exige', 'Evora', 'Eletre', 'Esprit', 'Europa', 'Emeya'],

  // M
  Maserati: ['Ghibli', 'Levante', 'Grecale', 'Quattroporte', 'GranTurismo', 'MC20', 'GranCabrio', '3200 GT', 'Coupe'],
  Maxus: ['Deliver 9', 'e-Deliver 3', 'e-Deliver 9', 'Mifa 9', 'T90'],
  Maybach: ['57', '62', 'S-Serisi Maybach', 'GLS Maybach'],
  Mazda: ['Mazda 3', 'Mazda 6', 'Mazda 2', 'CX-3', 'CX-5', 'CX-30', 'CX-60', 'MX-5', '323', '626', 'RX-8', 'RX-7', 'Tribute', 'BT-50'],
  McLaren: ['720S', '750S', '570S', '650S', 'Artura', 'GT', 'P1', 'Senna', 'MP4-12C'],
  'Mercedes-Benz': ['C-Serisi', 'E-Serisi', 'A-Serisi', 'CLA', 'GLA', 'GLC', 'B-Serisi', 'GLB', 'GLE', 'S-Serisi', 'CLS', 'GLS', 'G-Serisi', 'Vito', 'Sprinter', 'Citan', 'Viano', 'V-Serisi', 'EQA', 'EQB', 'EQC', 'EQE', 'EQS', '190 E', '200 E', '300 D'],
  Mercury: ['Grand Marquis', 'Cougar', 'Sable', 'Mountaineer', 'Villager', 'Marauder', 'Capri'],
  MG: ['ZS', 'ZS EV', 'HS', 'E-HS', 'MG4 Electric', 'MG5', 'MG7', 'Cyberster', 'ZT', 'TF'],
  MINI: ['Cooper', 'Cooper S', 'One', 'Countryman', 'Clubman', 'John Cooper Works (JCW)', 'Paceman', 'Cabrio', 'Aceman'],
  Mitsubishi: ['L200', 'ASX', 'Outlander', 'Eclipse Cross', 'Lancer', 'Colt', 'Pajero', 'Carisma', 'Space Star', 'Attrage', 'Canter'],
  Moskwitsch: ['Aleko', '2140', '2141', '412', 'Moskvich 3', 'Moskvich 6'],

  // N - O
  Nissan: ['Qashqai', 'Juke', 'Micra', 'X-Trail', 'Navara', 'Note', 'Primera', 'Almera', 'Pulsar', 'Terrano', 'Patrol', 'Sunny', 'Leaf', 'Townstar', 'Ariya', '200SX', '350Z', '370Z', 'GT-R'],
  Oldsmobile: ['Cutlass', '88', '98', 'Toronado', 'Alero', 'Bravada', 'Silhouette', 'Delta 88'],
  Oltcit: ['Club', 'Axel', '11 R', '12 TRS'],
  Omoda: ['Omoda 5', 'Omoda E5'],
  Opel: ['Astra', 'Corsa', 'Insignia', 'Vectra', 'Mokka', 'Crossland', 'Grandland', 'Combo', 'Zafira', 'Meriva', 'Tigra', 'Adam', 'Karl', 'Calibra', 'Omega', 'Frontera', 'Vivaro', 'Movano', 'Antara'],

  // P
  Packard: ['Clipper', 'Caribbean', 'Patrician', '120', '180'],
  Pagani: ['Zonda', 'Huayra', 'Utopia'],
  Peugeot: ['206', '207', '208', '301', '307', '308', '2008', '3008', '5008', 'Partner', 'Rifter', 'Bipper', 'Boxer', 'Expert', '406', '407', '408', '508', '106', '107', '108', '206+', 'RCZ', 'Traveler', '306', '504', '505'],
  Plymouth: ['Voyager', 'Fury', 'Barracuda', 'Road Runner', 'Neon', 'Breeze', 'Prowler', 'Valiant'],
  Pontiac: ['Firebird', 'Trans Am', 'Grand Am', 'GTO', 'Sunfire', 'Bonneville', 'Solstice', 'Vibe', 'Fiero', 'Grand Prix'],
  Porsche: ['Cayenne', 'Macan', 'Panamera', '911 Carrera', '911 Turbo', '911 GT3', 'Taycan', '718 Cayman', '718 Boxster'],
  Proton: ['Gen-2', 'Persona', 'Saga', 'Waja', 'Savvy', 'Impian', 'Satria'],

  // R
  Renault: ['Clio', 'Megane', 'Fluence', 'Symbol', 'Captur', 'Kadjar', 'Austral', 'Talisman', 'Kangoo', 'Master', 'Trafic', 'Express', 'Scenic', 'Grand Scenic', 'Laguna', 'Latitude', 'Koleos', 'Toros (R12)', 'R9 (Broadway)', 'R9 (Spring)', 'R9 (Fairway)', 'R11 (Flash)', 'R19 (Europa)', 'R21 (Manager / Concorde)', 'Modus', 'Twingo', 'Zoe', 'Duster', 'Rafale'],
  'Rolls-Royce': ['Phantom', 'Ghost', 'Wraith', 'Dawn', 'Cullinan', 'Spectre', 'Silver Shadow', 'Silver Spur', 'Silver Seraph'],
  Rover: ['200', '400', '600', '800', '25', '45', '75', 'Streetwise', 'Mini'],

  // S
  Saab: ['9-3', '9-5', '900', '9000', '9-7X', '96'],
  Saleen: ['S7', 'S281', 'S302', 'S1'],
  Seat: ['Leon', 'Ibiza', 'Arona', 'Ateca', 'Toledo', 'Cordoba', 'Tarraco', 'Altea', 'Altea XL', 'Exeo', 'Arosa', 'Mii'],
  Seres: ['Seres 3', 'Seres 5', 'Seres 7'],
  Siata: ['Spring', 'Daina', '208S'],
  Simca: ['1000', '1100', '1301', '1501', 'Horizon', 'Aronde'],
  Skoda: ['Octavia', 'Superb', 'Fabia', 'Scala', 'Kamiq', 'Karoq', 'Kodiaq', 'Rapid', 'Rapid Spaceback', 'Roomster', 'Yeti', 'Felicia', 'Favorit', 'Citigo', 'Enyaq', 'Elroq'],
  Skywell: ['ET5', 'ET5 LR', 'Q'],
  Smart: ['Fortwo', 'Forfour', '#1', '#3', 'Roadster'],
  'SsangYong / KGM': ['Torres', 'Torres EVX', 'Korando', 'Tivoli', 'Rexton', 'Musso Grand', 'Actyon', 'Actyon Sports', 'Kyron', 'Rodius'],
  Studebaker: ['Champion', 'Commander', 'Avanti', 'Lark', 'Golden Hawk'],
  Subaru: ['Forester', 'XV', 'Impreza', 'Outback', 'Legacy', 'Crosstrek', 'Levorg', 'BRZ', 'Solterra', 'WRX'],
  Suzuki: ['Swift', 'Vitara', 'Grand Vitara', 'Jimny', 'SX4', 'SX4 S-Cross', 'Baleno', 'Alto', 'Splash', 'Ignis', 'Liana', 'Samurai', 'Carry', 'Swace', 'Across'],
  SWM: ['G01', 'G01F', 'G03F', 'G05'],
  Syrena: ['100', '104', '105', 'Bosto', 'R-20'],

  // Ş - T
  Şamil: ['Şamil (Yerli Spor Otomobil)', 'Şamil 1.4', 'Şamil 1.6'],
  Tata: ['Xenon', 'Telcoline', 'Indica', 'Indigo', 'Marina', 'Safari', 'Vista', 'Manza'],
  Tesla: ['Model Y', 'Model 3', 'Model S', 'Model X', 'Cybertruck'],
  Tofaş: ['Şahin', 'Şahin S', 'Doğan', 'Doğan SLX', 'Doğan L', 'Doğan SL', 'Kartal', 'Kartal SLX', 'Kartal L', 'Kartal SL', 'Murat 131', 'Murat 124', 'Serçe'],
  Togg: ['T10X', 'T10F', 'T8X', 'T10S'],
  Toyota: ['Corolla', 'Yaris', 'Auris', 'C-HR', 'RAV4', 'Avensis', 'Hilux', 'Proace', 'Proace City', 'Aygo', 'Aygo X', 'Land Cruiser', 'Camry', 'Verso', 'Corolla Verso', 'Prius', 'Starlet', 'Carina', 'Celica', 'Supra', 'bZ4X'],
  Trabant: ['601', '1.1', 'P50', 'P60'],
  Triumph: ['Spitfire', 'TR6', 'TR7', 'Herald', 'Stag', 'Dolomite', 'TR4'],
  TVR: ['Chimaera', 'Griffith', 'Cerbera', 'Tuscan', 'Sagaris', 'Tamora'],

  // V
  Venturi: ['Atlantique', '300', '400 GT', '260'],
  Vignale: ['Gamine', 'Samantha', 'Eveline'],
  Volga: ['GAZ-24', 'GAZ-3102', 'GAZ-3110', 'Siber', 'GAZ-21', 'GAZ-31105'],
  Volkswagen: ['Passat', 'Golf', 'Polo', 'Caddy', 'Tiguan', 'Transporter', 'Caravelle', 'Crafter', 'Jetta', 'Arteon', 'Touareg', 'T-Roc', 'Taigo', 'T-Cross', 'Scirocco', 'Bora', 'Beetle', 'Amarok', 'CC', 'Touran', 'Sharan', 'ID.3', 'ID.4', 'ID.5', 'ID.7', 'ID. Buzz'],
  Volvo: ['S40', 'S60', 'S80', 'S90', 'V40', 'V40 Cross Country', 'V60', 'V90', 'XC40', 'XC60', 'XC90', 'EX30', 'EX90', 'C30', 'C70', '850'],
  Voyah: ['Free', 'Dream', 'Passion'],

  // W - Z
  Warszawa: ['M20', '203', '223', '204'],
  Wartburg: ['311', '312', '353', '1.3'],
  'W Motors': ['Lykan HyperSport', 'Fenyr SuperSport'],
  Zastava: ['101 / Skala', 'Yugo', 'Florida', 'Koral', '750'],
  ZIS: ['101', '110', '115'],
  ZiL: ['111', '114', '117', '4104', '41047'],
};

// Aliases for brand variations and Turkish characters
const BRAND_ALIASES: Record<string, string> = {
  mercedes: 'Mercedes-Benz',
  mercedesbenz: 'Mercedes-Benz',
  'mercedes benz': 'Mercedes-Benz',
  mb: 'Mercedes-Benz',
  citroen: 'Citroën',
  citroën: 'Citroën',
  skoda: 'Skoda',
  škoda: 'Skoda',
  tofas: 'Tofaş',
  tofaş: 'Tofaş',
  ssangyong: 'SsangYong / KGM',
  kgm: 'SsangYong / KGM',
  ssangyongkgm: 'SsangYong / KGM',
  vw: 'Volkswagen',
  volks: 'Volkswagen',
  volkswagen: 'Volkswagen',
  alfa: 'Alfa Romeo',
  alfaromeo: 'Alfa Romeo',
  rangerover: 'Land Rover',
  'range rover': 'Land Rover',
  landrover: 'Land Rover',
  minicooper: 'MINI',
  mini: 'MINI',
  chevy: 'Chevrolet',
  rollsroyce: 'Rolls-Royce',
  'rolls royce': 'Rolls-Royce',
  'de lorean': 'DMC',
  delorean: 'DMC',
  'iran khodro': 'Ikco',
  irankhodro: 'Ikco',
  dongfeng: 'DFM',
  moskvich: 'Moskwitsch',
  moskvitch: 'Moskwitsch',
  samil: 'Şamil',
  zil: 'ZiL',
  zis: 'ZIS',
  drmotor: 'DR Motor',
  'dr motor': 'DR Motor',
  wてもmotors: 'W Motors',
  wmotors: 'W Motors',
};

export const VEHICLE_CATALOG: Record<string, Record<string, EngineOption[]>> = {
  Volkswagen: {
    Passat: [
      { name: '1.5 eTSI Hibrit (150 HP) DSG (B9)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
      { name: '2.0 TDI (150 HP / 193 HP 4Motion) DSG (B9)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
      { name: '1.6 TDI (120 HP) DSG Otomatik (B8)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2023 },
      { name: '1.6 TDI (120 HP) Manuel (B8)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2015, endYear: 2020 },
      { name: '1.5 TSI (150 HP) DSG Otomatik (B8)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2023 },
      { name: '1.4 TSI (125 HP / 150 HP ACT) DSG (B8)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2019 },
      { name: '2.0 TDI (150 HP / 190 HP / 240 HP BiTDI) DSG (B8)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2023 },
      { name: '1.6 TDI (105 HP) DSG / Manuel (B7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2014 },
      { name: '1.4 TSI (122 HP / 160 HP Twincharger) DSG (B7)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2014 },
      { name: '2.0 TDI (140 HP / 177 HP) DSG (B7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2014 },
      { name: '1.6 Düz Hit Motor (102 HP) LPG/Benzin (B6)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2010 },
      { name: '1.9 TDI (105 HP) Manuel (B6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2009 },
      { name: '2.0 TDI (140 HP / 170 HP) DSG (B6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2005, endYear: 2010 },
    ],
    Golf: [
      { name: '1.0 eTSI Mild Hybrid (110 HP) DSG (Golf 8)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.5 eTSI Mild Hybrid (150 HP) DSG (Golf 8)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.0 TSI (110 HP) Manuel (Golf 8)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2020, endYear: 2026 },
      { name: '1.6 TDI (105 HP / 110 HP / 115 HP) DSG (Golf 7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2020 },
      { name: '1.2 TSI (105 HP / 110 HP) DSG / Manuel (Golf 7)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2017 },
      { name: '1.4 TSI (122 HP / 125 HP / 140 HP / 150 HP) DSG (Golf 7)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
      { name: '1.5 TSI (130 HP / 150 HP) DSG (Golf 7.5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2020 },
      { name: '1.6 TDI (105 HP) DSG / Manuel (Golf 6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2009, endYear: 2012 },
      { name: '1.6 Düz (102 HP) Hit Motor LPG (Golf 5/6)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2004, endYear: 2011 },
      { name: '1.9 TDI (105 HP) Manuel / DSG (Golf 5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2004, endYear: 2008 },
    ],
    Polo: [
      { name: '1.0 TSI (95 HP / 110 HP) DSG Otomatik (Polo 6)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.0 MPI (65 HP / 75 HP / 80 HP) Manuel (Polo 6)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2018, endYear: 2024 },
      { name: '1.6 TDI (95 HP) DSG / Manuel (Polo 6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2020 },
      { name: '1.2 TSI (90 HP / 105 HP) DSG / Manuel (Polo 5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2017 },
      { name: '1.4 TDI (75 HP / 90 HP) 3 Silindir DSG/Manuel (Polo 5.5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2014, endYear: 2017 },
      { name: '1.6 TDI (90 HP) DSG / Manuel (Polo 5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2009, endYear: 2014 },
      { name: '1.4 16V (85 HP) DSG / Manuel (Polo 5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2009, endYear: 2014 },
    ],
    Tiguan: [
      { name: '1.5 eTSI Hibrit (150 HP) DSG (Tiguan 3)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
      { name: '1.5 TSI (150 HP) DSG Otomatik (Tiguan 2)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2023 },
      { name: '1.4 TSI (125 HP / 150 HP) DSG / Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2019 },
      { name: '1.6 TDI (115 HP) Manuel (Tiguan 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2016, endYear: 2020 },
      { name: '2.0 TDI (150 HP / 190 HP) 4Motion DSG', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2023 },
    ],
    Caddy: [
      { name: '2.0 TDI (122 HP) DSG Otomatik (Caddy 5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '2.0 TDI (102 HP / 140 HP) DSG / Manuel (Caddy 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2020 },
      { name: '1.6 TDI (75 HP / 102 HP) DSG / Manuel (Caddy 3.5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2010, endYear: 2015 },
      { name: '1.9 TDI (105 HP) DSG / Manuel (Caddy 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2004, endYear: 2010 },
    ],
    Transporter: [
      { name: '2.0 TDI (150 HP / 204 HP BiTDI) DSG Otomatik (T6.1)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2024 },
      { name: '2.0 TDI (110 HP / 150 HP) Manuel (T6.1)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2019, endYear: 2024 },
      { name: '2.0 TDI (102 HP / 140 HP / 180 HP BiTDI) DSG/Manuel (T6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2019 },
      { name: '2.5 TDI (130 HP / 174 HP) 5 Silindir Manuel / Otomatik (T5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2003, endYear: 2009 },
      { name: '1.9 TDI (86 HP / 105 HP) (T5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2003, endYear: 2009 },
    ],
  },

  Renault: {
    Megane: [
      { name: '1.3 TCe (140 HP) EDC Otomatik (Megane 4)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.5 Blue dCi (115 HP) EDC Otomatik (Megane 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.5 dCi (90 HP / 110 HP) EDC / Manuel (Megane 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2019 },
      { name: '1.2 TCe (130 HP) EDC / Manuel (Megane 4)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2018 },
      { name: '1.6 16V (115 HP) Manuel (Megane 4)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2016, endYear: 2020 },
      { name: '1.5 dCi (110 HP) EDC Otomatik (Megane 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2010, endYear: 2015 },
      { name: '1.5 dCi (85 HP / 90 HP / 105 HP / 110 HP) Manuel (Megane 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2009, endYear: 2015 },
      { name: '1.5 dCi (80 HP / 85 HP / 100 HP / 105 HP) Manuel (Megane 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2003, endYear: 2008 },
      { name: '1.6 16V (115 HP) Manuel / BVA Otomatik (Megane 2)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2003, endYear: 2008 },
      { name: '1.6 16V / 8V (90 HP / 107 HP) RTE / RXT (Megane 1)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1996, endYear: 2002 },
    ],
    Clio: [
      { name: '1.0 TCe (90 HP / 100 HP) X-Tronic Otomatik (Clio 5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.0 SCe (65 HP / 72 HP) Manuel (Clio 5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2019, endYear: 2026 },
      { name: '1.5 Blue dCi (85 HP / 115 HP) Manuel (Clio 5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2019, endYear: 2022 },
      { name: '1.5 dCi (75 HP / 90 HP) Manuel (Clio 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2019 },
      { name: '1.5 dCi (90 HP) EDC Otomatik (Clio 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2019 },
      { name: '0.9 TCe (90 HP) Manuel (Clio 4)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2019 },
      { name: '1.2 16V (75 HP) Manuel (Clio 4)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2019 },
      { name: '1.5 dCi (65 HP / 75 HP / 85 HP / 105 HP) (Clio 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2012 },
      { name: '1.2 16V (75 HP) Manuel (Clio 3)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2012 },
    ],
    Fluence: [
      { name: '1.5 dCi (110 HP) EDC Otomatik (Fluence)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2010, endYear: 2016 },
      { name: '1.5 dCi (85 HP / 90 HP / 105 HP / 110 HP) Manuel (Fluence)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2009, endYear: 2016 },
      { name: '1.6 16V (110 HP / 115 HP) Manuel / CVT Otomatik (Fluence)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2009, endYear: 2016 },
    ],
    Symbol: [
      { name: '1.5 dCi (75 HP / 90 HP) Manuel / Easy-R (Symbol 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2013, endYear: 2021 },
      { name: '0.9 TCe (90 HP) / 1.2 16V (75 HP) (Symbol 3)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2013, endYear: 2020 },
      { name: '1.5 dCi (65 HP / 85 HP) (Symbol 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2008, endYear: 2013 },
      { name: '1.4 (75 HP) LPG/Benzin (Symbol 2)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2008, endYear: 2013 },
    ],
    Kangoo: [
      { name: '1.5 Blue dCi (95 HP / 115 HP) EDC / Manuel (Kangoo 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '1.5 dCi (75 HP / 90 HP / 110 HP) (Kangoo 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2008, endYear: 2021 },
      { name: '1.5 dCi (65 HP / 70 HP / 80 HP) (Kangoo 1)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 1998, endYear: 2008 },
    ],
    'Toros (R12)': [
      { name: '1.4 Karbüratörlü (60 HP) 4/5 İleri Manuel Toros', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1971, endYear: 2000 },
    ],
  },

  Fiat: {
    Egea: [
      { name: '1.5 T4 Hibrit (130 HP) DCT Otomatik (Makyajlı)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2022, endYear: 2026 },
      { name: '1.6 Multijet (130 HP) DCT Otomatik (Makyajlı)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '1.6 Multijet (130 HP) Manuel (Makyajlı)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2021, endYear: 2026 },
      { name: '1.3 Multijet (95 HP) Manuel (Euro 6D)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2015, endYear: 2026 },
      { name: '1.4 Fire (95 HP) Manuel (Euro 6)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2015, endYear: 2026 },
      { name: '1.6 Multijet (120 HP) DCT Otomatik (2015-2020)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2020 },
    ],
    'Egea Cross': [
      { name: '1.4 Fire (95 HP) Manuel Cross', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2021, endYear: 2026 },
      { name: '1.6 Multijet (130 HP) DCT Otomatik Cross', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '1.5 T4 Hibrit (130 HP) DCT Otomatik Cross', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2022, endYear: 2026 },
      { name: '1.3 Multijet (95 HP) Manuel Cross', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2021, endYear: 2026 },
    ],
    Doblo: [
      { name: '1.5 BlueHDi (130 HP) EAT8 Otomatik (Doblo 5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: '1.6 Multijet (105 HP / 120 HP) Manuel (Doblo 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2010, endYear: 2022 },
      { name: '1.3 Multijet (90 HP / 95 HP) Manuel (Doblo 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2010, endYear: 2022 },
      { name: '1.4 Fire (95 HP) Fabrikasyon LPG/Benzin (Doblo 4)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2010, endYear: 2022 },
      { name: '1.9 JTD / Multijet (100 HP / 105 HP) (Doblo 1/2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2001, endYear: 2009 },
      { name: '1.3 Multijet (70 HP / 75 HP) (Doblo 1/2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2004, endYear: 2009 },
    ],
    Fiorino: [
      { name: '1.3 Multijet (75 HP / 95 HP) Manuel (Euro 4/5/6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2007, endYear: 2026 },
      { name: '1.4 Fire / Eko LPG (77 HP) Fabrikasyon LPG', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2008, endYear: 2026 },
      { name: '1.3 Multijet Dualogic Otomatik (75 HP)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2008, endYear: 2016 },
    ],
    Linea: [
      { name: '1.3 Multijet (95 HP) Euro 5 Manuel (Yeni Kasa)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2018 },
      { name: '1.6 Multijet (105 HP) Manuel (Yeni Kasa)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2016 },
      { name: '1.4 Fire (77 HP) Manuel (Yeni Kasa)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2017 },
      { name: '1.3 Multijet (90 HP) Dualogic Otomatik (Eski Kasa)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2007, endYear: 2012 },
      { name: '1.3 Multijet (90 HP) Manuel (Eski Kasa)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2007, endYear: 2012 },
    ],
    Punto: [
      { name: '1.3 Multijet (75 HP / 90 HP / 95 HP) Dualogic/Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2018 },
      { name: '1.4 Fire (77 HP) Dualogic Otomatik / Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2005, endYear: 2018 },
    ],
  },

  Ford: {
    Focus: [
      { name: '1.5 EcoBlue (115 HP / 120 HP) 8 İleri Otomatik (Focus 4)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.0 EcoBoost Hibrit (125 HP / 155 HP) 7 İleri Otomatik (Focus 4)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.5 TDCi (120 HP) Powershift Otomatik (Focus 3.5)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2018 },
      { name: '1.6 TDCi (95 HP / 115 HP) 6 İleri Manuel (Focus 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2011, endYear: 2015 },
      { name: '1.6 Ti-VCT (125 HP) Powershift Otomatik (Focus 3)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2018 },
      { name: '1.6 TDCi (90 HP / 109 HP) Manuel (Focus 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2011 },
      { name: '1.6 Düz (100 HP / 115 HP) LPG (Focus 2)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2011 },
    ],
    Fiesta: [
      { name: '1.0 EcoBoost (100 HP) 6 İleri Otomatik (Fiesta 7)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2023 },
      { name: '1.5 TDCi (85 HP / 120 HP) Manuel (Fiesta 7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2017, endYear: 2021 },
      { name: '1.4 TDCi (68 HP / 70 HP) Manuel (Fiesta 5/6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2002, endYear: 2017 },
      { name: '1.5 TDCi (75 HP) Manuel (Fiesta 6)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2013, endYear: 2017 },
    ],
    Courier: [
      { name: '1.5 TDCi / EcoBlue (75 HP / 100 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2014, endYear: 2026 },
      { name: '1.0 EcoBoost (100 HP / 125 HP) 7 İleri Otomatik (Yeni Kasa)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: '1.6 TDCi (95 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2014, endYear: 2018 },
    ],
    Connect: [
      { name: '1.8 TDCi (75 HP / 90 HP / 110 HP) Tourneo Connect (Eski Kasa)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2002, endYear: 2013 },
      { name: '1.5 EcoBlue / TDCi (100 HP / 120 HP) 8 İleri Otomatik / Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2014, endYear: 2022 },
    ],
    Transit: [
      { name: '2.0 EcoBlue (130 HP / 170 HP / 185 HP) Manuel / 10 Otomatik', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2016, endYear: 2026 },
      { name: '2.2 TDCi (100 HP / 125 HP / 135 HP / 155 HP)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2006, endYear: 2016 },
    ],
  },

  Opel: {
    Astra: [
      { name: '1.2 Turbo (130 HP) 8 İleri EAT8 (Astra L)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2022, endYear: 2026 },
      { name: '1.5 D (130 HP) 8 İleri EAT8 (Astra L)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2022, endYear: 2026 },
      { name: '1.6 CDTI (136 HP) Otomatik (Astra K)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2021 },
      { name: '1.4 Turbo (150 HP) Otomatik (Astra K)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2021 },
      { name: '1.6 CDTI (136 HP) Otomatik (Astra J)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2014, endYear: 2020 },
      { name: '1.3 CDTI (95 HP) Manuel (Astra J)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2009, endYear: 2018 },
      { name: '1.4 Turbo (140 HP) Otomatik / Manuel (Astra J)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2009, endYear: 2020 },
      { name: '1.6 16V / Twinport (115 HP) LPG (Astra J / H)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2004, endYear: 2018 },
      { name: '1.3 CDTI (90 HP) 6 İleri Manuel (Astra H)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2005, endYear: 2013 },
    ],
    Corsa: [
      { name: '1.2 PureTech (75 HP / 100 HP / 130 HP) EAT8 / Manuel (Corsa F)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.5 D (102 HP) Manuel (Corsa F)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2019, endYear: 2023 },
      { name: '1.3 CDTI (75 HP / 95 HP) Manuel / Easytronic (Corsa D/E)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2006, endYear: 2019 },
      { name: '1.4 Otomatik (90 HP / 100 HP) (Corsa D/E)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2006, endYear: 2019 },
    ],
    Insignia: [
      { name: '1.6 CDTI (136 HP) Otomatik (Grand Sport / B)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2022 },
      { name: '1.5 Turbo (165 HP) Otomatik (Grand Sport / B)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2022 },
      { name: '1.6 CDTI (136 HP) Otomatik (Insignia A FL)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2017 },
      { name: '2.0 CDTI (130 HP / 160 HP) Otomatik (Insignia A)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2008, endYear: 2015 },
    ],
  },

  Peugeot: {
    '206': [
      { name: '1.4 HDI (68 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2001, endYear: 2012 },
      { name: '1.4 Benzin / LPG (75 HP) Manuel / Otomatik', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1998, endYear: 2012 },
    ],
    '208': [
      { name: '1.2 PureTech (100 HP / 130 HP) EAT8 Otomatik (208 II)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.5 BlueHDI (100 HP / 130 HP) EAT8 / Manuel (208 II)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2023 },
    ],
    '3008': [
      { name: '1.5 BlueHDI (130 HP) EAT8 Otomatik', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.2 PureTech (130 HP) EAT8 Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.6 PureTech (180 HP) EAT8 Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2024 },
    ],
  },

  Citroën: {
    C3: [
      { name: '1.2 PureTech (83 HP / 110 HP) EAT6 / Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2026 },
      { name: '1.5 BlueHDI (100 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2018, endYear: 2024 },
    ],
    'C-Elysée': [
      { name: '1.6 HDI / BlueHDI (92 HP / 100 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2022 },
      { name: '1.2 VTi / PureTech (72 HP / 82 HP) Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2012, endYear: 2020 },
    ],
    Berlingo: [
      { name: '1.5 BlueHDI (100 HP / 130 HP) EAT8 / Manuel (Berlingo 3)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.6 BlueHDI (100 HP / 120 HP) (Berlingo 2)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2015, endYear: 2018 },
    ],
  },

  Dacia: {
    Duster: [
      { name: '1.5 dCi (90 HP / 110 HP / 115 HP) 4x2 & 4x4 Manuel / EDC', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2010, endYear: 2024 },
      { name: '1.3 TCe (130 HP / 150 HP) EDC Otomatik / Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2024 },
      { name: '1.0 TCe ECO-G (100 HP) Fabrikasyon LPG', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2020, endYear: 2026 },
    ],
    Sandero: [
      { name: '1.0 TCe (90 HP) X-Tronic CVT Otomatik (Stepway)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '1.0 TCe ECO-G (100 HP) Fabrikasyon LPG (Stepway)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2021, endYear: 2026 },
      { name: '1.5 dCi (75 HP / 90 HP) Manuel (Stepway)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2008, endYear: 2020 },
    ],
  },

  Skoda: {
    Octavia: [
      { name: '1.0 e-TEC Mild Hybrid (110 HP) DSG (A8)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.5 e-TEC Mild Hybrid (150 HP) DSG (A8)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.6 TDI (115 HP / 105 HP) DSG / Manuel (A7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2020 },
      { name: '1.4 TSI (140 HP / 150 HP) DSG (A7)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
    ],
    Superb: [
      { name: '1.5 e-TEC / TSI (150 HP) DSG (B8/B9)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.6 TDI (120 HP) DSG Otomatik (B8)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2020 },
      { name: '2.0 TDI (150 HP / 190 HP / 200 HP) DSG (B8)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2024 },
    ],
  },

  Seat: {
    Leon: [
      { name: '1.0 eTSI Mild Hybrid (110 HP) DSG (Leon 4)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.5 eTSI Mild Hybrid (150 HP) DSG (Leon 4)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.6 TDI (110 HP / 115 HP) DSG / Manuel (Leon 5F)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2020 },
      { name: '1.2 TSI (105 HP / 110 HP) DSG / Manuel (Leon 5F)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2017 },
      { name: '1.4 TSI (125 HP / 140 HP / 150 HP FR) DSG (Leon 5F)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
    ],
  },

  Hyundai: {
    i20: [
      { name: '1.4 MPI 4 Silindir (100 HP) 6 İleri Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2014, endYear: 2026 },
      { name: '1.0 T-GDI (100 HP) 7 İleri DCT Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.2 MPI Düz Motor (84 HP) Manuel', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 2014, endYear: 2026 },
      { name: '1.4 CRDI (90 HP) 6 İleri Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2014, endYear: 2019 },
    ],
    Accent: [
      { name: '1.6 CRDI (128 HP / 136 HP) DCT / Manuel (Accent Blue)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2019 },
      { name: '1.4 VVT / D-CVVT (100 HP / 107 HP) Otomatik / Manuel (Accent Blue)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2011, endYear: 2019 },
      { name: '1.5 CRDI VGT (110 HP) Manuel (Accent Era)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2006, endYear: 2012 },
      { name: '1.4 DOHC (97 HP) LPG/Benzin (Accent Era)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 2006, endYear: 2012 },
    ],
    Tucson: [
      { name: '1.6 CRDI (136 HP) 4x2 / 4x4 DCT Otomatik', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2026 },
      { name: '1.6 T-GDI (180 HP) 4x4 DCT Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: '1.6 T-GDI Hibrit (230 HP) Otomatik', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
    ],
  },

  Honda: {
    Civic: [
      { name: '1.5 VTEC Turbo (182 HP) CVT Otomatik (FE / FC5)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2026 },
      { name: '1.5 e:HEV Hibrit (184 HP) e-CVT (Civic 11)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2022, endYear: 2026 },
      { name: '1.6 i-VTEC ECO Fabrikasyon LPG (125 HP) Otomatik (FC5 / FB7 / FD6)', fuelType: FuelType.LPG, transmission: TransmissionType.AUTOMATIC, startYear: 2006, endYear: 2021 },
      { name: '1.6 i-DTEC Dizel (120 HP) 9 İleri ZF Otomatik / Manuel (FC5 / FK7)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2021 },
    ],
  },

  Toyota: {
    Corolla: [
      { name: '1.8 Hibrit (122 HP / 140 HP) e-CVT Otomatik (Corolla 12)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '1.5 Dynamic Force (125 HP) Multidrive S Otomatik (Corolla 12)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2020, endYear: 2026 },
      { name: '1.4 D-4D (90 HP) MultiMode M/M Otomatik (Corolla 11)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
      { name: '1.6 Valvematic (132 HP) Multidrive S Otomatik (Corolla 11)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
      { name: '1.6 VVT-i (110 HP) Tam Otomatik / Manuel (Sol / Terra)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2002, endYear: 2006 },
    ],
  },

  Tofaş: {
    Şahin: [
      { name: '1.6 ie Enjeksiyonlu (80 HP) LPG/Benzin (1998-2002)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1998, endYear: 2002 },
      { name: '1.6 S / Düz Karbüratörlü (80 HP) LPG (1993-1998)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1993, endYear: 1998 },
    ],
    Doğan: [
      { name: '1.6 SLX ie Enjeksiyonlu (86 HP / 96 HP) (1998-2002)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1998, endYear: 2002 },
      { name: '1.6 SLX Karbüratörlü Yüksek Torpido (83 HP) (1993-1997)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1993, endYear: 1997 },
    ],
    Kartal: [
      { name: '1.6 SLX ie Enjeksiyonlu Station Wagon (86 HP) (1998-2002)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1998, endYear: 2002 },
    ],
    Serçe: [
      { name: '1.3 Karbüratörlü (65 HP) LPG (1984-1995)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL, startYear: 1984, endYear: 1995 },
    ],
    'Murat 131': [
      { name: '1.3 / 1.6 Karbüratörlü (65 HP / 75 HP) (1977-1987)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.MANUAL, startYear: 1977, endYear: 1987 },
    ],
  },

  BMW: {
    '3 Serisi': [
      { name: '320i 1.6 Turbo (170 HP) 8 İleri Steptronic (G20)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '320d 2.0 (190 HP) xDrive 8 İleri (G20)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '320i ED 1.6 TwinPower (170 HP) 8 İleri ZF (F30)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2018 },
      { name: '318i 1.5 3 Silindir (136 HP) 8 İleri ZF (F30 LCI)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2018 },
      { name: '320d 2.0 (184 HP / 190 HP B47) 8 İleri ZF (F30)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2012, endYear: 2018 },
    ],
    '5 Serisi': [
      { name: '520i 1.6 Turbo (170 HP) 8 İleri ZF (G30)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2023 },
      { name: '520d 2.0 (190 HP) xDrive 8 İleri ZF (G30)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2017, endYear: 2023 },
      { name: '520i 1.6 Turbo (170 HP) 8 İleri ZF (F10)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2013, endYear: 2016 },
      { name: '520d 2.0 (184 HP / 190 HP) 8 İleri ZF (F10)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2010, endYear: 2016 },
    ],
  },

  'Mercedes-Benz': {
    'C-Serisi': [
      { name: 'C 200 4MATIC 1.5 Mild Hybrid (204 HP) 9G-Tronic (W206)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2021, endYear: 2026 },
      { name: 'C 200 d 1.6 Dizel (160 HP OM654) 9G-Tronic (W205 FL)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2018, endYear: 2020 },
      { name: 'C 200 d 1.6 Dizel (136 HP OM626) 7G-Tronic (W205)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2015, endYear: 2018 },
      { name: 'C 180 1.6 Turbo (156 HP) 7G / 9G-Tronic (W205)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2014, endYear: 2020 },
      { name: 'C 180 Kompressor / CGI 1.6 (156 HP) 5G / 7G-Tronic (W204)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2007, endYear: 2013 },
    ],
    'E-Serisi': [
      { name: 'E 180 1.5 Mild Hybrid (170 HP) 9G-Tronic (W214)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: 'E 220 d 2.0 Mild Hybrid (197 HP) 9G-Tronic (W214)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: 'E 180 1.6 Turbo (156 HP) 9G-Tronic (W213)', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2023 },
      { name: 'E 220 d 2.0 (194 HP) 9G-Tronic (W213)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2016, endYear: 2023 },
    ],
    Vito: [
      { name: '114 CDI / 119 CDI 2.0 (136 HP / 190 HP) 9G-Tronic (W447)', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC, startYear: 2019, endYear: 2026 },
      { name: '111 CDI 1.6 Dizel (114 HP Renault OM622) Manuel (W447)', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL, startYear: 2014, endYear: 2019 },
    ],
  },

  Togg: {
    T10X: [
      { name: 'V1 RWD Standart Menzil (218 HP / 314 km)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: 'V2 RWD Uzun Menzil (218 HP / 523 km)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC, startYear: 2023, endYear: 2026 },
      { name: 'V2 AWD Çift Motor (435 HP / 468 km)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
    ],
    T10F: [
      { name: 'RWD Standart / Uzun Menzil Fastback (218 HP)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
      { name: 'AWD Çift Motor Fastback (435 HP)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC, startYear: 2024, endYear: 2026 },
    ],
  },
};

const ALL_VEHICLE_DATABASE: Record<string, string[]> = rawAllVehicles as Record<string, string[]>;

export function normalizeBrandName(b: string): string {
  if (!b) return '';
  return b
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// Returns all brands with popular brands on top
export function getCarBrands(): string[] {
  const globalBrands = Object.keys(ALL_VEHICLE_DATABASE);
  const otherBrands = globalBrands
    .filter((b) => !POPULAR_CAR_BRANDS.some((p) => normalizeBrandName(p) === normalizeBrandName(b)))
    .sort((a, b) => a.localeCompare(b, 'tr'));

  return [...POPULAR_CAR_BRANDS, ...otherBrands];
}

// Module-level cache — computed once per brand
const _modelsCache = new Map<string, string[]>();

// Returns models for a brand (prioritizing comprehensive Turkish/European market models)
export function getModelsForBrand(brand: string): string[] {
  if (!brand) return [];
  const cleanBrand = normalizeBrandName(brand);

  if (_modelsCache.has(cleanBrand)) return _modelsCache.get(cleanBrand)!;

  // Check alias if any
  const canonicalBrand = BRAND_ALIASES[cleanBrand];

  // 1. Primary Source: TURKISH_MARKET_VEHICLES
  let primaryModels: string[] = [];
  const marketKey = Object.keys(TURKISH_MARKET_VEHICLES).find((b) => {
    return normalizeBrandName(b) === cleanBrand || (canonicalBrand && normalizeBrandName(b) === normalizeBrandName(canonicalBrand));
  });
  if (marketKey && TURKISH_MARKET_VEHICLES[marketKey]) {
    primaryModels = TURKISH_MARKET_VEHICLES[marketKey];
  }

  // 2. Secondary Source: Curated VEHICLE_CATALOG with engine specs
  const curatedKey = Object.keys(VEHICLE_CATALOG).find((b) => {
    return normalizeBrandName(b) === cleanBrand || (canonicalBrand && normalizeBrandName(b) === normalizeBrandName(canonicalBrand));
  });
  const curatedModels = curatedKey ? Object.keys(VEHICLE_CATALOG[curatedKey]) : [];

  // 3. Fallback/Supplement: Global Database Models for this brand
  const globalKey = Object.keys(ALL_VEHICLE_DATABASE).find((b) => {
    return normalizeBrandName(b) === cleanBrand || (canonicalBrand && normalizeBrandName(b) === normalizeBrandName(canonicalBrand));
  });
  const rawGlobalModels = globalKey ? ALL_VEHICLE_DATABASE[globalKey] : [];

  // Filter out noisy trailer/chassis/motorcycle models from global DB if we already have good primary models
  const cleanGlobalModels = rawGlobalModels.filter((m) => {
    const lower = m.toLowerCase();
    return (
      !lower.includes('trailer') &&
      !lower.includes('chassis') &&
      !lower.includes('motorcycle') &&
      !lower.includes('golf cart') &&
      !/^\d{4,}$/.test(m.trim())
    );
  });

  // Combine: primary first (preserve popular ranking order), then curated, then remaining global models sorted alphabetically
  const seen = new Set<string>();
  const result: string[] = [];

  for (const m of [...primaryModels, ...curatedModels]) {
    const trimmed = m.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }

  const additionalGlobal: string[] = [];
  for (const m of cleanGlobalModels) {
    const trimmed = m.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      additionalGlobal.push(trimmed);
    }
  }
  additionalGlobal.sort((a, b) => a.localeCompare(b, 'tr'));

  const finalModels = [...result, ...additionalGlobal];
  _modelsCache.set(cleanBrand, finalModels);
  return finalModels;
}

// Standard fallback engine options when exact model engine isn't in spec catalog
const DEFAULT_ENGINE_OPTIONS: EngineOption[] = [
  { name: '1.6 Dizel (115 HP) Manuel', fuelType: FuelType.DIESEL, transmission: TransmissionType.MANUAL },
  { name: '1.6 Dizel (120 HP / 136 HP) Otomatik', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC },
  { name: '1.5 / 1.6 Benzin (120 HP) Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC },
  { name: '1.0 / 1.2 Turbo Benzin (100 HP) Otomatik', fuelType: FuelType.GASOLINE, transmission: TransmissionType.AUTOMATIC },
  { name: '1.4 / 1.6 Benzin & LPG (Manuel)', fuelType: FuelType.LPG, transmission: TransmissionType.MANUAL },
  { name: '1.5 / 1.8 Hibrit (Otomatik)', fuelType: FuelType.HYBRID, transmission: TransmissionType.AUTOMATIC },
  { name: '2.0 Dizel (150 HP / 190 HP) Otomatik', fuelType: FuelType.DIESEL, transmission: TransmissionType.AUTOMATIC },
  { name: '%100 Elektrikli (EV)', fuelType: FuelType.ELECTRIC, transmission: TransmissionType.AUTOMATIC },
];

// Returns engines for brand and model FILTERED BY YEAR
export function getEnginesForModelAndYear(
  brand: string,
  model: string,
  year?: number | string
): EngineOption[] {
  if (!brand || !model) return DEFAULT_ENGINE_OPTIONS;

  const cleanBrand = normalizeBrandName(brand);
  const canonicalBrand = BRAND_ALIASES[cleanBrand];

  const brandKey = Object.keys(VEHICLE_CATALOG).find(
    (b) => normalizeBrandName(b) === cleanBrand || (canonicalBrand && normalizeBrandName(b) === normalizeBrandName(canonicalBrand))
  );

  if (brandKey) {
    const cleanModel = model.toLowerCase().trim();
    const modelKey = Object.keys(VEHICLE_CATALOG[brandKey]).find(
      (m) => m.toLowerCase().trim() === cleanModel || cleanModel.startsWith(m.toLowerCase().trim())
    );

    if (modelKey) {
      const allEngines = VEHICLE_CATALOG[brandKey][modelKey];
      const numYear = year ? Number(year) : null;

      if (numYear && !isNaN(numYear)) {
        const yearSpecific = allEngines.filter(
          (eng) =>
            (!eng.startYear || numYear >= eng.startYear) &&
            (!eng.endYear || numYear <= eng.endYear)
        );

        if (yearSpecific.length > 0) {
          return yearSpecific;
        }
      }

      return allEngines;
    }
  }

  return DEFAULT_ENGINE_OPTIONS;
}

// Backward compatibility helper
export function getEnginesForModel(brand: string, model: string): EngineOption[] {
  return getEnginesForModelAndYear(brand, model);
}
