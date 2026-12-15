import { getDashboard } from '@/lib/quality';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return Response.json(await getDashboard());
  } catch (error) {
    console.error('Dashboard load failed', error);
    return Response.json({ error: '데이터 또는 품질 기준을 불러오지 못했습니다. DB와 Mock API 연결을 확인해 주세요.' }, { status: 503 });
  }
}
