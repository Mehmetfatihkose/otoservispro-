import { NextRequest, NextResponse } from 'next/server';
import {
  getOtoApiUsage,
  getOtoApiStats,
  getOtoApiBrands,
  getOtoApiModels,
  getOtoApiYears,
  getOtoApiCars,
  getOtoApiCarDetail,
} from '@/lib/otoApi';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const action = searchParams.get('action') || 'stats';

  try {
    switch (action) {
      case 'usage': {
        const data = await getOtoApiUsage();
        return NextResponse.json(data);
      }

      case 'stats': {
        const data = await getOtoApiStats();
        return NextResponse.json(data);
      }

      case 'brands': {
        const q = searchParams.get('q') || undefined;
        const offset = Number(searchParams.get('offset')) || 0;
        const data = await getOtoApiBrands(q, offset);
        return NextResponse.json(data);
      }

      case 'models': {
        const brandId = Number(searchParams.get('brandId'));
        if (!brandId) {
          return NextResponse.json({ ok: false, error: { message: 'brandId parametresi gereklidir' } }, { status: 400 });
        }
        const q = searchParams.get('q') || undefined;
        const offset = Number(searchParams.get('offset')) || 0;
        const data = await getOtoApiModels(brandId, q, offset);
        return NextResponse.json(data);
      }

      case 'years': {
        const modelId = Number(searchParams.get('modelId'));
        if (!modelId) {
          return NextResponse.json({ ok: false, error: { message: 'modelId parametresi gereklidir' } }, { status: 400 });
        }
        const offset = Number(searchParams.get('offset')) || 0;
        const data = await getOtoApiYears(modelId, offset);
        return NextResponse.json(data);
      }

      case 'cars': {
        const brand_id = searchParams.get('brandId') ? Number(searchParams.get('brandId')) : undefined;
        const model_id = searchParams.get('modelId') ? Number(searchParams.get('modelId')) : undefined;
        const year = searchParams.get('year') ? Number(searchParams.get('year')) : undefined;
        const offset = Number(searchParams.get('offset')) || 0;

        const data = await getOtoApiCars({ brand_id, model_id, year, offset });
        return NextResponse.json(data);
      }

      case 'detail': {
        const carId = Number(searchParams.get('carId'));
        if (!carId) {
          return NextResponse.json({ ok: false, error: { message: 'carId parametresi gereklidir' } }, { status: 400 });
        }
        const data = await getOtoApiCarDetail(carId);
        return NextResponse.json(data);
      }

      default:
        return NextResponse.json(
          { ok: false, error: { message: `Geçersiz action: ${action}` } },
          { status: 400 }
        );
    }
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: { message: error.message || 'Sunucu hatası' } },
      { status: 500 }
    );
  }
}
