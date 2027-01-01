import fs from 'node:fs';
const p = 'C:/qwuu/Aurora/src/locales.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
if (s.includes('const I18N_FIX')) { console.log('already patched'); process.exit(0); }
const FIX = {
  'zh-TW': { '确定': '確定', '缩小': '縮小', '放大': '放大', '缩小 (Ctrl + -)': '縮小 (Ctrl + -)', '放大 (Ctrl + =)': '放大 (Ctrl + =)' },
  en: { '确定': 'OK', '缩小': 'Zoom out', '放大': 'Zoom in', '缩小 (Ctrl + -)': 'Zoom out (Ctrl + -)', '放大 (Ctrl + =)': 'Zoom in (Ctrl + =)' },
  ja: { '确定': 'OK', '缩小': '縮小', '放大': '拡大', '缩小 (Ctrl + -)': '縮小 (Ctrl + -)', '放大 (Ctrl + =)': '拡大 (Ctrl + =)' },
  ko: { '确定': '확인', '缩小': '축소', '放大': '확대', '缩小 (Ctrl + -)': '축소 (Ctrl + -)', '放大 (Ctrl + =)': '확대 (Ctrl + =)' },
  fr: {
    '搜索标签页': 'Rechercher des onglets', '下载': 'Téléchargements', '确定': 'OK', '关闭': 'Fermer',
    '缩小': 'Zoom arrière', '放大': 'Zoomer',
    '缩小 (Ctrl + -)': 'Zoom arrière (Ctrl + -)', '放大 (Ctrl + =)': 'Zoomer (Ctrl + =)',
    '点击恢复 100%': 'Cliquer pour revenir à 100 %', '当前为默认缩放': 'Zoom par défaut actuel'
  },
  de: {
    '搜索标签页': 'Tabs durchsuchen', '下载': 'Downloads', '确定': 'OK', '关闭': 'Schließen',
    '缩小': 'Verkleinern', '放大': 'Vergrößern',
    '缩小 (Ctrl + -)': 'Verkleinern (Ctrl + -)', '放大 (Ctrl + =)': 'Vergrößern (Ctrl + =)',
    '点击恢复 100%': 'Klicken zum Zurücksetzen auf 100 %', '当前为默认缩放': 'Aktuell Standardzoom'
  },
  es: {
    '搜索标签页': 'Buscar pestañas', '下载': 'Descargas', '确定': 'Aceptar', '关闭': 'Cerrar',
    '缩小': 'Reducir', '放大': 'Ampliar',
    '缩小 (Ctrl + -)': 'Reducir (Ctrl + -)', '放大 (Ctrl + =)': 'Ampliar (Ctrl + =)',
    '点击恢复 100%': 'Haz clic para restaurar al 100 %', '当前为默认缩放': 'Zoom predeterminado actual'
  },
  ru: {
    '搜索标签页': 'Поиск вкладок', '下载': 'Загрузки', '确定': 'ОК', '关闭': 'Закрыть',
    '缩小': 'Уменьшить', '放大': 'Увеличить',
    '缩小 (Ctrl + -)': 'Уменьшить (Ctrl + -)', '放大 (Ctrl + =)': 'Увеличить (Ctrl + =)',
    '点击恢复 100%': 'Нажмите, чтобы вернуть 100 %', '当前为默认缩放': 'Текущий масштаб по умолчанию'
  }
};
const rows = Object.keys(FIX).map((c) => `    ${JSON.stringify(c)}: ${JSON.stringify(FIX[c], null, 2).replace(/\n/g, '\n    ')}`).join(',\n');
const block = `  const I18N_FIX = {\n${rows}\n  };\n  Object.keys(I18N_FIX).forEach((code) => {\n    dict[code] = Object.assign(dict[code] || {}, I18N_FIX[code]);\n  });\n\n  return { meta, dict, menu, source: 'zh-CN' };`;
const anchor = '  return { meta, dict, menu, source: \'zh-CN\' };';
if (!s.includes(anchor)) throw new Error('anchor missing');
s = s.replace(anchor, block);
fs.writeFileSync(p, s, 'utf8');
console.log('patched');