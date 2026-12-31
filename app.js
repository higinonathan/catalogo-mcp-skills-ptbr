(() => {
  const PAGE_SIZE = 60;
  const FEAT_PAGE_SIZE = 24;
  const STORAGE_KEY = 'catalogo-mcp-skills-v1';
  const SAVED_KEY = 'catalogo-mcp-skills-saved-v1';

  const PRICE_LABELS = {
    gratuita: 'Gratuita',
    freemium: 'Freemium',
    'paga-uso': 'Paga por uso',
    paga: 'Paga'
  };

  const PRICE_ICONS = {
    gratuita: 'i-free',
    freemium: 'i-freemium',
    'paga-uso': 'i-usage',
    paga: 'i-paid'
  };

  function loadSaved() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...savedIds]));
    } catch {}
  }

  const savedIds = loadSaved();

  function priceBadgeHtml(pricing) {
    const key = PRICE_LABELS[pricing] ? pricing : 'gratuita';
    return `<span class="price-badge ${esc(key)}" title="Modelo de preço: ${esc(PRICE_LABELS[key])}"><svg class="ic" aria-hidden="true"><use href="#${PRICE_ICONS[key]}"/></svg>${esc(PRICE_LABELS[key])}</span>`;
  }

  let data = null;
  let nicheMap = new Map();

  const state = {
    niche: 'all',
    price: 'all',
    query: '',
    sort: 'stars',
    featLimit: FEAT_PAGE_SIZE,
    visibleLimit: PAGE_SIZE
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (str) => String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function initials(name) {
    const clean = String(name || 'M').replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase() || 'MC';
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString('pt-BR');
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme }));
    } catch {}
  }

  function initTheme() {
    const btn = $('#theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      saveTheme(next);
    });
  }

  function initScrollProgress() {
    const bar = $('#scroll-progress');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      bar.style.width = `${pct}%`;
    }, { passive: true });
  }

  function matchesQuery(item, q) {
    if (!q) return true;
    const hay = [
      item.name,
      item.owner,
      item.maker,
      item.descPt,
      item.descEn,
      item.license,
      item.whenToUse,
      item.catchPt,
      nicheMap.get(item.niche)?.label || ''
    ].join(' ').toLowerCase();
    return q.split(/\s+/).every((token) => hay.includes(token));
  }

  function matchesFilters(item) {
    if (state.niche !== 'all' && item.niche !== state.niche) return false;
    if (state.price === 'saved') {
      if (!savedIds.has(item.id)) return false;
    } else if (state.price !== 'all' && item.pricing !== state.price) {
      return false;
    }
    if (!matchesQuery(item, state.query.trim().toLowerCase())) return false;
    return true;
  }

  function sortItems(list, isFeatured = false) {
    const arr = [...list];
    if (state.sort === 'name') {
      arr.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
    } else if (state.sort === 'free') {
      const rank = { gratuita: 0, freemium: 1, 'paga-uso': 2, paga: 3 };
      arr.sort((a, b) => {
        const diff = (rank[a.pricing] ?? 9) - (rank[b.pricing] ?? 9);
        if (diff !== 0) return diff;
        if (isFeatured) return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
        return (b.stars || 0) - (a.stars || 0);
      });
    } else {
      if (!isFeatured) {
        arr.sort((a, b) => (b.stars || 0) - (a.stars || 0));
      }
    }
    return arr;
  }

  function renderBars() {
    const wrap = $('#niche-bars');
    if (!wrap) return;
    const counts = data.meta.nicheCounts;
    const sorted = [...data.niches].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
    const maxVal = Math.max(...sorted.map((n) => counts[n.id] || 0), 1);

    wrap.innerHTML = sorted.map((n) => {
      const c = counts[n.id] || 0;
      const pct = Math.max(4, Math.round((c / maxVal) * 100));
      const active = state.niche === n.id ? 'active' : '';
      return `
        <button type="button" class="bar-row ${active}" data-niche="${esc(n.id)}" title="Filtrar por ${esc(n.label)}">
          <span class="bar-label">${esc(n.label)}</span>
          <span class="bar-track"><span class="bar-fill" style="width:${pct}%"></span></span>
          <span class="bar-val">${formatNum(c)}</span>
        </button>
      `;
    }).join('');

    wrap.querySelectorAll('.bar-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.niche;
        state.niche = state.niche === target ? 'all' : target;
        state.visibleLimit = PAGE_SIZE;
        renderAll();
        document.querySelector('.filter-window')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderNicheChips() {
    const row = $('#niche-filters');
    if (!row) return;
    const counts = data.meta.nicheCounts;
    const allBtn = `
      <button type="button" class="filter-chip ${state.niche === 'all' ? 'active' : ''}" data-niche="all" aria-pressed="${state.niche === 'all'}">
        Todos <span class="chip-count">${formatNum(data.meta.totalAll)}</span>
      </button>
    `;
    const chips = data.niches.map((n) => {
      const active = state.niche === n.id;
      return `
        <button type="button" class="filter-chip ${active ? 'active' : ''}" data-niche="${esc(n.id)}" aria-pressed="${active}">
          ${esc(n.label)} <span class="chip-count">${formatNum(counts[n.id] || 0)}</span>
        </button>
      `;
    }).join('');

    row.innerHTML = allBtn + chips;
    row.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.niche = btn.dataset.niche;
        state.visibleLimit = PAGE_SIZE;
        renderAll();
      });
    });
  }

  function renderPriceCounts() {
    $('#pc-all').textContent = formatNum(data.meta.totalAll);
    $('#pc-gratuita').textContent = formatNum(data.meta.pricingCounts.gratuita || 0);
    $('#pc-freemium').textContent = formatNum(data.meta.pricingCounts.freemium || 0);
    $('#pc-paga-uso').textContent = formatNum(data.meta.pricingCounts['paga-uso'] || 0);
    $('#pc-paga').textContent = formatNum(data.meta.pricingCounts.paga || 0);
    $('#pc-saved').textContent = formatNum(savedIds.size);

    document.querySelectorAll('#price-filters .filter-chip').forEach((btn) => {
      const active = btn.dataset.price === state.price;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function avatarHtml(item) {
    if (item.avatarUrl) {
      return `<img class="avatar" src="${esc(item.avatarUrl)}" alt="" width="40" height="40" loading="lazy" onerror="this.outerHTML='<div class=&quot;monogram&quot;>${esc(initials(item.name))}</div>'">`;
    }
    return `<div class="monogram" aria-hidden="true">${esc(initials(item.name))}</div>`;
  }

  function cardFeaturedHtml(item) {
    const nicheLabel = nicheMap.get(item.niche)?.label || item.niche;
    const targetUrl = item.githubUrl || item.officialUrl;
    const urlLabel = targetUrl.replace(/^https?:\/\//, '');
    const priceCls = item.pricing === 'gratuita' ? 'tag-free' : 'tag-price';
    const isSaved = savedIds.has(item.id);

    return `
      <article class="window repo-card">
        <div class="win-chrome">
          <div class="win-dots" aria-hidden="true">
            <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
          </div>
          <a class="win-url" href="${esc(targetUrl)}" target="_blank" rel="noopener" title="Abrir em nova aba: ${esc(targetUrl)}">${esc(urlLabel)} <svg class="ic" style="width:11px;height:11px" aria-hidden="true"><use href="#i-out"/></svg></a>
          ${priceBadgeHtml(item.pricing)}
        </div>
        <div class="card-body">
          <div class="card-top">
            ${avatarHtml(item)}
            <div class="card-identity">
              <div class="card-owner">${esc(item.maker)} · ${esc(item.origin || 'Destaque verificado')}</div>
              <h3 class="card-title">${esc(item.name)}</h3>
            </div>
            <button type="button" class="save-btn ${isSaved ? 'saved' : ''}" data-save="${esc(item.id)}" aria-label="${isSaved ? 'Remover dos salvos' : 'Salvar item'}" title="${isSaved ? 'Salvo' : 'Salvar favorito'}">
              <svg class="ic" aria-hidden="true"><use href="#i-bookmark"/></svg>
            </button>
          </div>

          <p class="card-desc">${esc(item.descPt)}</p>

          <div class="tag-row">
            <span class="tag">${esc(nicheLabel)}</span>
            <span class="tag ${priceCls}"><svg class="ic" style="width:12px;height:12px" aria-hidden="true"><use href="#${PRICE_ICONS[item.pricing] || 'i-free'}"/></svg> ${esc(item.priceShort)}</span>
            <span class="tag">${esc(item.license)}</span>
          </div>

          <div class="callout">
            <strong>Quando usar:</strong> ${esc(item.whenToUse)}<br>
            <strong>Atenção:</strong> ${esc(item.catchPt)}
          </div>

          <div class="card-actions">
            <div class="action-links">
              <button type="button" class="btn-link" data-open="${esc(item.id)}">Detalhes</button>
              ${item.githubUrl
                ? `<a class="btn-link btn-link-accent" href="${esc(item.githubUrl)}" target="_blank" rel="noopener">GitHub <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg></a>`
                : `<a class="btn-link btn-link-accent" href="${esc(item.officialUrl)}" target="_blank" rel="noopener">Site oficial <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg></a>`
              }
            </div>
            <a class="win-url" href="${esc(item.toolcatchUrl)}" target="_blank" rel="noopener">Ver preço oficial <svg class="ic" style="width:11px;height:11px" aria-hidden="true"><use href="#i-out"/></svg></a>
          </div>
        </div>
      </article>
    `;
  }

  function cardRepoHtml(item) {
    const nicheLabel = nicheMap.get(item.niche)?.label || item.niche;
    const urlLabel = `github.com/${item.fullName}`;
    const priceCls = item.pricing === 'gratuita' ? 'tag-free' : 'tag-price';
    const isSaved = savedIds.has(item.id);

    return `
      <article class="window repo-card">
        <div class="win-chrome">
          <div class="win-dots" aria-hidden="true">
            <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
          </div>
          <a class="win-url" href="${esc(item.githubUrl)}" target="_blank" rel="noopener" title="Abrir repositório em nova aba">${esc(urlLabel)} <svg class="ic" style="width:11px;height:11px" aria-hidden="true"><use href="#i-out"/></svg></a>
          <span class="star-pill" title="${formatNum(item.stars)} estrelas">
            <svg class="ic" aria-hidden="true"><use href="#i-star"/></svg>
            ${esc(item.starsLabel)}
          </span>
        </div>
        <div class="card-body">
          <div class="card-top">
            ${avatarHtml(item)}
            <div class="card-identity">
              <div class="card-owner">${esc(item.owner)} /</div>
              <h3 class="card-title">${esc(item.name)}</h3>
            </div>
            <button type="button" class="save-btn ${isSaved ? 'saved' : ''}" data-save="${esc(item.id)}" aria-label="${isSaved ? 'Remover dos salvos' : 'Salvar item'}" title="${isSaved ? 'Salvo' : 'Salvar favorito'}">
              <svg class="ic" aria-hidden="true"><use href="#i-bookmark"/></svg>
            </button>
          </div>

          <p class="card-desc">${esc(item.descPt)}</p>

          <div class="tag-row">
            <span class="tag">${esc(nicheLabel)}</span>
            ${priceBadgeHtml(item.pricing)}
            <span class="tag">${esc(item.license)}</span>
          </div>

          <div class="card-actions">
            <div class="action-links">
              <button type="button" class="btn-link" data-open="${esc(item.id)}">Detalhes</button>
              <a class="btn-link btn-link-accent" href="${esc(item.githubUrl)}" target="_blank" rel="noopener">
                Abrir no GitHub
                <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg>
              </a>
            </div>
            <span class="win-meta">${item.isTranslated ? 'PT-BR' : 'EN'}</span>
          </div>
        </div>
      </article>
    `;
  }

  function openModal(id) {
    const item = data.featured.find((x) => x.id === id) || data.repos.find((x) => x.id === id);
    if (!item) return;

    const niche = nicheMap.get(item.niche);
    const backdrop = $('#modal-backdrop');
    const urlEl = $('#modal-url');
    const body = $('#modal-body');

    urlEl.textContent = (item.githubUrl || item.officialUrl).replace(/^https?:\/\//, '');
    const cloneCmd = item.githubUrl ? `git clone ${item.githubUrl}.git` : '';

    body.innerHTML = `
      <div>
        <div class="card-owner">${esc(item.maker || item.owner)} · ${esc(niche ? niche.label : item.niche)}</div>
        <h3 class="modal-title" id="modal-title">${esc(item.name)}</h3>
      </div>

      <div class="tag-row">
        <span class="tag ${item.pricing === 'gratuita' ? 'tag-free' : 'tag-price'}">${esc(item.priceShort)}</span>
        <span class="tag">${esc(item.license)}</span>
        ${item.stars ? `<span class="tag">${esc(item.starsLabel)} estrelas</span>` : ''}
      </div>

      <p class="card-desc">${esc(item.descPt)}</p>

      ${item.featured ? `
        <div class="callout">
          <strong>Quando usar:</strong> ${esc(item.whenToUse)}<br>
          <strong>Detalhe de preço:</strong> ${esc(item.priceDetail)} (${esc(item.paidOption)})<br>
          <strong>Atenção / Limite:</strong> ${esc(item.catchPt)}
        </div>
      ` : ''}

      ${cloneCmd ? `
        <div class="code-cmd">
          <code>${esc(cloneCmd)}</code>
          <button type="button" class="copy-btn" data-copy="${esc(cloneCmd)}">Copiar</button>
        </div>
      ` : ''}

      ${item.descEn ? `
        <div class="modal-en">
          <strong>Descrição original (EN):</strong> ${esc(item.descEn)}
        </div>
      ` : ''}

      <div class="action-links">
        ${item.githubUrl ? `<a class="btn-link btn-link-accent" href="${esc(item.githubUrl)}" target="_blank" rel="noopener">Abrir no GitHub <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg></a>` : ''}
        ${item.officialUrl && item.officialUrl !== item.githubUrl ? `<a class="btn-link" href="${esc(item.officialUrl)}" target="_blank" rel="noopener">Página oficial <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg></a>` : ''}
        ${item.toolcatchUrl ? `<a class="btn-link" href="${esc(item.toolcatchUrl)}" target="_blank" rel="noopener">Ficha ToolCatch <svg class="ic" aria-hidden="true"><use href="#i-out"/></svg></a>` : ''}
      </div>
    `;

    body.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.textContent = 'Copiado!';
          setTimeout(() => { btn.textContent = 'Copiar'; }, 1400);
        } catch {
          btn.textContent = 'Erro ao copiar';
        }
      });
    });

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('#modal-backdrop').hidden = true;
    document.body.style.overflow = '';
  }

  function renderNote(totalShown) {
    const note = $('#niche-note');
    if (!note) return;
    const parts = [];
    if (state.niche === 'all') {
      parts.push('Todos os nichos');
    } else {
      const n = nicheMap.get(state.niche);
      parts.push(`Nicho: ${n.label} (${n.desc})`);
    }
    if (state.price !== 'all') {
      parts.push(`Preço: ${PRICE_LABELS[state.price] || state.price}`);
    }
    if (state.query.trim()) {
      parts.push(`Busca: "${state.query.trim()}"`);
    }
    const SORT_LABELS = { stars: 'Mais estrelas / Destaques', name: 'Nome (A-Z)', free: 'Gratuitas primeiro' };
    parts.push(`Ordem: ${SORT_LABELS[state.sort] || state.sort}`);
    note.textContent = `${parts.join(' · ')} · ${formatNum(totalShown)} resultado(s) encontrado(s).`;
  }

  function bindCardOpeners(container) {
    container.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.open));
    });
    container.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.save;
        if (savedIds.has(id)) savedIds.delete(id);
        else savedIds.add(id);
        persistSaved();
        renderPriceCounts();
        btn.classList.toggle('saved', savedIds.has(id));
        if (state.price === 'saved') renderAll();
      });
    });
  }

  function renderAll() {
    renderBars();
    renderNicheChips();
    renderPriceCounts();

    const filteredFeatured = sortItems(data.featured.filter(matchesFilters), true);
    const filteredRepos = sortItems(data.repos.filter(matchesFilters), false);
    const totalFiltered = filteredFeatured.length + filteredRepos.length;

    $('#active-count').textContent = `${formatNum(totalFiltered)} exibido(s)`;
    $('#featured-count').textContent = `${formatNum(filteredFeatured.length)} item(ns)`;
    $('#repos-count').textContent = `${formatNum(filteredRepos.length)} item(ns)`;
    renderNote(totalFiltered);

    const featGrid = $('#featured-grid');
    const featEmpty = $('#featured-empty');
    const featSlice = filteredFeatured.slice(0, state.featLimit);
    featGrid.innerHTML = featSlice.map(cardFeaturedHtml).join('');
    featEmpty.hidden = filteredFeatured.length > 0;
    bindCardOpeners(featGrid);

    const featPager = $('#featured-pager');
    if (filteredFeatured.length > state.featLimit) {
      featPager.hidden = false;
      const featRem = filteredFeatured.length - featSlice.length;
      $('#feat-load-more').textContent = `Carregar mais ${Math.min(FEAT_PAGE_SIZE, featRem)}`;
      $('#feat-load-all').textContent = `Mostrar todas (${formatNum(filteredFeatured.length)})`;
      $('#feat-pager-info').textContent = `Exibindo ${formatNum(featSlice.length)} de ${formatNum(filteredFeatured.length)} ferramentas verificadas.`;
    } else {
      featPager.hidden = true;
      $('#feat-pager-info').textContent = '';
    }

    const reposGrid = $('#repos-grid');
    const reposEmpty = $('#repos-empty');
    const slice = filteredRepos.slice(0, state.visibleLimit);
    reposGrid.innerHTML = slice.map(cardRepoHtml).join('');
    reposEmpty.hidden = filteredRepos.length > 0;
    bindCardOpeners(reposGrid);

    const pager = $('#pager');
    const loadMore = $('#load-more');
    const loadAll = $('#load-all');
    const pagerInfo = $('#pager-info');
    if (filteredRepos.length > state.visibleLimit) {
      pager.hidden = false;
      const remaining = filteredRepos.length - slice.length;
      loadMore.textContent = `Carregar mais ${Math.min(PAGE_SIZE, remaining)}`;
      loadAll.textContent = `Mostrar todos (${formatNum(filteredRepos.length)})`;
      pagerInfo.textContent = `Exibindo ${formatNum(slice.length)} de ${formatNum(filteredRepos.length)} projetos.`;
    } else {
      pager.hidden = true;
      pagerInfo.textContent = '';
    }
  }

  function bindEvents() {
    const searchInput = $('#search-input');
    const searchForm = $('#search-form');
    const applySearch = (shouldScroll = false) => {
      state.query = searchInput.value;
      state.sort = $('#sort-select').value;
      state.featLimit = FEAT_PAGE_SIZE;
      state.visibleLimit = PAGE_SIZE;
      renderAll();
      if (shouldScroll) {
        const firstSection = document.querySelector('#destaques');
        if (firstSection) firstSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applySearch(true);
    });

    let timer = null;
    searchInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => applySearch(false), 180);
    });

    const backTop = $('#back-top');
    window.addEventListener('scroll', () => {
      backTop.hidden = window.scrollY < 420;
    }, { passive: true });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#sort-select').addEventListener('change', (e) => {
      state.sort = e.target.value;
      state.featLimit = FEAT_PAGE_SIZE;
      state.visibleLimit = PAGE_SIZE;
      renderAll();
    });

    document.querySelectorAll('#price-filters .filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.price = btn.dataset.price;
        state.featLimit = FEAT_PAGE_SIZE;
        state.visibleLimit = PAGE_SIZE;
        renderAll();
      });
    });

    $('#reset-filters').addEventListener('click', () => {
      state.niche = 'all';
      state.price = 'all';
      state.query = '';
      state.sort = 'stars';
      state.featLimit = FEAT_PAGE_SIZE;
      state.visibleLimit = PAGE_SIZE;
      searchInput.value = '';
      $('#sort-select').value = 'stars';
      renderAll();
    });

    $('#feat-load-more').addEventListener('click', () => {
      state.featLimit += FEAT_PAGE_SIZE;
      renderAll();
    });

    $('#feat-load-all').addEventListener('click', () => {
      state.featLimit = 5000;
      renderAll();
    });

    $('#load-more').addEventListener('click', () => {
      state.visibleLimit += PAGE_SIZE;
      renderAll();
    });

    $('#load-all').addEventListener('click', () => {
      state.visibleLimit = 10000;
      renderAll();
    });

    $('#modal-close').addEventListener('click', closeModal);
    $('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  async function init() {
    initTheme();
    initScrollProgress();
    try {
      const res = await fetch('data/catalog.json');
      if (!res.ok) throw new Error('Falha ao carregar data/catalog.json');
      data = await res.json();
      nicheMap = new Map(data.niches.map((n) => [n.id, n]));

      $('#meta-updated').textContent = `Atualizado em ${data.meta.updatedAt}`;
      $('#stat-total').textContent = formatNum(data.meta.totalAll);
      $('#stat-free').textContent = formatNum(data.meta.pricingCounts.gratuita || 0);
      $('#stat-freemium').textContent = formatNum((data.meta.pricingCounts.freemium || 0) + (data.meta.pricingCounts['paga-uso'] || 0) + (data.meta.pricingCounts.paga || 0));
      $('#stat-niches').textContent = formatNum(data.niches.length);

      bindEvents();
      renderAll();
    } catch (err) {
      $('#active-count').textContent = 'Erro ao carregar catálogo';
      $('#repos-empty').hidden = false;
      $('#repos-empty').textContent = `Não foi possível carregar os dados (${err.message}).`;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
