// ---------------------------------------------------------------------------
// Mock data — shape mirrors what a SIP-02 capability signal query returns.
// Swap MOCK_PROVIDERS for a real relay query later without touching render logic.
// ---------------------------------------------------------------------------

const MOCK_PROVIDERS = [
  {
    id: 'p1', name: 'Kessho Liquidity', nip05: 'ops@kessho.io', ipk: 'npub1kq2m...9zxf',
    regions: ['KE', 'TZ'], currencies: ['KES', 'TZS'], rails: ['M-Pesa', 'Bank Transfer'],
    capacity: 'Tier 3', trustDistance: 1, verified: true,
    attestations: [
      { type: 'Liquidity provisioning', volume: 'Tier 3', sla: 'Met', from: 'Zamara Desk' },
      { type: 'Settlement', volume: 'Tier 2', sla: 'Met', from: 'Lagos FX Corridor' },
    ],
    lastSignal: '14m ago',
  },
  {
    id: 'p2', name: 'Baraza Rails', nip05: 'desk@barazarails.co', ipk: 'npub1w9nc...48ph',
    regions: ['NG', 'GH'], currencies: ['NGN', 'GHS'], rails: ['Bank Transfer', 'Mobile Money'],
    capacity: 'Tier 2', trustDistance: 2, verified: true,
    attestations: [ { type: 'Liquidity provisioning', volume: 'Tier 2', sla: 'Met', from: 'Kessho Liquidity' } ],
    lastSignal: '3h ago',
  },
  {
    id: 'p3', name: 'Umoja Desk', nip05: 'trade@umojadesk.africa', ipk: 'npub1e73r...q1la',
    regions: ['TZ', 'UG'], currencies: ['TZS', 'UGX'], rails: ['Mobile Money'],
    capacity: 'Tier 1', trustDistance: null, verified: true,
    attestations: [],
    lastSignal: '41m ago',
  },
  {
    id: 'p4', name: 'anon-swap-42', nip05: null, ipk: 'npub1zzp0...c7uw',
    regions: ['NG'], currencies: ['NGN'], rails: ['Bank Transfer'],
    capacity: 'Tier 3', trustDistance: null, verified: false,
    attestations: [
      { type: 'Liquidity provisioning', volume: 'Tier 3', sla: 'Met', from: 'anon-desk-11' },
      { type: 'Liquidity provisioning', volume: 'Tier 3', sla: 'Met', from: 'anon-desk-19' },
    ],
    lastSignal: '2m ago',
  },
  {
    id: 'p5', name: 'Sahel Settlement Co.', nip05: 'contact@sahelsettle.com', ipk: 'npub1f4tm...2bdk',
    regions: ['SN', 'CI'], currencies: ['XOF'], rails: ['Mobile Money', 'Bank Transfer'],
    capacity: 'Tier 2', trustDistance: 3, verified: true,
    attestations: [ { type: 'API integration', volume: 'Tier 1', sla: 'Met', from: 'Baraza Rails' } ],
    lastSignal: '6h ago',
  },
  {
    id: 'p6', name: 'Ridge Capital OTC', nip05: 'liquidity@ridgeotc.io', ipk: 'npub1n6yw...x0se',
    regions: ['KE', 'RW'], currencies: ['KES', 'RWF'], rails: ['Bank Transfer'],
    capacity: 'Tier 3', trustDistance: 2, verified: true,
    attestations: [
      { type: 'Custody', volume: 'Tier 3', sla: 'Missed', from: 'Kessho Liquidity' },
      { type: 'Settlement', volume: 'Tier 2', sla: 'Met', from: 'Umoja Desk' },
    ],
    lastSignal: '52m ago',
  },
];

const REGIONS = ['All', 'NG', 'KE', 'TZ', 'GH', 'UG', 'SN', 'CI', 'RW'];
const CURRENCIES = ['All', 'NGN', 'KES', 'TZS', 'GHS', 'UGX', 'XOF', 'RWF'];

const FEED_EVENTS = [
  { kind: 30078, tag: 'capability', from: 'npub1kq2m…9zxf', note: 'signal refreshed · KE,TZ' },
  { kind: 30079, tag: 'attestation', from: 'npub1w9nc…48ph', note: 'liquidity · tier 2 · met' },
  { kind: 30078, tag: 'capability', from: 'npub1zzp0…c7uw', note: 'signal published · NG' },
  { kind: 0, tag: 'nip-05', from: 'npub1f4tm…2bdk', note: 'verified sahelsettle.com' },
  { kind: 30080, tag: 'revocation', from: 'npub19dka…7mbz', note: 'OPK rotated' },
  { kind: 30079, tag: 'attestation', from: 'npub1e73r…q1la', note: 'settlement · tier 1 · met' },
  { kind: 30078, tag: 'capability', from: 'npub1n6yw…x0se', note: 'signal refreshed · KE,RW' },
];

const KIND_COLORS = {
  attestation: 'var(--verdigris)',
  revocation: 'var(--red)',
  'nip-05': 'var(--brass)',
  capability: 'var(--text-muted)',
};

const state = { region: 'All', currency: 'All', query: '', expandedId: 'p1' };

// ---------------------------------------------------------------------------
// Theme toggle
// ---------------------------------------------------------------------------

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeBtn === theme);
  });
}

function initTheme() {
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  setTheme(prefersLight ? 'light' : 'dark');
  document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeBtn));
  });
}

// ---------------------------------------------------------------------------
// Ticker — duplicated once for a seamless CSS marquee loop (translateX -50%)
// ---------------------------------------------------------------------------

function renderTicker() {
  const track = document.getElementById('ticker-track');
  const itemHtml = (ev) => `
    <div class="ticker-item">
      <span class="ticker-kind mono" style="color:${KIND_COLORS[ev.tag] || 'var(--text-muted)'}">kind:${ev.kind}</span>
      <span class="ticker-from mono">${ev.from}</span>
      <span class="ticker-note">${ev.note}</span>
    </div>
  `;
  track.innerHTML = FEED_EVENTS.map(itemHtml).join('') + FEED_EVENTS.map(itemHtml).join('');
}

// ---------------------------------------------------------------------------
// Radial signal-strength dial — replaces a star/pill rating with hop distance
// ---------------------------------------------------------------------------

function dialSvg(distance) {
  const rings = [1, 2, 3]; // ring 1 = innermost = strongest signal
  const litCount = distance === null ? 0 : Math.max(0, 4 - distance); // dist 1 -> 3 lit, 2 -> 2 lit, 3 -> 1 lit
  const radii = [5, 9, 13];
  const circles = radii
    .map((r, i) => {
      const lit = i < litCount;
      const color = lit ? (distance === 1 ? 'var(--brass)' : 'var(--verdigris)') : 'var(--border)';
      return `<circle cx="16" cy="16" r="${r}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${lit ? 'none' : '2 3'}" />`;
    })
    .join('');
  return `<svg width="32" height="32" viewBox="0 0 32 32">${circles}</svg>`;
}

function dialLabel(distance) {
  if (distance === null) return 'no path to trust graph';
  if (distance === 1) return 'direct trust';
  return `${distance} hops from anchors`;
}

// ---------------------------------------------------------------------------
// Filter pills
// ---------------------------------------------------------------------------

function renderPills() {
  const regionHost = document.getElementById('region-pills');
  const currencyHost = document.getElementById('currency-pills');

  regionHost.innerHTML = REGIONS.map(
    (r) => `<button class="pill${state.region === r ? ' active' : ''}" data-region="${r}">${r}</button>`
  ).join('');
  currencyHost.innerHTML = CURRENCIES.map(
    (c) => `<button class="pill${state.currency === c ? ' active' : ''}" data-currency="${c}">${c}</button>`
  ).join('');

  regionHost.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => { state.region = btn.dataset.region; renderPills(); renderProviders(); });
  });
  currencyHost.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => { state.currency = btn.dataset.currency; renderPills(); renderProviders(); });
  });
}

// ---------------------------------------------------------------------------
// Ledger rows
// ---------------------------------------------------------------------------

function attestationsHtml(attestations) {
  if (attestations.length === 0) {
    return `<div class="attest-empty">No attestations recorded against this identity yet.</div>`;
  }
  return `
    <div class="attest-list">
      ${attestations.map((a) => `
        <div class="attest-row">
          <span class="attest-type">${a.type} <span class="vol">· ${a.volume}</span></span>
          <div class="attest-right">
            <span style="color:${a.sla === 'Met' ? 'var(--green)' : 'var(--red)'}">${a.sla}</span>
            <span class="attest-from mono">from ${a.from}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

const CHECK_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;
const QUESTION_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;

function rowHtml(p) {
  const expanded = state.expandedId === p.id;
  return `
    <div class="row" data-id="${p.id}">
      <button class="row-head" data-toggle="${p.id}">
        <div class="row-left">
          <div class="stamp${p.verified ? '' : ' unverified'}">${p.verified ? CHECK_SVG : QUESTION_SVG}</div>
          <div style="min-width:0">
            <div class="name-row">
              <span class="name display">${p.name}</span>
              ${p.verified ? '' : '<span class="unverified-tag">unverified</span>'}
            </div>
            <div class="meta-row">
              <span>${p.regions.join(' · ')}</span>
              <span class="sep">/</span>
              <span>${p.currencies.join(', ')}</span>
              <span class="sep">/</span>
              <span>${p.capacity}</span>
            </div>
          </div>
        </div>
        <div class="row-right">
          <div class="dial-wrap">
            <span class="dial-label mono">${dialLabel(p.trustDistance)}</span>
            ${dialSvg(p.trustDistance)}
          </div>
          <svg class="chevron${expanded ? ' open' : ''}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </div>
      </button>
      ${expanded ? `
        <div class="row-body">
          <div class="detail-grid">
            <div><div class="detail-label mono">IPK</div><div class="detail-value mono">${p.ipk}</div></div>
            <div><div class="detail-label mono">NIP-05</div><div class="detail-value mono" style="color:${p.nip05 ? 'var(--text-muted)' : 'var(--red)'}">${p.nip05 || 'none on record'}</div></div>
            <div><div class="detail-label mono">Rails</div><div class="detail-value">${p.rails.join(', ')}</div></div>
            <div><div class="detail-label mono">Last signal</div><div class="detail-value">${p.lastSignal}</div></div>
          </div>
          <div class="attest-head mono">Attestations ${p.attestations.length ? `(${p.attestations.length})` : ''}</div>
          ${attestationsHtml(p.attestations)}
        </div>
      ` : ''}
    </div>
  `;
}

function getFiltered() {
  return MOCK_PROVIDERS.filter((p) => {
    if (state.region !== 'All' && !p.regions.includes(state.region)) return false;
    if (state.currency !== 'All' && !p.currencies.includes(state.currency)) return false;
    if (state.query && !p.name.toLowerCase().includes(state.query.toLowerCase())) return false;
    return true;
  });
}

function renderProviders() {
  const list = document.getElementById('provider-list');
  const filtered = getFiltered();
  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">No capability signals match this filter right now.</div>`;
    return;
  }
  list.innerHTML = filtered.map(rowHtml).join('');
  list.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggle;
      state.expandedId = state.expandedId === id ? null : id;
      renderProviders();
    });
  });
}

function initSearch() {
  const input = document.getElementById('search-input');
  input.addEventListener('input', () => { state.query = input.value; renderProviders(); });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderTicker();
  renderPills();
  renderProviders();
  initSearch();
});
