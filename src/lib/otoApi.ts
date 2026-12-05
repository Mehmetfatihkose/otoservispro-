/**
 * OtoAPI (https://otoapi.net/api/v1) İstemci ve Entegrasyon Kütüphanesi
 * 
 * Türkiye ve Dünya araç marka, model, yıl, motor ve teknik özellik verilerini sağlar.
 * 
 * Özellikler:
 * - API Key yönetimi (.env OTOAPI_KEY)
 * - İstekler arası rate-limit koruması (min 200ms)
 * - Otomatik bellek önbelleği (Cache) ile günlük 50 istek kotasını korur
 */

const BASE_URL = 'https://otoapi.net/api/v1';

export interface OtoApiResponse<T> {
  ok: boolean;
  data: T;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface OtoApiUsage {
  plan: string;
  daily: {
    used: number;
    limit: number;
    remaining: number;
  };
  monthly: {
    used: number;
    limit: number;
    remaining: number;
  };
}

export interface OtoApiStats {
  brands: number;
  models: number;
  cars: number;
}

export interface OtoApiBrand {
  id: number;
  name: string;
  slug: string;
}

export interface OtoApiModel {
  id: number;
  brand_id: number;
  name: string;
  slug: string;
}

export interface OtoApiCarSummary {
  id: number;
  brand_id: number;
  model_id: number;
  year: number;
  name: string;
  power_hp?: number;
  body_type?: string;
  drive_type?: string;
  fuel_type?: string;
}

export interface OtoApiCarDetail {
  id: number;
  name: string;
  brand?: { id: number; name: string };
  model?: { id: number; name: string };
  year?: number;
  specs?: Record<string, Record<string, string>>;
}

// Basit bellek içi önbellek (In-Memory Cache) - Kotayı korumak için
const memoryCache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 saat önbellekte tut

let lastRequestTime = 0;

/**
 * OtoAPI'ye güvenli, limit korumalı istek atar
 */
async function fetchOtoApi<T>(endpoint: string, params: Record<string, any> = {}, useCache = true): Promise<OtoApiResponse<T>> {
  const apiKey = process.env.OTOAPI_KEY;
  if (!apiKey) {
    return {
      ok: false,
      data: null as any,
      error: {
        code: 'MISSING_API_KEY',
        message: 'OTOAPI_KEY tanımlanmamış. Lütfen .env dosyasına OTOAPI_KEY=oa_... ekleyin.',
      },
    };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      searchParams.append(key, String(val));
    }
  });

  const queryStr = searchParams.toString();
  const url = `${BASE_URL}${endpoint}${queryStr ? `?${queryStr}` : ''}`;
  const cacheKey = url;

  // Önbellek kontrolü
  if (useCache && memoryCache.has(cacheKey)) {
    const cached = memoryCache.get(cacheKey)!;
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  // Rate limit koruması: istekler arası en az 250ms beklet
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 250) {
    await new Promise((resolve) => setTimeout(resolve, 250 - elapsed));
  }
  lastRequestTime = Date.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-API-Key': apiKey,
      },
      next: { revalidate: 3600 }, // Next.js ISR cache desteği
    });

    const json = await response.json();

    if (json.ok && useCache) {
      memoryCache.set(cacheKey, { timestamp: Date.now(), data: json });
    }

    return json;
  } catch (err: any) {
    return {
      ok: false,
      data: null as any,
      error: {
        code: 'NETWORK_ERROR',
        message: err.message || 'OtoAPI sunucusuna bağlanırken hata oluştu.',
      },
    };
  }
}

/**
 * 1. API Kotasını ve Kullanım Durumunu Getir
 */
export async function getOtoApiUsage() {
  return fetchOtoApi<OtoApiUsage>('/usage', {}, false);
}

/**
 * 2. Genel Katalog İstatistiklerini Getir
 */
export async function getOtoApiStats() {
  return fetchOtoApi<OtoApiStats>('/stats', {}, true);
}

/**
 * 3. Marka Listesini Getir veya Ara
 */
export async function getOtoApiBrands(search?: string, offset = 0) {
  return fetchOtoApi<OtoApiBrand[]>('/brands', { q: search, offset });
}

/**
 * 4. Belirli bir Markaya Ait Modelleri Getir
 */
export async function getOtoApiModels(brandId: number, search?: string, offset = 0) {
  return fetchOtoApi<OtoApiModel[]>('/models', { brand_id: brandId, q: search, offset });
}

/**
 * 5. Belirli bir Modele Ait Üretim Yıllarını Getir
 */
export async function getOtoApiYears(modelId: number, offset = 0) {
  return fetchOtoApi<number[]>('/years', { model_id: modelId, offset });
}

/**
 * 6. Marka, Model ve Yıla Göre Araç / Motor Varyantlarını Getir
 */
export async function getOtoApiCars(params: { brand_id?: number; model_id?: number; year?: number; offset?: number }) {
  return fetchOtoApi<OtoApiCarSummary[]>('/cars', params);
}

/**
 * 7. Belirli bir Aracın Detaylı Teknik Özelliklerini Getir
 */
export async function getOtoApiCarDetail(carId: number) {
  return fetchOtoApi<OtoApiCarDetail>(`/cars/${carId}`);
}
