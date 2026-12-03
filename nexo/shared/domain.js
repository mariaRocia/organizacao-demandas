export const STAGES = [
  { id: 'recebida', name: 'Recebida', color: '#85909f', description: 'Novas solicitações para triagem' },
  { id: 'analise', name: 'Em análise', color: '#a58bd4', description: 'Entendimento e definição do escopo' },
  { id: 'andamento', name: 'Em andamento', color: '#5394db', description: 'Execução pela equipe de TI' },
  { id: 'aguardando', name: 'Aguardando retorno', color: '#d3a34b', description: 'Dependências e validações externas' },
  { id: 'concluida', name: 'Concluída', color: '#479b80', description: 'Entrega realizada e validada' },
];

export const TEAM = [
  { name: 'Lucas Almeida', initials: 'LA', color: '#e6edf9', ink: '#4b6caa' },
  { name: 'Marina Lima', initials: 'ML', color: '#f4e7df', ink: '#a37155' },
  { name: 'Rafael Costa', initials: 'RC', color: '#e8e2f5', ink: '#8266ad' },
];
export const SECTORS = ['Comercial', 'Estoque', 'Financeiro', 'Administrativo', 'Operações', 'TI'];
export const PRIORITIES = ['Crítica', 'Alta', 'Média', 'Baixa'];
export const LEVELS = [{ value: 1, label: 'Baixo' }, { value: 2, label: 'Médio' }, { value: 3, label: 'Alto' }];

export function getPriority(impact, urgency) {
  const score = Number(impact) + Number(urgency);
  return score >= 6 ? 'Crítica' : score >= 5 ? 'Alta' : score >= 4 ? 'Média' : 'Baixa';
}

export function validateDemand(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return ['Envie os dados da demanda.'];
  const errors = [];
  if (typeof input.title !== 'string' || input.title.trim().length < 5 || input.title.trim().length > 120) errors.push('O título deve ter entre 5 e 120 caracteres.');
  if (!SECTORS.includes(input.sector)) errors.push('Selecione um setor válido.');
  if (!STAGES.some(s => s.id === input.status)) errors.push('Selecione uma etapa válida.');
  if (input.assignee && !TEAM.some(p => p.name === input.assignee)) errors.push('Selecione um responsável da equipe.');
  if (![1, 2, 3].includes(Number(input.impact)) || ![1, 2, 3].includes(Number(input.urgency))) errors.push('Informe impacto e urgência.');
  if (input.dueDate && (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) || Number.isNaN(Date.parse(input.dueDate)) || new Date(input.dueDate).toISOString().slice(0, 10) !== input.dueDate)) errors.push('Informe uma data válida.');
  if (typeof input.description !== 'string' || input.description.length > 3000) errors.push('A descrição deve ter até 3.000 caracteres.');
  if (typeof input.requester !== 'string' || input.requester.length > 100) errors.push('O solicitante deve ter até 100 caracteres.');
  if (typeof input.blocker !== 'string' || input.blocker.length > 500) errors.push('O impedimento deve ter até 500 caracteres.');
  if (typeof input.blocked !== 'boolean') errors.push('Informe se há impedimento.');
  if (input.blocked && !input.blocker?.trim()) errors.push('Descreva o impedimento da demanda.');
  if (input.status === 'concluida' && input.blocked) errors.push('Resolva o impedimento antes de concluir a demanda.');
  return errors;
}

export function cleanDemand(input) {
  return { title: input.title.trim(), description: input.description.trim(), sector: input.sector,
    requester: input.requester.trim(), assignee: input.assignee || '', status: input.status,
    impact: Number(input.impact), urgency: Number(input.urgency), dueDate: input.dueDate || '',
    blocked: input.blocked, blocker: input.blocked ? input.blocker.trim() : '' };
}

export function validateEvaluation(input) {
  if (!input || !/^P\d{2,4}$/.test(input.participant || '')) return 'Use um código de participante, como P01.';
  if (!['planilha', 'kanban'].includes(input.firstView)) return 'Selecione a ordem da consulta.';
  for (const mode of ['planilha', 'kanban']) {
    if (input[`${mode}Time`] === '' || input[`${mode}Time`] === null || input[`${mode}Correct`] === '' || input[`${mode}Correct`] === null) return 'Preencha o tempo e os acertos das duas consultas.';
    if (!Number.isFinite(Number(input[`${mode}Time`])) || Number(input[`${mode}Time`]) <= 0 || Number(input[`${mode}Time`]) > 86400) return 'Os tempos devem ser maiores que zero e de até 86.400 segundos.';
    if (!Number.isInteger(Number(input[`${mode}Correct`])) || Number(input[`${mode}Correct`]) < 0 || Number(input[`${mode}Correct`]) > 5) return 'Informe de 0 a 5 acertos.';
  }
  if (typeof input.feedback !== 'string' || input.feedback.length > 2000) return 'O feedback deve ter até 2.000 caracteres.';
  return '';
}

export function csvText(headers, rows) {
  const safe = value => {
    let str = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(str)) str = `'${str}`;
    return `"${str.replaceAll('"', '""')}"`;
  };
  return '\uFEFF' + [headers, ...rows].map(row => row.map(safe).join(';')).join('\r\n');
}

export const seedDemands = [
  { id: 'NEX-001', title: 'Ajustar acesso ao sistema de vendas', description: 'Revisar as permissões de acesso da nova pessoa da equipe comercial ao sistema de vendas.', sector: 'Comercial', requester: 'Camila Souza', assignee: 'Marina Lima', status: 'recebida', impact: 2, urgency: 2, dueDate: '2026-12-07', blocked: false, blocker: '', createdAt: '2026-12-02T12:00:00.000Z' },
  { id: 'NEX-002', title: 'Configurar integração do ERP', description: 'Avaliar os requisitos para sincronizar os pedidos do sistema de vendas com o ERP. Mapear os campos e validar o fluxo de dados.', sector: 'Operações', requester: 'Bruno Santos', assignee: 'Rafael Costa', status: 'analise', impact: 3, urgency: 2, dueDate: '2026-12-09', blocked: false, blocker: '', createdAt: '2026-12-01T13:30:00.000Z' },
  { id: 'NEX-003', title: 'Restabelecer conexão do estoque', description: 'Os terminais do estoque estão sem conexão com o sistema. Investigar a rede e restabelecer o registro de entradas e saídas.', sector: 'Estoque', requester: 'Pedro Oliveira', assignee: 'Lucas Almeida', status: 'andamento', impact: 3, urgency: 3, dueDate: '2026-12-03', blocked: false, blocker: '', createdAt: '2026-12-03T11:00:00.000Z' },
  { id: 'NEX-004', title: 'Liberar acesso ao relatório financeiro', description: 'Conceder acesso de leitura ao relatório mensal. A solicitação depende da aprovação da gestão financeira.', sector: 'Financeiro', requester: 'Juliana Alves', assignee: 'Marina Lima', status: 'aguardando', impact: 2, urgency: 3, dueDate: '2026-12-04', blocked: true, blocker: 'Aguardando aprovação da gestão financeira.', createdAt: '2026-12-01T14:00:00.000Z' },
  { id: 'NEX-005', title: 'Instalar estação de trabalho', description: 'Configurar o computador, instalar os aplicativos e validar o acesso à rede com a pessoa solicitante.', sector: 'Administrativo', requester: 'Fernanda Dias', assignee: 'Rafael Costa', status: 'concluida', impact: 1, urgency: 1, dueDate: '2026-12-02', blocked: false, blocker: '', createdAt: '2026-11-30T12:00:00.000Z' },
].map(d => ({ ...d, updatedAt: d.createdAt, history: [{ at: d.createdAt, text: 'Solicitação fictícia incluída para demonstração.' }] }));
