/* ============================================================
   画笔与算法的较量 — 交互脚本
   1. 导航滚动状态与高亮（scrollspy）
   2. 章节入场动画
   3. 技能雷达图（SVG 绘制，仿 RadarChart.io 风格）
   4. 回到顶部按钮
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 导航：滚动阴影 + scrollspy ---------- */
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('#siteNav a'));
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    backTop.classList.toggle('show', y > 600);

    let current = null;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 120) current = sec;
    }
    navLinks.forEach(a => {
      a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id);
    });
  }

  /* ---------- 入场动画 ---------- */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* ---------- 技能雷达图 ---------- */
  const LABELS = [
    '1.基础教学', '2.审美实力', '3.作品故事叙事整合能力', '4.美育课程教学设计',
    '5.AI 辅助重构教学', '6.AI 创作中的伦理与意义判断', '7.反思性实践与专业成长速度', '8.制度身份赋能与实质价值体现'
  ];
  // 数值 0~1，对照 Autor 任务模型：衰减 / 稳定 / 新增
  const SERIES = [
    { name: '2020传统美育教学', color: '#7FA6E8', fill: 'rgba(127,166,232,0.18)', values: [0.88, 0.52, 0.40, 0.42, 0.22, 0.25, 0.38, 0.22] },
    { name: '2026年AI协作美育教学', color: '#3ED9C0', fill: 'rgba(62,217,192,0.20)', values: [0.55, 0.88, 0.90, 0.92, 0.90, 0.85, 0.86, 0.84] }
  ];

  const CX = 430, CY = 225, R = 150, LEVELS = 4;

  function polar(angle, radius) {
    return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius];
  }

  function drawRadar() {
    const svg = document.getElementById('radarSvg');
    if (!svg) return;

    const ns = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => {
      const node = document.createElementNS(ns, tag);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      return node;
    };

    const n = LABELS.length;
    const step = (Math.PI * 2) / n;
    const start = -Math.PI / 2;

    // 网格环
    for (let l = LEVELS; l >= 1; l--) {
      const r = (R * l) / LEVELS;
      const pts = [];
      for (let i = 0; i < n; i++) pts.push(polar(start + i * step, r).join(','));
      svg.appendChild(el('polygon', {
        points: pts.join(' '),
        fill: 'none',
        stroke: 'rgba(233,226,242,0.18)',
        'stroke-width': 1
      }));
    }

    // 轴线
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(start + i * step, R);
      svg.appendChild(el('line', {
        x1: CX, y1: CY, x2: x, y2: y,
        stroke: 'rgba(233,226,242,0.14)',
        'stroke-width': 1
      }));
    }

    // 数据多边形
    SERIES.forEach(s => {
      const pts = s.values.map((v, i) => polar(start + i * step, R * v).join(','));
      svg.appendChild(el('polygon', {
        points: pts.join(' '),
        fill: s.fill,
        stroke: s.color,
        'stroke-width': 2,
        'stroke-linejoin': 'round'
      }));
      s.values.forEach((v, i) => {
        const [x, y] = polar(start + i * step, R * v);
        svg.appendChild(el('circle', {
          cx: x, cy: y, r: 4,
          fill: s.color
        }));
      });
    });

    // 轴标签
    LABELS.forEach((label, i) => {
      const angle = start + i * step;
      const [x, y] = polar(angle, R + 34);
      const anchor = Math.abs(Math.cos(angle)) < 0.25 ? 'middle'
        : (Math.cos(angle) > 0 ? 'start' : 'end');
      const t = el('text', {
        x: x, y: y + 4,
        fill: '#DCD2E2',
        'font-size': '12.5',
        'text-anchor': anchor,
        'font-family': 'inherit'
      });
      t.textContent = label;
      svg.appendChild(t);
    });
  }

  /* ---------- 回到顶部 ---------- */
  const backTop = document.getElementById('backTop');

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  drawRadar();
})();
