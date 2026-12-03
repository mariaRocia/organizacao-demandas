import { STAGES, LEVELS, getPriority } from './domain.js';

export async function demandWorkbook(demands) {
  const { default: ExcelJS } = await import('exceljs');
  const book = new ExcelJS.Workbook();
  book.creator = 'Nexo'; book.subject = 'Gestão visual das demandas de TI';
  const sheet = book.addWorksheet('Demandas', { views: [{ state:'frozen', ySplit:4, showGridLines:false }] });
  const headers = ['ID','Demanda','Setor','Responsável','Etapa','Impacto','Urgência','Prioridade','Prazo','Impedimento','Solicitante','Descrição'];
  const widths = [13,44,19,23,25,12,12,14,16,48,23,68];
  sheet.columns = widths.map(width=>({ width }));
  sheet.getCell('A1').value = 'Nexo — Demandas de TI';sheet.getCell('A1').font = { name:'Arial',size:17,bold:true,color:{argb:'FF283B37'} };
  sheet.getCell('A2').value = 'Dados fictícios para demonstração. Use a mesma base no quadro Kanban e na planilha.';
  sheet.getCell('A2').font = { name:'Arial',size:11,italic:true,color:{argb:'FF748278'} };
  sheet.getRow(1).height=27;sheet.getRow(2).height=22;sheet.getRow(3).height=10;
  sheet.getRow(4).values=headers;
  demands.forEach((d,index)=> {
    const rowNumber=index+5;
    const row=sheet.getRow(rowNumber);
    row.values=[d.id,d.title,d.sector,d.assignee || 'Sem responsável',STAGES.find(s=>s.id===d.status)?.name,LEVELS.find(l=>l.value===d.impact)?.label,['Baixa','Média','Alta'][d.urgency-1],null,d.dueDate ? new Date(`${d.dueDate}T12:00:00Z`) : null,d.blocked ? d.blocker : 'Sem impedimento',d.requester,d.description];
    // Impacto e urgência são entradas explícitas; a prioridade acompanha as edições no Excel.
    const score=`IF(F${rowNumber}="Alto",3,IF(F${rowNumber}="Médio",2,1))+IF(G${rowNumber}="Alta",3,IF(G${rowNumber}="Média",2,1))`;
    sheet.getCell(`H${rowNumber}`).value={ formula:`IF(OR(F${rowNumber}="",G${rowNumber}=""),"",IF(${score}>=6,"Crítica",IF(${score}>=5,"Alta",IF(${score}>=4,"Média","Baixa"))))`,result:getPriority(d.impact,d.urgency) };
    row.height=68;row.font={name:'Arial',size:11,color:{argb:'FF43564B'}};row.alignment={vertical:'top',wrapText:true};
    if(index%2===1) row.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF5F8F5'}};
    sheet.getCell(`I${rowNumber}`).numFmt='dd/mm/yyyy';
    for(const column of ['F','G']) sheet.getCell(`${column}${rowNumber}`).dataValidation={type:'list',allowBlank:false,formulae:[column==='F'?'"Baixo,Médio,Alto"':'"Baixa,Média,Alta"'],showErrorMessage:true,errorTitle:'Nível inválido',error:'Selecione um dos três níveis disponíveis.'};
    sheet.getCell(`E${rowNumber}`).dataValidation={type:'list',allowBlank:false,formulae:['"Recebida,Em análise,Em andamento,Aguardando retorno,Concluída"']};
  });
  styleHeader(sheet.getRow(4));
  sheet.autoFilter={from:'A4',to:`L${Math.max(4,demands.length+4)}`};
  const lastRow=Math.max(5,demands.length+4);
  const priorityColors={Crítica:'FFFCE8E5',Alta:'FFFCF2DF',Média:'FFEAF2FB',Baixa:'FFEDF5E9'};
  for(const [text,color] of Object.entries(priorityColors))sheet.addConditionalFormatting({ref:`H5:H${lastRow}`,rules:[{type:'containsText',operator:'containsText',text,priority:1,style:{fill:{type:'pattern',pattern:'solid',bgColor:{argb:color}},font:{bold:true,color:{argb:'FF43564B'}}}}]});

  const criteria=book.addWorksheet('Critérios',{views:[{showGridLines:false}]});
  criteria.columns=[{width:24},{width:24},{width:24},{width:24}];
  criteria.getCell('A1').value='Critérios de prioridade';criteria.getCell('A1').font={name:'Arial',size:17,bold:true,color:{argb:'FF283B37'}};
  criteria.getCell('A2').value='Matriz proposta para alinhamento na reunião inicial.';criteria.getCell('A2').font={name:'Arial',size:11,italic:true,color:{argb:'FF748278'}};
  criteria.getRow(4).values=['Impacto / Urgência','Baixa','Média','Alta'];styleHeader(criteria.getRow(4));
  LEVELS.forEach((level,index)=>{criteria.getRow(index+5).values=[level.label,...LEVELS.map(urgency=>getPriority(level.value,urgency.value))];criteria.getRow(index+5).height=26;});
  criteria.getRow(10).values=['Impacto','Definição'];styleHeader(criteria.getRow(10));
  criteria.getRow(11).values=['Baixo','Uma pessoa afetada, com alternativa de trabalho.'];
  criteria.getRow(12).values=['Médio','Uma equipe ou parte de um processo afetada.'];
  criteria.getRow(13).values=['Alto','Um setor ou processo essencial paralisado.'];
  criteria.getRow(15).values=['Urgência','Definição'];styleHeader(criteria.getRow(15));
  criteria.getRow(16).values=['Baixa','Pode ser planejada sem prejuízo imediato.'];
  criteria.getRow(17).values=['Média','Precisa de atenção em curto prazo.'];
  criteria.getRow(18).values=['Alta','Exige atuação imediata para evitar interrupções.'];
  criteria.getColumn(2).width=48;criteria.getColumn(3).width=19;criteria.getColumn(4).width=19;
  criteria.eachRow((row,number)=>{if(![1,2,4,10,15].includes(number)){row.font={name:'Arial',size:11,color:{argb:'FF43564B'}};row.alignment={wrapText:true,vertical:'middle'};row.height=35;}});

  const test=book.addWorksheet('Registro do teste',{views:[{state:'frozen',ySplit:4,showGridLines:false}]});
  test.columns=[{width:17},{width:21},{width:23},{width:23},{width:23},{width:23},{width:55}];
  test.getCell('A1').value='Comparação da consulta';test.getCell('A1').font={name:'Arial',size:17,bold:true,color:{argb:'FF283B37'}};
  test.getCell('A2').value='Registre apenas resultados observados. Acertos: 0 a 5. Use códigos P01, P02… para os participantes.';test.getCell('A2').font={name:'Arial',size:11,italic:true,color:{argb:'FF748278'}};
  test.getRow(4).values=['Participante','Primeira consulta','Tempo planilha (s)','Tempo Kanban (s)','Acertos planilha','Acertos Kanban','Feedback'];styleHeader(test.getRow(4));
  for(let row=5;row<=14;row++) {
    test.getRow(row).height=35;
    for(let col=1;col<=7;col++){const cell=test.getCell(row,col);cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFBEA'}};cell.font={name:'Arial',size:11,color:{argb:'FF43564B'}};cell.alignment={wrapText:true,vertical:'top'};}
    test.getCell(row,2).dataValidation={type:'list',allowBlank:true,formulae:['"Planilha,Kanban"']};
    for(const col of [3,4]){test.getCell(row,col).dataValidation={type:'decimal',operator:'greaterThan',allowBlank:true,formulae:[0],showErrorMessage:true,error:'Informe um tempo maior que zero.'};test.getCell(row,col).numFmt='0.0';}
    for(const col of [5,6])test.getCell(row,col).dataValidation={type:'whole',operator:'between',allowBlank:true,formulae:[0,5],showErrorMessage:true,error:'Informe de zero a cinco acertos.'};
  }
  test.getCell('A17').value='Como aplicar';test.getCell('A17').font={name:'Arial',size:13,bold:true};
  const protocol=['Apresente as mesmas cinco demandas na planilha e no Kanban.','Alterne a ordem das visualizações entre participantes para reduzir o efeito de aprendizagem.','Cronometre o conjunto das cinco perguntas em cada visualização, sem orientar as respostas.','Use o roteiro disponível na área Teste comparativo do Nexo.','Registre um acerto por pergunta correta e anote as sugestões de melhoria.'];
  protocol.forEach((line,index)=>{test.getCell(`A${index+18}`).value=line;test.getCell(`A${index+18}`).font={name:'Arial',size:11,color:{argb:'FF748278'}};test.getRow(index+18).height=23;});
  return book;
}

function styleHeader(row){row.height=30;row.eachCell(cell=>{cell.font={name:'Arial',size:11,bold:true,color:{argb:'FFFFFFFF'}};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF355E50'}};cell.alignment={vertical:'middle',wrapText:true};});}
