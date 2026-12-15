import { z } from 'zod';
import { getDashboard } from '@/lib/quality';

const schema = z.object({ question: z.string().trim().min(1).max(500) });

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: '질문을 입력해 주세요.' }, { status: 400 });
    const question = parsed.data.question;
    const { definitions, metrics, batches, actions } = await getDashboard();
    const match = question.match(/(?:배치|batch|#)\s*[-#]?\s*0*(\d+)/i);
    if (match) {
      const batch = batches.find((item) => item.id === Number(match[1]));
      if (!batch) return Response.json({ text: '해당 배치를 찾을 수 없습니다.' });
      const related = actions.filter((action) => action.batch_id === batch.id);
      return Response.json({ text: `배치 #${batch.id}의 DB 조회 결과입니다. 시정조치 ${related.length}건이 등록되어 있습니다.`, headers: ['배치', '생산 수량', '불량률 (개/1,000개)', '품질 점수', '판정'], rows: [[`#${batch.id}`, batch.production_volume.toLocaleString('ko-KR'), batch.defect_rate.toFixed(2), batch.quality_score.toFixed(1), batch.is_risk ? '위험' : '정상']] });
    }
    if (/조치|capa/i.test(question)) {
      const counts = ['open', 'in_progress', 'done'].map((status) => actions.filter((action) => action.status === status).length);
      return Response.json({ text: `등록된 시정조치는 총 ${actions.length.toLocaleString('ko-KR')}건입니다.`, headers: ['미착수', '진행 중', '완료'], rows: [counts.map(String)] });
    }
    if (/위험|risk/i.test(question)) {
      const risky = batches.filter((batch) => batch.is_risk).sort((a, b) => b.defect_rate - a.defect_rate);
      return Response.json({ text: `위험 배치는 ${risky.length.toLocaleString('ko-KR')}건입니다. 아래는 불량률 상위 5건입니다. (모의 기준 ${definitions.batchRisk.operator === 'gte' ? '이상' : '이하'} ${definitions.batchRisk.value} ${definitions.batchRisk.unit})`, headers: ['배치', '불량률 (개/1,000개)', '품질 점수'], rows: risky.slice(0, 5).map((batch) => [`#${batch.id}`, batch.defect_rate.toFixed(2), batch.quality_score.toFixed(1)]) });
    }
    if (/평균|불량|품질|생산|전체|요약|kpi/i.test(question)) {
      return Response.json({ text: '현재 DB 전체 배치와 모의 기준 API 정의로 계산한 지표입니다.', headers: ['지표', '값', '단위'], rows: metrics.map((metric) => [metric.name, metric.value.toLocaleString('ko-KR', { maximumFractionDigits: 2 }), metric.unit]) });
    }
    return Response.json({ text: '지원하는 질문: 전체 품질 요약, 위험 배치, 시정조치 현황, 배치 123 조회. 예시 질문을 선택하거나 이 범위에서 질문해 주세요.' });
  } catch (error) {
    console.error('Chat query failed', error);
    return Response.json({ error: '질문을 처리하지 못했습니다. DB와 Mock API 연결을 확인해 주세요.' }, { status: 503 });
  }
}
