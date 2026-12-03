import { demandWorkbook } from '../shared/workbook.js';
import { seedDemands } from '../shared/domain.js';

const book=await demandWorkbook(seedDemands);
await book.xlsx.writeFile(new URL('../public/nexo-planilha.xlsx',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
console.log('Excel gerado: public/nexo-planilha.xlsx (3 abas, 5 demandas, sem resultados preenchidos).');
