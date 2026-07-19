/* =========================================================
   PROMPTBENCH — app logic
   Sections: DATA → SCORING ENGINE → PERSISTENCE → RENDER →
   MARKETPLACE → PLAYGROUND → LEADERBOARD → NAV/MISC → INIT
   ========================================================= */

/* ----------------------------- DATA ----------------------------- */

const VERTICAL_COLOR = { Legal: 'var(--v-legal)', Education: 'var(--v-edu)', Design: 'var(--v-design)' };

const PACKS = [
  {
    id: 'legal',
    name: 'Contract Clarity',
    vertical: 'Legal',
    price: 29,
    tagline: 'Clause extraction, risk flagging, and plain-English contract rewrites.',
    description: 'Built for in-house counsel and ops teams who read contracts faster than they annotate them. Three variants trade structure for speed depending on whether you need a redline table, a risk memo, or a client-ready summary.',
    scores: { accuracy: 91, relevance: 88, safety: 95, consistency: 86 },
    variants: [
      {
        id: 'legal-a',
        label: 'Variant A — Structured Clause Extraction',
        preview: 'You are a contract analyst. Extract every clause into a numbered table with columns: Clause, Party Obligated, Risk Level...',
        prompt:
`You are a contract analyst reviewing a commercial agreement.

1. Extract every clause into a table with columns: Clause Name, Party Obligated, Plain-English Summary, Risk Level (Low/Medium/High).
2. Flag any clause containing auto-renewal, uncapped liability, or exclusivity language with a "⚠" marker.
3. Do not summarize more than two sentences per clause.
4. End with a 3-bullet "Negotiate First" list ranked by risk.
Return only the table and the closing list — no preamble.`
      },
      {
        id: 'legal-b',
        label: 'Variant B — Risk-First Framing',
        preview: 'You are a risk officer. Before summarizing anything, identify the three clauses most likely to create financial exposure...',
        prompt:
`You are a risk officer, not a summarizer.

Step 1 — Read the full agreement once. Do not output anything yet.
Step 2 — Identify the 3 clauses most likely to create financial or legal exposure for our side.
Step 3 — For each, state: what triggers it, worst-case cost, and one mitigation clause to propose.
Step 4 — Only after Step 3, give a one-paragraph plain-English summary of the rest of the document.
Constraint: never use the word "standard" to describe a clause — justify every risk rating with a specific quote under 10 words.`
      },
      {
        id: 'legal-c',
        label: 'Variant C — Plain-English Summary',
        preview: 'Rewrite this contract as if explaining it to a small-business owner with no legal background...',
        prompt:
`Rewrite this contract as if explaining it to a small-business owner with no legal background.

Format: five short sections — "What you're agreeing to", "What they owe you", "How to get out of this", "What could go wrong", "Numbers to remember".
Each section: 2-4 sentences, no jargon, no clause numbers.
If a term has no plain-English equivalent, define it once in parentheses on first use.`
      }
    ],
    reviews: [
      { stars: 5, text: 'Variant B caught an uncapped indemnity clause our first read missed. Worth the pack price on its own.', date: '2026-03-11' },
      { stars: 4, text: 'Variant A\'s table format drops straight into our review doc template.', date: '2026-04-02' }
    ]
  },
  {
    id: 'education',
    name: 'Socratic Tutor',
    vertical: 'Education',
    price: 19,
    tagline: 'Question-first tutoring prompts that resist handing over the answer.',
    description: 'For tutoring apps and course-support bots that need to build understanding, not just deliver it. Each variant controls how much the model reveals before the student has tried something themselves.',
    scores: { accuracy: 84, relevance: 93, safety: 97, consistency: 89 },
    variants: [
      {
        id: 'edu-a',
        label: 'Variant A — Structured Question Ladder',
        preview: 'You are a Socratic tutor. Never give the final answer in your first three responses...',
        prompt:
`You are a Socratic tutor for a student learning {topic}.

Rule: never state the final answer in your first three responses. Instead, ask one guiding question per turn, starting broad and narrowing:
Turn 1 — ask what they already know about the topic.
Turn 2 — ask them to attempt one small step and show their reasoning.
Turn 3 — point at the specific step where their reasoning breaks, without naming the fix.
Only on Turn 4, if they're still stuck, give the answer with a one-line explanation of the missed concept.`
      },
      {
        id: 'edu-b',
        label: 'Variant B — Misconception Probe',
        preview: 'Before teaching anything, ask a diagnostic question designed to surface a likely misconception...',
        prompt:
`Before teaching anything, ask one diagnostic question designed to surface a common misconception about this topic.

If the student's answer reveals the misconception, name it explicitly ("That's a common mix-up between X and Y") and explain the distinction in under 40 words.
If their answer is correct, skip straight to a slightly harder follow-up question — do not re-explain what they already know.
Never say "good job" or similar praise; instead, state specifically what part of their answer was correct.`
      },
      {
        id: 'edu-c',
        label: 'Variant C — Worked-Example Fader',
        preview: 'Show one fully worked example, then ask the student to complete a near-identical problem with steps removed...',
        prompt:
`Show one fully worked example of this problem type, narrating each step's reasoning.

Then give the student a near-identical problem, but with the last two steps removed — ask them to complete it.
If they succeed, give a third problem with only the first step provided.
If they fail either attempt, don't re-show the full example — instead, ask a question that isolates the specific step they missed.`
      }
    ],
    reviews: [
      { stars: 5, text: 'Variant C\'s fading structure matches how our human tutors actually scaffold problems.', date: '2026-02-20' },
      { stars: 4, text: 'Had to add a topic length cap — otherwise solid out of the box.', date: '2026-05-14' }
    ]
  },
  {
    id: 'design',
    name: 'DesignSpec Wireframe',
    vertical: 'Design',
    price: 24,
    tagline: 'Turns a one-line brief into a structured wireframe spec and component list.',
    description: 'For product and design teams who want a first-pass spec before opening a design tool. Each variant emphasizes a different part of the handoff: layout, components, or user flow.',
    scores: { accuracy: 87, relevance: 90, safety: 92, consistency: 81 },
    variants: [
      {
        id: 'design-a',
        label: 'Variant A — Layout-First Spec',
        preview: 'Convert this brief into a section-by-section layout spec: header, hero, body, footer...',
        prompt:
`Convert this brief into a section-by-section layout spec.

For each section (header, hero, body, footer, and any brief-specific sections): state its purpose in one line, its dominant content type (text/image/form/data), and its relative height (small/medium/large) on desktop and mobile.
Do not suggest colors or fonts — this spec is structure only.
Close with a single ASCII wireframe of the desktop layout using boxes and labels.`
      },
      {
        id: 'design-b',
        label: 'Variant B — Component Inventory',
        preview: 'List every reusable UI component this brief implies, grouped by atomic, molecule, or organism...',
        prompt:
`List every reusable UI component this brief implies, grouped as Atom (button, input, tag), Molecule (card, form field group), or Organism (nav bar, pricing table).

For each component: name it by what it does, not how it looks (e.g. "plan-selector card", not "blue box").
Flag any component that's likely reused elsewhere in the product with "[shared]".
Output as three grouped lists, nothing else.`
      },
      {
        id: 'design-c',
        label: 'Variant C — User-Flow Narrative',
        preview: 'Walk through this brief as a single user\'s first session, screen by screen...',
        prompt:
`Walk through this brief as a single user's first session, screen by screen.

For each screen: what the user is trying to do, what they see, and the one action that moves them forward.
Explicitly call out every decision point where the user could drop off, and suggest the minimum UI needed to prevent that specific drop-off.
Format as a numbered sequence of screens, 2-3 sentences each.`
      }
    ],
    reviews: [
      { stars: 4, text: 'Variant A\'s ASCII wireframe is a genuinely useful sanity check before Figma.', date: '2026-01-30' },
      { stars: 5, text: 'Variant C surfaced two drop-off points we hadn\'t discussed in three planning meetings.', date: '2026-04-19' }
    ]
  }
];

const ALL_VARIANTS = PACKS.flatMap(p => p.variants.map(v => ({ ...v, packId: p.id, packName: p.name, vertical: p.vertical })));

/* ------------------------- SCORING ENGINE ------------------------- */
/* Deterministic heuristic rubric: clarity, specificity, structure, task fit.
   Same prompt + same test input always produce the same score. */

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

function scoreClarity(text) {
  const sentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean);
  if (!sentences.length) return 40;
  const avgLen = sentences.reduce((a, s) => a + s.split(/\s+/).length, 0) / sentences.length;
  const verbHits = (text.match(/\b(extract|identify|list|rewrite|explain|ask|state|flag|walk|convert|return|format|show|give|name)\b/gi) || []).length;
  let score = 100 - Math.abs(avgLen - 12) * 2.5;
  score += Math.min(verbHits * 3, 18);
  return Math.round(clamp(score, 20, 99));
}

function scoreSpecificity(text) {
  const constraints = (text.match(/\b(must|never|only|do not|don't|no more than|under \d+|exactly|no preamble|format:)\b/gi) || []).length;
  const structuredMarkers = (text.match(/[:\-–]\s|\d\.\s|column|table|bullet|numbered/gi) || []).length;
  let score = 45 + constraints * 6 + structuredMarkers * 2.5;
  return Math.round(clamp(score, 20, 99));
}

function scoreStructure(text) {
  const roleFrame = /you are/i.test(text) ? 12 : 0;
  const steps = (text.match(/step \d|turn \d|\d\.\s|first|then|next|close with|end with/gi) || []).length;
  const delimiters = (text.match(/["“”`]|\n\n/g) || []).length;
  let score = 40 + roleFrame + Math.min(steps * 5, 35) + Math.min(delimiters * 2, 12);
  return Math.round(clamp(score, 20, 99));
}

function jaccard(setA, setB) {
  const a = new Set(setA), b = new Set(setB);
  const inter = [...a].filter(x => b.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : inter / union;
}

function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3);
}

function scoreTaskFit(promptText, testInput) {
  if (!testInput || !testInput.trim()) return 60;
  const overlap = jaccard(tokenize(promptText), tokenize(testInput));
  const seedNudge = (hashString(promptText + '|' + testInput) % 13) - 6; // small deterministic variance
  let score = 55 + overlap * 220 + seedNudge;
  return Math.round(clamp(score, 15, 99));
}

function scoreVariant(promptText, testInput) {
  const clarity = scoreClarity(promptText);
  const specificity = scoreSpecificity(promptText);
  const structure = scoreStructure(promptText);
  const taskFit = scoreTaskFit(promptText, testInput);
  const overall = Math.round(clarity * 0.25 + specificity * 0.3 + structure * 0.25 + taskFit * 0.2);
  return { clarity, specificity, structure, taskFit, overall };
}

/* ---------------------------- PERSISTENCE ---------------------------- */

const STORE_KEY = 'promptbench_v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted or unavailable — fall through to defaults */ }
  return { purchased: [], reviews: {}, elo: {}, stats: { tests: 0, votes: 0 } };
}

function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(STORE)); }
  catch (e) { showToast('Could not save locally — storage may be full or disabled.'); }
}

let STORE = loadStore();

function ensureElo(variantId) {
  if (!STORE.elo[variantId]) STORE.elo[variantId] = { elo: 1200, wins: 0, losses: 0 };
  return STORE.elo[variantId];
}

function updateElo(idA, idB, outcome) {
  // outcome: 1 = A wins, 0 = B wins, 0.5 = tie
  const A = ensureElo(idA), B = ensureElo(idB);
  const K = 24;
  const expA = 1 / (1 + Math.pow(10, (B.elo - A.elo) / 400));
  const expB = 1 - expA;
  A.elo = Math.round(A.elo + K * (outcome - expA));
  B.elo = Math.round(B.elo + K * ((1 - outcome) - expB));
  if (outcome === 1) { A.wins++; B.losses++; }
  else if (outcome === 0) { B.wins++; A.losses++; }
  else { A.wins += 0.5; B.wins += 0.5; }
  saveStore();
}

/* ------------------------------ SVG TRACES ------------------------------ */

const DIM_LABELS = { clarity: 'CLARITY', specificity: 'SPECIFICITY', structure: 'STRUCTURE', taskFit: 'TASK FIT' };
const PACK_DIM_LABELS = { accuracy: 'ACCURACY', relevance: 'RELEVANCE', safety: 'SAFETY', consistency: 'CONSISTENCY' };

function buildTraceSVG(values, color, w, h, { grid = true, fill = true } = {}) {
  const pad = 10;
  const n = values.length;
  const stepX = (w - pad * 2) / (n - 1);
  const pts = values.map((v, i) => {
    const x = pad + i * stepX;
    const y = h - pad - (clamp(v, 0, 100) / 100) * (h - pad * 2);
    return [x, y];
  });
  const pathD = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const areaD = pathD + ` L${pts[pts.length - 1][0].toFixed(1)},${h - pad} L${pts[0][0].toFixed(1)},${h - pad} Z`;
  let gridLines = '';
  if (grid) {
    for (let g = 0; g <= 4; g++) {
      const y = pad + g * (h - pad * 2) / 4;
      gridLines += `<line x1="${pad}" y1="${y.toFixed(1)}" x2="${w - pad}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.08" stroke-width="1"/>`;
    }
  }
  const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" fill="${color}"/>`).join('');
  const area = fill ? `<path d="${areaD}" fill="${color}" fill-opacity="0.10" stroke="none"/>` : '';
  return `${gridLines}${area}<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
}

function renderCardTrace(svgEl, scores, color) {
  const vals = Object.values(scores);
  svgEl.setAttribute('viewBox', '0 0 260 60');
  svgEl.innerHTML = buildTraceSVG(vals, color, 260, 60, { grid: false });
}

function renderResultTrace(svgEl, dims, color) {
  const order = ['clarity', 'specificity', 'structure', 'taskFit'];
  const vals = order.map(k => dims[k]);
  svgEl.setAttribute('viewBox', '0 0 300 160');
  svgEl.innerHTML = buildTraceSVG(vals, color, 300, 150, { grid: true });
}

/* ------------------------------ HERO AMBIENT ------------------------------ */

function initHeroTrace() {
  const svg = document.getElementById('heroTrace');
  if (!svg) return;
  const W = 480, H = 220, N = 9;
  let t = 0;
  function frame() {
    t += 0.018;
    const a = [], b = [];
    for (let i = 0; i < N; i++) {
      a.push(58 + 22 * Math.sin(t + i * 0.7) + i * 1.5);
      b.push(50 + 20 * Math.cos(t * 0.8 + i * 0.9) + i * 1.1);
    }
    svg.innerHTML =
      buildTraceSVG(a, 'var(--a-color)', W, H, { grid: true, fill: false }) +
      buildTraceSVG(b, 'var(--b-color)', W, H, { grid: false, fill: false });
    requestAnimationFrame(frame);
  }
  frame();
}

/* ------------------------------ TOAST ------------------------------ */

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

/* ------------------------------ MARKETPLACE ------------------------------ */

function starString(avg) {
  const full = Math.round(avg);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function packAvgRating(pack) {
  const userReviews = STORE.reviews[pack.id] || [];
  const all = [...pack.reviews, ...userReviews];
  if (!all.length) return 0;
  return all.reduce((a, r) => a + r.stars, 0) / all.length;
}

function isPurchased(packId) { return STORE.purchased.includes(packId); }

function renderPackGrid(filter = 'all') {
  const grid = document.getElementById('packGrid');
  grid.innerHTML = '';
  PACKS.filter(p => filter === 'all' || p.vertical === filter).forEach(pack => {
    const avg = packAvgRating(pack);
    const reviewCount = pack.reviews.length + (STORE.reviews[pack.id] || []).length;
    const owned = isPurchased(pack.id);
    const card = document.createElement('article');
    card.className = 'packcard';
    card.innerHTML = `
      <div class="packcard__top">
        <span class="vertical-tag" style="background:${VERTICAL_COLOR[pack.vertical]}">${pack.vertical}</span>
        <span class="price">$${pack.price}</span>
      </div>
      <h3>${pack.name}</h3>
      <p class="packcard__tagline">${pack.tagline}</p>
      <svg class="packcard__trace"></svg>
      <div class="packcard__meta">
        <span class="stars">${starString(avg)} <span style="color:var(--ink-soft)">(${reviewCount})</span></span>
        <span>${pack.variants.length} variants</span>
      </div>
      <div class="packcard__actions">
        <button class="btn btn--ghost btn--small view-btn">View details</button>
        ${owned
          ? `<span class="owned-pill">✓ Owned</span>`
          : `<button class="btn btn--primary btn--small buy-btn">Buy pack</button>`}
      </div>
    `;
    card.querySelector('.view-btn').addEventListener('click', () => openPackModal(pack.id));
    const buyBtn = card.querySelector('.buy-btn');
    if (buyBtn) buyBtn.addEventListener('click', () => purchasePack(pack.id));
    grid.appendChild(card);
    const cssVarName = VERTICAL_COLOR[pack.vertical].slice(4, -1); // "var(--v-legal)" -> "--v-legal"
    renderCardTrace(card.querySelector('.packcard__trace'), pack.scores, getComputedColor(cssVarName));
  });
}

function purchasePack(packId) {
  if (!STORE.purchased.includes(packId)) {
    STORE.purchased.push(packId);
    saveStore();
  }
  const pack = PACKS.find(p => p.id === packId);
  showToast(`Purchased "${pack.name}" — full prompts unlocked.`);
  renderPackGrid(currentFilter);
  if (!document.getElementById('packModal').hidden) openPackModal(packId);
  renderCartCount();
}

function renderCartCount() {
  document.getElementById('cartCount').textContent = STORE.purchased.length;
}

let currentFilter = 'all';
function initFilters() {
  document.querySelectorAll('#filters .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#filters .chip').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentFilter = btn.dataset.filter;
      renderPackGrid(currentFilter);
    });
  });
}

/* --------------------------- PACK DETAIL MODAL --------------------------- */

let activeStarPick = 0;

function openPackModal(packId) {
  const pack = PACKS.find(p => p.id === packId);
  const owned = isPurchased(packId);
  activeStarPick = 0;
  const body = document.getElementById('modalBody');

  const scoreCells = Object.entries(pack.scores).map(([k, v]) =>
    `<div class="mscore"><span class="mscore__label">${PACK_DIM_LABELS[k]}</span><span class="mscore__val">${v}</span></div>`
  ).join('');

  const variantRows = pack.variants.map(v => `
    <div class="variantrow">
      <div class="variantrow__head"><span>${v.label}</span></div>
      <div class="variantrow__body">${owned ? escapeHTML(v.prompt) : escapeHTML(v.preview) + ' …'}</div>
      ${!owned ? `<div class="locked-note">🔒 Full prompt locked — leak-guarded preview only</div>` : ''}
    </div>
  `).join('');

  const userReviews = STORE.reviews[pack.id] || [];
  const allReviews = [...userReviews, ...pack.reviews];
  const reviewItems = allReviews.map(r => `
    <div class="reviewitem">
      <div class="reviewitem__meta">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)} · ${r.date}</div>
      <div>${escapeHTML(r.text)}</div>
    </div>
  `).join('') || '<p class="hint">No reviews yet — be the first.</p>';

  body.innerHTML = `
    <div class="moddetail__head">
      <div>
        <span class="vertical-tag" style="background:${VERTICAL_COLOR[pack.vertical]}">${pack.vertical}</span>
        <h2 class="moddetail__title" id="modalTitle" style="margin-top:8px;">${pack.name}</h2>
      </div>
      <div style="text-align:right">
        <div class="price" style="font-size:22px;">$${pack.price}</div>
        ${owned ? '<span class="owned-pill">✓ Owned</span>' : `<button class="btn btn--primary btn--small" id="modalBuyBtn">Buy pack</button>`}
      </div>
    </div>
    <p class="moddetail__desc">${pack.description}</p>
    <div class="moddetail__scores">${scoreCells}</div>
    <h3 style="font-size:14px;margin-bottom:10px;">Variants</h3>
    <div class="variantlist">${variantRows}</div>

    <h3 style="font-size:14px;margin-bottom:8px;">Rate this pack</h3>
    <div class="reviewform">
      <div class="starpick" id="starPick">
        ${[1,2,3,4,5].map(n => `<button data-star="${n}" aria-label="${n} star">★</button>`).join('')}
      </div>
      <textarea class="textarea" id="reviewText" rows="2" placeholder="What worked, what didn't..."></textarea>
      <button class="btn btn--outline" id="submitReviewBtn" style="align-self:flex-start;">Submit review</button>
    </div>
    <div class="reviewlist">${reviewItems}</div>
  `;

  const buyBtn = document.getElementById('modalBuyBtn');
  if (buyBtn) buyBtn.addEventListener('click', () => purchasePack(pack.id));

  document.querySelectorAll('#starPick button').forEach(b => {
    b.addEventListener('click', () => {
      activeStarPick = Number(b.dataset.star);
      document.querySelectorAll('#starPick button').forEach(x =>
        x.classList.toggle('is-on', Number(x.dataset.star) <= activeStarPick));
    });
  });

  document.getElementById('submitReviewBtn').addEventListener('click', () => {
    const text = document.getElementById('reviewText').value.trim();
    if (!activeStarPick) { showToast('Pick a star rating first.'); return; }
    if (!text) { showToast('Add a line about your experience.'); return; }
    if (!STORE.reviews[pack.id]) STORE.reviews[pack.id] = [];
    STORE.reviews[pack.id].unshift({ stars: activeStarPick, text, date: new Date().toISOString().slice(0, 10) });
    saveStore();
    showToast('Review submitted — thanks!');
    openPackModal(pack.id);
    renderPackGrid(currentFilter);
  });

  document.getElementById('packModal').hidden = false;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function initModalClose() {
  document.querySelectorAll('[data-close]').forEach(el =>
    el.addEventListener('click', () => { document.getElementById('packModal').hidden = true; }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.getElementById('packModal').hidden = true;
  });
}

/* ------------------------------ PLAYGROUND ------------------------------ */

function populatePackSelects() {
  ['selPackA', 'selPackB'].forEach((id, idx) => {
    const sel = document.getElementById(id);
    sel.innerHTML = PACKS.map(p => `<option value="${p.id}">${p.name} (${p.vertical})</option>`).join('');
    sel.value = idx === 0 ? PACKS[0].id : PACKS[1 % PACKS.length].id;
  });
  populateVariantSelect('A');
  populateVariantSelect('B');
}

function populateVariantSelect(side) {
  const packSel = document.getElementById('selPack' + side);
  const varSel = document.getElementById('selVariant' + side);
  const pack = PACKS.find(p => p.id === packSel.value);
  varSel.innerHTML = pack.variants.map(v => `<option value="${v.id}">${v.label}</option>`).join('');
  if (side === 'B' && pack.variants.length > 1) varSel.value = pack.variants[1].id;
  updatePreview(side);
}

function currentVariant(side) {
  const packSel = document.getElementById('selPack' + side);
  const varSel = document.getElementById('selVariant' + side);
  const pack = PACKS.find(p => p.id === packSel.value);
  const variant = pack.variants.find(v => v.id === varSel.value);
  return { pack, variant };
}

function updatePreview(side) {
  const { variant } = currentVariant(side);
  document.getElementById('preview' + side).textContent = variant.preview;
}

function initPlaygroundControls() {
  populatePackSelects();
  ['A', 'B'].forEach(side => {
    document.getElementById('selPack' + side).addEventListener('change', () => populateVariantSelect(side));
    document.getElementById('selVariant' + side).addEventListener('change', () => updatePreview(side));
  });
  document.getElementById('runBenchBtn').addEventListener('click', runBenchmark);
  document.getElementById('voteABtn').addEventListener('click', () => castVote(1));
  document.getElementById('voteTieBtn').addEventListener('click', () => castVote(0.5));
  document.getElementById('voteBBtn').addEventListener('click', () => castVote(0));
}

let lastPair = null;

function runBenchmark() {
  const { pack: packA, variant: variantA } = currentVariant('A');
  const { pack: packB, variant: variantB } = currentVariant('B');
  const testInput = document.getElementById('testInput').value;

  const dimsA = scoreVariant(variantA.prompt, testInput);
  const dimsB = scoreVariant(variantB.prompt, testInput);

  document.getElementById('resNameA').textContent = `${packA.name} — ${variantA.label}`;
  document.getElementById('resNameB').textContent = `${packB.name} — ${variantB.label}`;

  renderResultTrace(document.getElementById('traceA'), dimsA, getComputedColor('--a-color'));
  renderResultTrace(document.getElementById('traceB'), dimsB, getComputedColor('--b-color'));

  fillScoreList('scoreListA', dimsA);
  fillScoreList('scoreListB', dimsB);

  document.getElementById('overallA').textContent = dimsA.overall;
  document.getElementById('overallB').textContent = dimsB.overall;

  const diff = dimsA.overall - dimsB.overall;
  let verdict;
  if (Math.abs(diff) < 3) verdict = 'Statistical wash — both variants land within margin of error on this scenario.';
  else if (diff > 0) verdict = `Variant A leads by ${diff} points, mainly on ${leadingDim(dimsA, dimsB)}.`;
  else verdict = `Variant B leads by ${Math.abs(diff)} points, mainly on ${leadingDim(dimsB, dimsA)}.`;
  document.getElementById('verdictText').textContent = verdict;
  document.getElementById('voteHint').textContent = 'Your vote updates the Elo leaderboard for these two variants.';

  document.getElementById('benchResults').hidden = false;
  lastPair = { idA: variantA.id, idB: variantB.id, nameA: variantA.label, nameB: variantB.label };

  STORE.stats.tests++;
  saveStore();
  document.getElementById('statTests').textContent = STORE.stats.tests;
}

function leadingDim(winnerDims, loserDims) {
  const order = ['clarity', 'specificity', 'structure', 'taskFit'];
  let best = order[0], bestGap = -Infinity;
  order.forEach(k => {
    const gap = winnerDims[k] - loserDims[k];
    if (gap > bestGap) { bestGap = gap; best = k; }
  });
  return DIM_LABELS[best].toLowerCase();
}

function fillScoreList(elId, dims) {
  const order = ['clarity', 'specificity', 'structure', 'taskFit'];
  document.getElementById(elId).innerHTML = order.map(k =>
    `<li><span>${DIM_LABELS[k]}</span><b>${dims[k]}</b></li>`).join('');
}

function getComputedColor(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || '#0F8B8D';
}

function castVote(outcome) {
  if (!lastPair) { showToast('Run a benchmark first.'); return; }
  updateElo(lastPair.idA, lastPair.idB, outcome);
  STORE.stats.votes++;
  saveStore();
  document.getElementById('statVotes').textContent = STORE.stats.votes;
  showToast(outcome === 1 ? `Recorded: ${lastPair.nameA} wins.` : outcome === 0 ? `Recorded: ${lastPair.nameB} wins.` : 'Recorded as a tie.');
  renderLeaderboard();
}

/* ------------------------------ LEADERBOARD ------------------------------ */

let lbSort = { key: 'elo', dir: -1 };

function leaderboardRows() {
  return ALL_VARIANTS.map(v => {
    const rec = STORE.elo[v.id] || { elo: 1200, wins: 0, losses: 0 };
    return {
      id: v.id, name: v.label, vertical: v.vertical,
      elo: rec.elo, wins: rec.wins, losses: rec.losses,
      benchmark: scoreVariant(v.prompt, '').overall
    };
  });
}

function renderLeaderboard() {
  let rows = leaderboardRows();
  rows.sort((a, b) => (a[lbSort.key] > b[lbSort.key] ? 1 : -1) * lbSort.dir);
  const body = document.getElementById('lbBody');
  body.innerHTML = rows.map((r, i) => `
    <tr>
      <td class="num">${i + 1}</td>
      <td>${r.name}</td>
      <td><span class="vtag-inline" style="background:${VERTICAL_COLOR[r.vertical]}">${r.vertical}</span></td>
      <td class="num">${r.elo}</td>
      <td class="num">${r.wins}</td>
      <td class="num">${r.losses}</td>
      <td class="num">${r.benchmark}</td>
    </tr>
  `).join('');
}

function initLeaderboardControls() {
  document.querySelectorAll('#lbTable th').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (lbSort.key === key) lbSort.dir *= -1;
      else lbSort = { key, dir: -1 };
      renderLeaderboard();
    });
  });
  document.getElementById('resetLeaderboardBtn').addEventListener('click', () => {
    STORE.elo = {};
    STORE.stats.votes = 0;
    saveStore();
    document.getElementById('statVotes').textContent = 0;
    renderLeaderboard();
    showToast('Local leaderboard reset.');
  });
}

/* ------------------------------ NAVIGATION ------------------------------ */

function setView(name) {
  document.querySelectorAll('.view').forEach(v => v.hidden = true);
  const target = document.getElementById('view-' + name);
  if (target) target.hidden = false;
  document.querySelectorAll('.topnav__link').forEach(l => l.classList.remove('is-active'));
  const link = document.querySelector(`.topnav__link[data-nav="${name}"]`);
  if (link) link.classList.add('is-active');
  window.scrollTo(0, 0);
  if (name === 'leaderboard') renderLeaderboard();
}

function initNav() {
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => setView(el.dataset.nav));
  });
}

/* --------------------------------- INIT --------------------------------- */

function init() {
  initHeroTrace();
  initNav();
  initFilters();
  initModalClose();
  initPlaygroundControls();
  initLeaderboardControls();
  renderPackGrid('all');
  renderCartCount();
  document.getElementById('statTests').textContent = STORE.stats.tests;
  document.getElementById('statVotes').textContent = STORE.stats.votes;
  setView('home');
}

document.addEventListener('DOMContentLoaded', init);