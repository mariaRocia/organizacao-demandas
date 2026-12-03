import { seedDemands } from '../shared/domain.js';

export const apiMode = import.meta.env.VITE_DATA_MODE === 'api';
const KEY = 'nexo.workspace.v1';
function read() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { demands: structuredClone(seedDemands), evaluations: [], nextId: 6 };
  const state = JSON.parse(raw);
  if (!Array.isArray(state.demands) || !Array.isArray(state.evaluations)) throw new Error('Os dados locais não puderam ser lidos. Faça uma cópia antes de limpar os dados deste site.');
  return state;
}
function write(state) { localStorage.setItem(KEY, JSON.stringify(state)); }
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Não foi possível conectar à API. Verifique o servidor e tente novamente.');
  return body;
}
export const repository = {
  async load() { return apiMode ? request('/workspace') : read(); },
  async saveDemand(demand) {
    if (apiMode) return request(demand.id ? `/demands/${demand.id}` : '/demands', { method: demand.id ? 'PUT' : 'POST', body: JSON.stringify(demand) });
    const state = read();
    const saved = JSON.parse(JSON.stringify(demand));
    if (!saved.id) {
      const nextId = state.nextId || Math.max(0, ...state.demands.map(d => Number(d.id.split('-')[1]) || 0)) + 1;
      saved.id = `NEX-${String(nextId).padStart(3, '0')}`;
      state.nextId = nextId + 1;
    }
    const idx = state.demands.findIndex(d => d.id === saved.id);
    if (idx < 0) state.demands.push(saved); else state.demands[idx] = saved;
    write(state);
    return saved;
  },
  async removeDemand(id) {
    if (apiMode) return request(`/demands/${id}`, { method: 'DELETE' });
    const state = read(); state.demands = state.demands.filter(d => d.id !== id); write(state);
  },
  async saveEvaluation(evaluation) {
    if (apiMode) return request('/evaluations', { method: 'POST', body: JSON.stringify(evaluation) });
    const state = read(); const saved = { ...evaluation, id: crypto.randomUUID() }; state.evaluations.push(saved); write(state); return saved;
  },
  async removeEvaluation(id) {
    if (apiMode) return request(`/evaluations/${id}`, { method: 'DELETE' });
    const state = read(); state.evaluations = state.evaluations.filter(e => e.id !== id); write(state);
  },
};
