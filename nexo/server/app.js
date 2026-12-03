import express from 'express';
import { randomUUID } from 'node:crypto';
import { cleanDemand, validateDemand, validateEvaluation, STAGES } from '../shared/domain.js';

const parseJson = value => typeof value === 'string' ? JSON.parse(value) : value;
export function fromRow(row) {
  return { id: `NEX-${String(row.id).padStart(3, '0')}`, title: row.title, description: row.description,
    sector: row.sector, requester: row.requester, assignee: row.assignee, status: row.status,
    impact: row.impact, urgency: row.urgency, dueDate: row.due_date ? (typeof row.due_date === 'string' ? row.due_date.slice(0,10) : row.due_date.toISOString().slice(0,10)) : '',
    blocked: Boolean(row.blocked), blocker: row.blocker, history: parseJson(row.history),
    createdAt: new Date(row.created_at).toISOString(), updatedAt: new Date(row.updated_at).toISOString() };
}
function numericId(id) {
  if (!/^NEX-\d{3,10}$/.test(id)) return null;
  const value = Number(id.slice(4));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
export function createApi(pool, { staticDirectory } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));
  app.get('/api/health', async (_req,res) => { await pool.query('SELECT 1'); res.json({ status: 'ok', storage: 'mysql' }); });
  app.get('/api/workspace', async (_req,res) => {
    const [[rows],[evaluations]] = await Promise.all([pool.query('SELECT * FROM demands ORDER BY id'),pool.query('SELECT * FROM evaluations ORDER BY created_at')]);
    res.json({ demands: rows.map(fromRow), evaluations: evaluations.map(e => ({ id: e.id, participant: e.participant, firstView: e.first_view, planilhaTime: Number(e.planilha_time), kanbanTime: Number(e.kanban_time), planilhaCorrect: e.planilha_correct, kanbanCorrect: e.kanban_correct, feedback: e.feedback, snapshot: parseJson(e.snapshot), createdAt: new Date(e.created_at).toISOString() })) });
  });
  async function save(req,res) {
    const errors = validateDemand(req.body);
    if (errors.length) return res.status(400).json({ error: errors[0] });
    const d = cleanDemand(req.body), now = new Date();
    let id = req.params.id ? numericId(req.params.id) : null;
    let existing = null;
    if (req.params.id) {
      if (!id) return res.status(400).json({ error: 'Identificador inválido.' });
      const [[row]] = await pool.execute('SELECT * FROM demands WHERE id=?', [id]);
      if (!row) return res.status(404).json({ error: 'Demanda não encontrada.' });
      existing = fromRow(row);
    }
    const text = !existing ? 'Demanda registrada.' : existing.status !== d.status ? `Etapa alterada para ${STAGES.find(s => s.id === d.status).name}.` : 'Informações da demanda atualizadas.';
    const history = [...(existing?.history || []), { at: now.toISOString(), text }];
    const values = [d.title,d.description,d.sector,d.requester,d.assignee,d.status,d.impact,d.urgency,d.dueDate || null,d.blocked,d.blocker,JSON.stringify(history)];
    if (existing) await pool.execute('UPDATE demands SET title=?,description=?,sector=?,requester=?,assignee=?,status=?,impact=?,urgency=?,due_date=?,blocked=?,blocker=?,history=?,updated_at=? WHERE id=?', [...values,now,id]);
    else { const [result] = await pool.execute('INSERT INTO demands (title,description,sector,requester,assignee,status,impact,urgency,due_date,blocked,blocker,history,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [...values,now,now]); id = result.insertId; }
    const [[row]] = await pool.execute('SELECT * FROM demands WHERE id=?', [id]);
    res.status(existing ? 200 : 201).json(fromRow(row));
  }
  app.post('/api/demands',save);
  app.put('/api/demands/:id',save);
  app.delete('/api/demands/:id',async(req,res) => {
    const id = numericId(req.params.id); if (!id) return res.status(400).json({ error: 'Identificador inválido.' });
    const [result] = await pool.execute('DELETE FROM demands WHERE id=?',[id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Demanda não encontrada.' });
    res.json({ success: true });
  });
  app.post('/api/evaluations',async(req,res) => {
    const error = validateEvaluation(req.body); if (error) return res.status(400).json({ error });
    const e = req.body;
    if (!Array.isArray(e.snapshot) || e.snapshot.length !== 5) return res.status(400).json({ error: 'O teste precisa de uma base fixa de cinco demandas.' });
    const saved = { id: randomUUID(), participant: e.participant, firstView: e.firstView, planilhaTime: Number(e.planilhaTime), kanbanTime: Number(e.kanbanTime), planilhaCorrect: Number(e.planilhaCorrect), kanbanCorrect: Number(e.kanbanCorrect), feedback: e.feedback.trim(), snapshot: e.snapshot, createdAt: new Date().toISOString() };
    await pool.execute('INSERT INTO evaluations (id,participant,first_view,planilha_time,kanban_time,planilha_correct,kanban_correct,feedback,snapshot,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', [saved.id,saved.participant,saved.firstView,saved.planilhaTime,saved.kanbanTime,saved.planilhaCorrect,saved.kanbanCorrect,saved.feedback,JSON.stringify(saved.snapshot),new Date(saved.createdAt)]);
    res.status(201).json(saved);
  });
  app.delete('/api/evaluations/:id',async(req,res) => { const [result] = await pool.execute('DELETE FROM evaluations WHERE id=?',[req.params.id]); if(!result.affectedRows) return res.status(404).json({error:'Avaliação não encontrada.'}); res.json({success:true}); });
  app.use('/api',(_req,res) => res.status(404).json({ error: 'Rota não encontrada.' }));
  if (staticDirectory) app.use(express.static(staticDirectory, { dotfiles: 'deny' }));
  app.use((error,_req,res,_next) => { console.error(error.code || error.message); res.status(error.status === 400 ? 400 : 503).json({ error: error.status === 400 ? 'Os dados enviados são inválidos.' : 'Não foi possível acessar o banco. Verifique a configuração do MySQL.' }); });
  return app;
}
