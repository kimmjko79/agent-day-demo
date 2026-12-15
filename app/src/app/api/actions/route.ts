import { z } from 'zod';
import { pool } from '@/lib/db';

const actionSchema = z.object({
  id: z.number().int().positive().optional(),
  batch_id: z.number().int().positive(),
  description: z.string().trim().min(1).max(2000),
  owner: z.string().trim().min(1).max(100),
  status: z.enum(['open', 'in_progress', 'done']),
});

export async function POST(request: Request) {
  try {
    const parsed = actionSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: '배치, 조치 내용, 담당자와 상태를 확인해 주세요.' }, { status: 400 });
    const { id, batch_id, description, owner, status } = parsed.data;
    const result = id
      ? await pool.query('UPDATE corrective_actions SET description=$1, owner=$2, status=$3, updated_at=now() WHERE id=$4 AND batch_id=$5 RETURNING id', [description, owner, status, id, batch_id])
      : await pool.query('INSERT INTO corrective_actions (batch_id, description, owner, status) SELECT id, $2, $3, $4 FROM production_batches WHERE id=$1 RETURNING id', [batch_id, description, owner, status]);
    if (!result.rowCount) return Response.json({ error: '배치 또는 조치를 찾을 수 없습니다.' }, { status: 404 });
    return Response.json({ id: result.rows[0].id });
  } catch (error) {
    console.error('Action save failed', error);
    return Response.json({ error: '시정조치를 저장하지 못했습니다.' }, { status: 500 });
  }
}
