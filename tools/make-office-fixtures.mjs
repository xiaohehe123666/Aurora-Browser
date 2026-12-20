// 生成内置办公编辑器测试用的 docx / xlsx / pptx 样例
import fs from 'node:fs';
import path from 'node:path';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';
import XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';

const out = process.argv[2] || 'C:/qwuu/Aurora/.film/office-docs';
fs.mkdirSync(out, { recursive: true });

/* ---------- docx ---------- */
{
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ text: 'Aurora 季度报告', heading: HeadingLevel.HEADING_1 }),
        new Paragraph({
          children: [
            new TextRun({ text: '这是内置 Word 编辑器测试文档。', bold: true }),
            new TextRun(' 段落中混排普通文字，用来验证页面视图与功能区是否正常。')
          ]
        }),
        new Paragraph({ text: '第二段：支持直接编辑并保存回原文件。', heading: HeadingLevel.HEADING_2 }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: [new TableCell({ children: [new Paragraph('项目')] }), new TableCell({ children: [new Paragraph('数值')] })] }),
            new TableRow({ children: [new TableCell({ children: [new Paragraph('收入')] }), new TableCell({ children: [new Paragraph('128,000')] })] }),
            new TableRow({ children: [new TableCell({ children: [new Paragraph('支出')] }), new TableCell({ children: [new Paragraph('96,500')] })] })
          ]
        })
      ]
    }]
  });
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(out, '测试文档.docx'), buf);
}

/* ---------- xlsx ---------- */
{
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['产品', '一月', '二月', '三月', '合计'],
    ['键盘', 120, 150, 180, null],
    ['鼠标', 260, 240, 300, null],
    ['显示器', 80, 95, 110, null]
  ]);
  ws['E2'] = { t: 'n', f: 'SUM(B2:D2)' };
  ws['E3'] = { t: 'n', f: 'SUM(B3:D3)' };
  ws['E4'] = { t: 'n', f: 'SUM(B4:D4)' };
  XLSX.utils.book_append_sheet(wb, ws, '一月');
  const ws2 = XLSX.utils.aoa_to_sheet([['备注', '说明'], ['示例', '第二个工作表']]);
  XLSX.utils.book_append_sheet(wb, ws2, '备注');
  XLSX.writeFile(wb, path.join(out, '销售表.xlsx'));
}

/* ---------- pptx ---------- */
{
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  const s1 = pptx.addSlide();
  s1.background = { color: 'F7F7FA' };
  s1.addText('Aurora 产品介绍', { x: 0.8, y: 1.6, w: 8.4, h: 1, fontSize: 36, bold: true, color: '15141A' });
  s1.addText('内置演示编辑器测试文稿', { x: 0.8, y: 2.7, w: 8.4, h: 0.6, fontSize: 18, color: '5B5B66' });
  const s2 = pptx.addSlide();
  s2.addText('核心特性', { x: 0.8, y: 0.6, w: 8.4, h: 0.8, fontSize: 30, bold: true, color: '15141A' });
  s2.addText(
    [
      { text: '拖入即可打开 Word / Excel / PPT', options: { bullet: true } },
      { text: '离线编辑并直接保存回原文件', options: { bullet: true } },
      { text: '深色 / 浅色主题跟随浏览器', options: { bullet: true } }
    ],
    { x: 0.9, y: 1.7, w: 8.2, h: 3, fontSize: 20, color: '2B2A33', paraSpaceAfter: 10 }
  );
  await pptx.writeFile({ fileName: path.join(out, '演示文稿.pptx') });
}

for (const f of fs.readdirSync(out)) {
  const st = fs.statSync(path.join(out, f));
  console.log(f, st.size);
}