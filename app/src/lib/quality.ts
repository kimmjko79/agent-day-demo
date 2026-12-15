import { z } from 'zod';
import { pool } from '@/lib/db';
import { env } from '@/config/env';

const field = z.enum(['id', 'defect_rate', 'quality_score', 'production_volume']);
const comparison = z.object({ operator: z.enum(['gte', 'lte']), value: z.number().finite() });
const filter = comparison.extend({ field });
const definitionSchema = z.object({
  source: z.string().min(1),
  batchRisk: comparison.extend({ field: z.literal('defect_rate'), unit: z.string() }),
  metrics: z.array(z.object({
    id: z.string(), name: z.string(), aggregation: z.enum(['avg', 'count', 'sum']),
    field, unit: z.string(), filter: filter.optional(), risk: comparison.nullable(),
  })).min(1),
});

export type Definitions = z.infer<typeof definitionSchema>;
export type Metric = Definitions['metrics'][number] & { value: number; isRisk: boolean };
export type Action = { id: number; batch_id: number; description: string; owner: string; status: 'open' | 'in_progress' | 'done'; updated_at: string };
export type Batch = { id: number; production_volume: number; defect_rate: number; quality_score: number; defect_status: number; action_count: number; is_risk: boolean };

export async function getDefinitions() {
  const response = await fetch(`${env.API_BASE_URL}/quality/kpis`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`품질 기준 API 오류 (${response.status})`);
  return definitionSchema.parse(await response.json());
}

function isRisk(value: number, rule: { operator: 'gte' | 'lte'; value: number } | null) {
  return rule ? (rule.operator === 'gte' ? value >= rule.value : value <= rule.value) : false;
}

export async function getMetrics(definitions: Definitions): Promise<Metric[]> {
  return Promise.all(definitions.metrics.map(async (metric) => {
    // Field names and operators have been validated against the allowlist above.
    const where = metric.filter ? ` WHERE ${metric.filter.field} ${metric.filter.operator === 'gte' ? '>=' : '<='} $1` : '';
    const result = await pool.query<{ value: string | null }>(
      `SELECT ${metric.aggregation.toUpperCase()}(${metric.field}) AS value FROM production_batches${where}`,
      metric.filter ? [metric.filter.value] : [],
    );
    if (result.rows[0].value === null) throw new Error(`지표에 계산할 데이터가 없습니다: ${metric.id}`);
    const value = Number(result.rows[0].value);
    return { ...metric, value, isRisk: isRisk(value, metric.risk) };
  }));
}

export async function getDashboard() {
  const definitions = await getDefinitions();
  const risk = definitions.batchRisk;
  const operator = risk.operator === 'gte' ? '>=' : '<=';
  const [metrics, batches, actions] = await Promise.all([
    getMetrics(definitions),
    pool.query<Batch>(`SELECT b.id, b.production_volume, b.defect_rate, b.quality_score, b.defect_status,
      (SELECT count(*)::int FROM corrective_actions a WHERE a.batch_id = b.id) AS action_count,
      b.${risk.field} ${operator} $1 AS is_risk
      FROM production_batches b ORDER BY b.id`, [risk.value]),
    pool.query<Action>('SELECT id, batch_id, description, owner, status, updated_at FROM corrective_actions ORDER BY updated_at DESC, id DESC'),
  ]);
  return { definitions, metrics, batches: batches.rows, actions: actions.rows };
}
