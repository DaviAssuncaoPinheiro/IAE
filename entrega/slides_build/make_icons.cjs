// Gera os ícones (Lucide, o mesmo pacote usado no protótipo) como PNG em assets/icons.
// Uso: node make_icons.cjs && python3 svg2png.py   (só precisa rodar de novo se mudar a lista ou as cores)
const path = require('path');
const fs = require('fs');
const NM = path.resolve(__dirname, '../../prototipo/node_modules');
const React = require(path.join(NM, 'react'));
const { renderToStaticMarkup } = require(path.join(NM, 'react-dom/server'));
const lucide = require(path.join(NM, 'lucide-react'));

const ICONS = {
  'graduation-cap': 'GraduationCap', 'bot': 'Bot', 'shuffle': 'Shuffle', 'book-x': 'BookX',
  'trending-up': 'TrendingUp', 'school': 'School', 'info': 'Info', 'check': 'Check', 'minus': 'Minus', 'x': 'X',
  'route': 'Route', 'shield-check': 'ShieldCheck', 'list-checks': 'ListChecks', 'layout-dashboard': 'LayoutDashboard',
  'gauge': 'Gauge', 'hammer': 'Hammer', 'anchor': 'Anchor', 'layers': 'Layers', 'message-square-quote': 'MessageSquareQuote',
  'pyramid': 'Pyramid', 'globe': 'Globe', 'lock': 'Lock', 'lightbulb': 'Lightbulb', 'languages': 'Languages', 'box': 'Box',
  'wifi-off': 'WifiOff', 'accessibility': 'Accessibility', 'flask-conical': 'FlaskConical', 'sparkles': 'Sparkles',
  'plug': 'Plug', 'users': 'Users', 'message-circle-question': 'MessageCircleQuestion', 'mouse-pointer-click': 'MousePointerClick',
  'code-xml': 'CodeXml', 'arrow-right': 'ArrowRight', 'target': 'Target', 'puzzle': 'Puzzle', 'notebook-pen': 'NotebookPen',
  'log-in': 'LogIn', 'laptop': 'Laptop', 'presentation': 'Presentation', 'circle-help': 'CircleHelp',
  'compass': 'Compass', 'messages-square': 'MessagesSquare',
};
const COLORS = { teal: '#0E5E57', ink: '#16181D', white: '#FFFFFF', marker: '#F6C453', tutor: '#5B3FD1', mint: '#7FC2B6', muted: '#61656F' };
const out = path.join(__dirname, 'assets', 'icons');
const svgDir = path.join(out, 'svg');
fs.mkdirSync(svgDir, { recursive: true });
for (const [slug, comp] of Object.entries(ICONS)) {
  for (const [cname, hex] of Object.entries(COLORS)) {
    const svg = renderToStaticMarkup(React.createElement(lucide[comp], { size: 256, color: hex, strokeWidth: 1.75 }));
    fs.writeFileSync(path.join(svgDir, `${slug}-${cname}.svg`), svg);
  }
}
console.log('ok', Object.keys(ICONS).length, 'ícones');
