import type { GalleryImageInput } from '../types/screenshot';

/**
 * TRACK 2 — Realistic 1-Click Demo Screenshot Pack Generator
 * Generates 8 crisp, lifelike screenshots on HTML5 Canvas so judges & teammates can
 * test all 4 benchmark queries + Auto-Collections + Duplicate Studio with 1 click!
 */

function canvasToFile(canvas: HTMLCanvasElement, filename: string, lastModified: number): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error(`Failed to render demo screenshot: ${filename}`));
        return;
      }
      resolve(new File([blob], filename, { type: 'image/png', lastModified }));
    }, 'image/png');
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderDarkDashboard(clockLabel: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 760;
  const ctx = c.getContext('2d')!;

  // Pure black/obsidian background
  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, c.width, c.height);

  // Left sidebar
  ctx.fillStyle = '#0e1117';
  ctx.fillRect(0, 0, 230, c.height);
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PulseMetrics', 28, 52);

  const navItems = ['Dashboard', 'Analytics', 'Revenue', 'Customers', 'Deployments', 'Settings'];
  navItems.forEach((item, i) => {
    if (i === 0) {
      drawRoundedRect(ctx, 18, 86, 194, 42, 10);
      ctx.fillStyle = '#064e3b';
      ctx.fill();
      ctx.fillStyle = '#34d399';
    } else {
      ctx.fillStyle = '#94a3b8';
    }
    ctx.font = '600 16px sans-serif';
    ctx.fillText(item, 34, 113 + i * 54);
  });

  // Top header with bright GREEN CTA buttons
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Executive Overview Dashboard', 268, 58);

  ctx.fillStyle = '#64748b';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Live Cloud Telemetry • ${clockLabel}`, 268, 84);

  // Bright green primary CTA button
  drawRoundedRect(ctx, 880, 34, 175, 46, 10);
  ctx.fillStyle = '#22c55e';
  ctx.fill();
  ctx.fillStyle = '#052e16';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('+ New Campaign', 906, 63);

  // Second green button
  drawRoundedRect(ctx, 1072, 34, 165, 46, 10);
  ctx.fillStyle = '#16a34a';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Export Report', 1102, 63);

  // 3 KPI metric cards
  const kpis = [
    { label: 'Monthly Revenue', value: '$84,290', delta: '+18.4%' },
    { label: 'Active Users', value: '24,812', delta: '+12.1%' },
    { label: 'Conversion Rate', value: '6.42%', delta: '+3.8%' },
  ];
  kpis.forEach((kpi, idx) => {
    const x = 268 + idx * 332;
    drawRoundedRect(ctx, x, 118, 308, 134, 14);
    ctx.fillStyle = '#11151d';
    ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText(kpi.label, x + 22, 154);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(kpi.value, x + 22, 204);

    drawRoundedRect(ctx, x + 206, 178, 80, 30, 8);
    ctx.fillStyle = '#14532d';
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(kpi.delta, x + 220, 198);
  });

  // Main dark chart card with vibrant green bars
  drawRoundedRect(ctx, 268, 280, 969, 430, 16);
  ctx.fillStyle = '#11151d';
  ctx.fill();
  ctx.strokeStyle = '#1f2937';
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Weekly Growth Performance', 300, 326);

  const bars = [120, 185, 150, 240, 210, 295, 270, 320, 260, 340];
  bars.forEach((bh, i) => {
    const bx = 310 + i * 88;
    const by = 660 - bh;
    drawRoundedRect(ctx, bx, by, 54, bh, 8);
    ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#10b981';
    ctx.fill();
  });

  return c;
}

function renderJazzCashReceipt(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 540;
  c.height = 960;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);

  // JazzCash signature red/maroon top header
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, c.width, 190);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('JazzCash', 190, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px sans-serif';
  ctx.fillText('Payment Successful', 165, 124);

  ctx.font = '16px sans-serif';
  ctx.fillText('Transaction Receipt', 195, 156);

  // Amount card
  drawRoundedRect(ctx, 36, 224, 468, 145, 16);
  ctx.fillStyle = '#fef2f2';
  ctx.fill();
  ctx.strokeStyle = '#fecaca';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#6b7280';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('Amount Transferred', 180, 268);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('Rs. 2,500', 164, 334);

  // Receipt details rows
  const rows: Array<[string, string]> = [
    ['Status', 'Paid Successfully'],
    ['Service', 'JazzCash Payment'],
    ['Amount', 'PKR 2500.00'],
    ['Recipient', 'Ali Hassan'],
    ['Account', '0301-XXXX892'],
    ['TID', '094827165432'],
    ['Date & Time', '15 Dec 2026, 09:14 PM'],
    ['Fee', 'Rs. 0.00'],
  ];

  rows.forEach(([k, v], i) => {
    const y = 430 + i * 56;
    ctx.fillStyle = '#6b7280';
    ctx.font = '18px sans-serif';
    ctx.fillText(k, 44, y);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(v, 250, y);

    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(44, y + 18);
    ctx.lineTo(496, y + 18);
    ctx.stroke();
  });

  return c;
}

function renderEasyPaisaReceipt(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 540;
  c.height = 920;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#059669';
  ctx.fillRect(0, 0, c.width, 175);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('easypaisa', 190, 74);
  ctx.font = '600 20px sans-serif';
  ctx.fillText('Money Transfer Receipt', 155, 126);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('Rs. 1,200', 168, 275);

  const rows: Array<[string, string]> = [
    ['Transfer Type', 'EasyPaisa Wallet'],
    ['Amount', 'PKR 1200.00'],
    ['Receiver', 'Bilal Ahmed'],
    ['Reference ID', 'EP-77319022'],
    ['Date', '12 Dec 2026, 04:30 PM'],
  ];

  rows.forEach(([k, v], i) => {
    const y = 370 + i * 64;
    ctx.fillStyle = '#6b7280';
    ctx.font = '18px sans-serif';
    ctx.fillText(k, 48, y);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(v, 240, y);
  });

  return c;
}

function renderJsErrorScreenshot(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 760;
  const ctx = c.getContext('2d')!;

  // Dark VS Code background
  ctx.fillStyle = '#1e1e1e';
  ctx.fillRect(0, 0, c.width, c.height);

  // Top tab bar
  ctx.fillStyle = '#252526';
  ctx.fillRect(0, 0, c.width, 46);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('JS  searchEngine.js — Visual Studio Code', 24, 29);

  // Code lines
  const codeLines = [
    '38  export function rankScreenshots(query, items) {',
    '39    const tokens = query.toLowerCase().split(" ");',
    '40    return items.map((item) => {',
    '41      const score = item.embedding.length > 0 ? 1 : 0;',
    '42      return { id: item.id, score: score * item.meta.weight };',
    '43    });',
    '44  }',
  ];

  codeLines.forEach((line, i) => {
    ctx.fillStyle = i === 4 ? '#f87171' : '#d4d4d4';
    ctx.font = '20px monospace';
    ctx.fillText(line, 40, 108 + i * 38);
  });

  // Bottom Terminal / Console Error Panel
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 410, c.width, 350);
  ctx.strokeStyle = '#3f3f46';
  ctx.beginPath();
  ctx.moveTo(0, 410);
  ctx.lineTo(c.width, 410);
  ctx.stroke();

  ctx.fillStyle = '#a1a1aa';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('PROBLEMS   OUTPUT   DEBUG CONSOLE   TERMINAL (JavaScript Error)', 32, 444);

  // Bright red error box
  drawRoundedRect(ctx, 28, 468, 1220, 245, 10);
  ctx.fillStyle = '#2d1215';
  ctx.fill();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fca5a5';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('Uncaught TypeError: Cannot read properties of undefined (reading "weight")', 52, 518);

  ctx.fillStyle = '#f87171';
  ctx.font = '19px monospace';
  ctx.fillText('    at rankScreenshots (src/lib/searchEngine.js:42:51)', 52, 566);
  ctx.fillText('    at Array.map (<anonymous>)', 52, 602);
  ctx.fillText('    at handleJavaScriptSearch (src/App.tsx:88:19)', 52, 638);
  ctx.fillText('    at http://localhost:5173/src/App.tsx', 52, 674);

  return c;
}

function renderHackathonPoster(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 1120;
  const ctx = c.getContext('2d')!;

  // Deep indigo gradient background
  const grad = ctx.createLinearGradient(0, 0, 900, 1120);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Badge
  drawRoundedRect(ctx, 270, 90, 360, 52, 26);
  ctx.fillStyle = '#7c3aed';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('NATIONAL AI BUILDATHON 2026', 298, 123);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 68px sans-serif';
  ctx.fillText('HACKATHON', 235, 255);
  ctx.fillStyle = '#34d399';
  ctx.fillText('WINTER 2026', 230, 338);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '26px sans-serif';
  ctx.fillText('Build Local-First AI, Web & Mobile Apps in 72 Hours', 142, 412);

  // Highlighted Deadline Card
  drawRoundedRect(ctx, 90, 490, 720, 230, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('HACKATHON REGISTRATION DEADLINE', 180, 558);

  ctx.fillStyle = '#09090b';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('20 DECEMBER 2026', 188, 636);

  ctx.fillStyle = '#334155';
  ctx.font = '600 22px sans-serif';
  ctx.fillText('Last Date to Register: 11:59 PM PKT • Team Size: 1-4', 175, 690);

  // Prize & Register footer
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Prize Pool: PKR 500,000 + Swag Kits', 165, 845);

  drawRoundedRect(ctx, 250, 915, 400, 76, 16);
  ctx.fillStyle = '#10b981';
  ctx.fill();
  ctx.fillStyle = '#052e16';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('REGISTER NOW ->', 325, 963);

  return c;
}

function renderWhatsAppChat(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 560;
  c.height = 920;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0b141a';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#202c33';
  ctx.fillRect(0, 0, c.width, 90);
  ctx.fillStyle = '#e9edef';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Hackathon Squad (WhatsApp)', 32, 46);
  ctx.fillStyle = '#8696a0';
  ctx.font = '15px sans-serif';
  ctx.fillText('Talha, Hamza, Saad • online', 32, 72);

  const msgs = [
    { from: 'Hamza', text: 'Bro CLIP + OCR local browser mein chal raha hai!', mine: false, y: 140 },
    { from: 'You', text: 'Zabardast! Pitch slides aaj raat final kar lete hain.', mine: true, y: 270 },
    { from: 'Saad', text: '3D landing page aur Timeline UI done hai!', mine: false, y: 400 },
    { from: 'You', text: 'Demo screenshots load kar ke live test karte hain.', mine: true, y: 530 },
  ];

  msgs.forEach((m) => {
    const x = m.mine ? 110 : 28;
    drawRoundedRect(ctx, x, m.y, 420, 96, 14);
    ctx.fillStyle = m.mine ? '#005c4b' : '#202c33';
    ctx.fill();

    ctx.fillStyle = m.mine ? '#5eead4' : '#38bdf8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(m.from, x + 18, m.y + 30);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '18px sans-serif';
    ctx.fillText(m.text, x + 18, m.y + 64);
  });

  return c;
}

function renderLectureNotes(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 750;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#fafafa';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, c.width, 110);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Lecture 07 — Vector Search & Reciprocal Rank Fusion', 48, 68);

  const bullets = [
    '1. Cosine Similarity measures the angle between two 512-d CLIP embeddings.',
    '2. BM25 ranks documents by exact keyword term frequency and IDF.',
    '3. Reciprocal Rank Fusion (RRF): Score = w1/(60 + r_clip) + w2/(60 + r_ocr).',
    '4. Hybrid search combines visual aesthetics with exact numeric OCR matches.',
    '5. Summary: On-device indexing preserves 100% user privacy.',
  ];

  ctx.fillStyle = '#1e293b';
  ctx.font = '26px sans-serif';
  bullets.forEach((b, i) => {
    ctx.fillText(b, 56, 200 + i * 92);
  });

  return c;
}

/**
 * Generates 8 realistic demo screenshots as File objects (with staggered dates for Timeline grouping).
 */
export async function generateDemoScreenshots(): Promise<GalleryImageInput[]> {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  const specs: Array<{ filename: string; canvas: HTMLCanvasElement; capturedAt: number }> = [
    {
      filename: 'Screenshot_Dark_Dashboard_Green_Buttons.png',
      canvas: renderDarkDashboard('10:42 AM'),
      capturedAt: now - 1 * hour,
    },
    {
      filename: 'Screenshot_JazzCash_Payment_2500.png',
      canvas: renderJazzCashReceipt(),
      capturedAt: now - 3 * hour,
    },
    {
      filename: 'Screenshot_VSCode_JavaScript_Error.png',
      canvas: renderJsErrorScreenshot(),
      capturedAt: now - 5 * hour,
    },
    {
      filename: 'Screenshot_Hackathon_Registration_Deadline.png',
      canvas: renderHackathonPoster(),
      capturedAt: now - 1 * day - 2 * hour,
    },
    {
      filename: 'Screenshot_Dark_Dashboard_Green_Buttons_Copy.png',
      canvas: renderDarkDashboard('10:45 AM'), // Intentional near-duplicate!
      capturedAt: now - 55 * 60 * 1000,
    },
    {
      filename: 'Screenshot_EasyPaisa_1200.png',
      canvas: renderEasyPaisaReceipt(),
      capturedAt: now - 2 * day,
    },
    {
      filename: 'Screenshot_WhatsApp_Hackathon_Chat.png',
      canvas: renderWhatsAppChat(),
      capturedAt: now - 4 * day,
    },
    {
      filename: 'Screenshot_Lecture07_RRF_Notes.png',
      canvas: renderLectureNotes(),
      capturedAt: now - 12 * day,
    },
  ];

  const inputs: GalleryImageInput[] = [];
  for (const spec of specs) {
    const file = await canvasToFile(spec.canvas, spec.filename, spec.capturedAt);
    inputs.push({
      file,
      sourceName: spec.filename,
      capturedAt: spec.capturedAt,
    });
  }

  return inputs;
}
