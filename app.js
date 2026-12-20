(() => {
  'use strict';

  // Houd de grote textuur buiten CSS-variabelen met een begrensde waardeomvang.
  const embeddedRust = document.getElementById('embedded-rust');
  if (embeddedRust) {
    const bytes = Uint8Array.from(atob(embeddedRust.textContent.trim()), char => char.charCodeAt(0));
    const textureUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
    document.documentElement.style.setProperty('--steel', `url("${textureUrl}")`);
    embeddedRust.remove();
  }
  const embeddedPhotos = document.getElementById('embedded-photos');
  const photoSources = embeddedPhotos ? JSON.parse(embeddedPhotos.textContent) : {};
  if (embeddedPhotos) embeddedPhotos.remove();

  const categories = window.assemblageCatalogus;

  const $ = id => document.getElementById(id);
  const app = $('app');
  const storageKey = 'ter-aa-pc-assemblage-roest-v1';
  const itemsPerPage = 3;
  const partIndex = new Map();
  categories.forEach(category => category.parts.forEach(part => partIndex.set(part.id, { part, category })));
  const state = { category: 0, expanded: true, selected: {}, page: 0, pinned: false, inspected: null };
  let statusTimer;
  let touchStartX;

  function resize() {
    document.documentElement.style.setProperty('--fit', String(Math.min(window.innerWidth / 1000, window.innerHeight / 500)));
  }
  function spriteStyle(index) {
    return `--sprite-x:${(index % 4) * 100 / 3}%;--sprite-y:${Math.floor(index / 4) * 100 / 3}%`;
  }
  function sprite(index) {
    const el = document.createElement('span');
    el.className = 'part-art';
    el.style.cssText = spriteStyle(index);
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function partArt(part) {
    if (!part.image) return sprite(part.sprite);
    if (part.kind === 'product') return productArt(part);
    const art = document.createElement('span');
    const isCase = part.kind === 'case';
    art.className = isCase ? 'part-art case-art' : 'part-art photo-art';
    art.dataset.photoId = part.id;
    art.setAttribute('aria-hidden', 'true');
    art.style.setProperty('--board-width', `${part.widthMm}`);
    art.style.setProperty('--board-height', `${part.heightMm}`);
    const body = document.createElement('span'); body.className = isCase ? 'case-body' : 'board-body';
    const image = document.createElement('img');
    image.src = photoSources[part.image] || part.image;
    image.alt = ''; image.draggable = false;
    const [x,y,width,height] = isCase ? part.photo.bounds : part.photo.pcb;
    if (isCase) {
      art.style.setProperty('--case-height', String(part.heightMm));
      art.style.setProperty('--case-aspect', String(width / height));
      if (part.photo.clip) image.style.clipPath = part.photo.clip;
    }
    image.style.width = `${100 * part.photo.width / width}%`;
    image.style.height = `${100 * part.photo.height / height}%`;
    image.style.left = `${-100 * x / width}%`;
    image.style.top = `${-100 * y / height}%`;
    body.append(image); art.append(body);
    return art;
  }
  function productArt(part) {
    const art = document.createElement('span');
    art.className = 'part-art product-art';
    art.dataset.photoId = part.id;
    art.setAttribute('aria-hidden', 'true');
    const body = document.createElement('span'); body.className = 'product-body';
    const [x,y,width,height] = part.photo.bounds;
    const maximum = Math.max(width,height);
    const scale = part.visualScale || 1;
    body.style.width = `calc(var(--product-size) * ${scale * width / maximum})`;
    body.style.height = `calc(var(--product-size) * ${scale * height / maximum})`;
    const image = document.createElement('img');
    image.src = photoSources[part.image] || part.image;
    image.alt = ''; image.draggable = false;
    image.style.width = `${100 * part.photo.width / width}%`;
    image.style.height = `${100 * part.photo.height / height}%`;
    image.style.left = `${-100 * x / width}%`;
    image.style.top = `${-100 * y / height}%`;
    if (part.photo.clip) image.style.clipPath = part.photo.clip;
    body.append(image); art.append(body);
    return art;
  }
  function selectedEntries() {
    return categories.filter(category => state.selected[category.id]).map(category => ({ category, part: partIndex.get(state.selected[category.id]).part }));
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state.selected)); } catch (_) { /* De werkbank blijft werken zonder opslagtoegang. */ }
  }
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
      for (const category of categories) {
        if (typeof saved[category.id] === 'string' && category.parts.some(part => part.id === saved[category.id])) state.selected[category.id] = saved[category.id];
      }
      // Iedere start begint met een lege plek voor de opnieuw te kiezen kast.
      if (state.selected.behuizing) {
        delete state.selected.behuizing;
        save();
      }
    } catch (_) { /* Een ongeldige of onbereikbare opslag wordt overgeslagen. */ }
  }
  function status(message, persistent = false) {
    clearTimeout(statusTimer);
    $('status').textContent = message;
    if (!persistent) statusTimer = setTimeout(() => { $('status').textContent = 'Wijs een voorbeeld aan voor de specificaties.'; }, 5500);
  }
  function hideSpecs(force = false) {
    if (state.pinned && !force) return;
    state.pinned = false;
    state.inspected = null;
    $('specs').hidden = true;
    $('specs').classList.remove('pinned');
    $('close-specs').hidden = true;
    $('welcome-note').classList.toggle('quiet', selectedEntries().length > 0);
  }
  function showSpecs(part, category, pinned = false) {
    if (state.pinned && !pinned) return;
    state.pinned = pinned;
    state.inspected = part.id;
    $('specs').classList.toggle('pinned', pinned);
    $('specs').classList.toggle('case-specs', part.kind === 'case');
    $('close-specs').hidden = !pinned;
    const art = partArt(part); art.id = 'spec-art'; $('spec-art').replaceWith(art);
    $('spec-model').textContent = part.name;
    $('spec-category').textContent = category.name + (part.sku ? ` · ${part.sku}` : '');
    $('spec-rows').replaceChildren();
    part.specs.forEach(([label, value]) => {
      const dt = document.createElement('dt'); dt.textContent = label;
      const dd = document.createElement('dd'); dd.textContent = value;
      $('spec-rows').append(dt, dd);
    });
    $('spec-source').hidden = !part.source;
    if (part.source) $('spec-source').href = part.source;
    else $('spec-source').removeAttribute('href');
    $('spec-hint').textContent = state.selected[category.id] === part.id ? 'Dit onderdeel zit in je koker.' : 'Klik op het voorbeeld om het te bewaren.';
    $('specs').hidden = false;
    $('specs').style.top = `${Math.max(57, Math.min(132, 449 - $('specs').offsetHeight))}px`;
    $('welcome-note').classList.add('quiet');
  }
  function renderExamples() {
    const category = categories[state.category];
    $('category-name').textContent = category.name;
    $('category-name').style.fontSize = category.name.length > 11 ? '26px' : '30px';
    $('category-count').textContent = `${state.category + 1} / ${categories.length}`;
    const isBoard = category.id === 'moederbord';
    $('open-board-view').hidden = false;
    $('open-board-view').textContent = isBoard ? 'Op schaal' : 'Vergelijk';
    $('open-board-view').setAttribute('aria-label', isBoard ? 'Moederborden groter op dezelfde schaal bekijken' : `${category.name} groter vergelijken`);
    $('examples-label').hidden = true;
    $('examples').replaceChildren();
    category.parts.forEach(part => {
      const card = document.createElement('article');
      card.className = 'example' + (state.selected[category.id] === part.id ? ' is-selected' : '');
      const choose = document.createElement('button');
      choose.className = 'part-select'; choose.type = 'button'; choose.dataset.partId = part.id;
      choose.setAttribute('aria-label', `${part.name}, ${part.subtitle}. Kies dit onderdeel.`);
      choose.setAttribute('aria-pressed', String(state.selected[category.id] === part.id));
      const copy = document.createElement('span'); copy.className = 'part-copy';
      const name = document.createElement('span'); name.className = 'part-name'; name.textContent = part.name;
      const subtitle = document.createElement('span'); subtitle.className = 'part-subtitle'; subtitle.textContent = part.subtitle;
      copy.append(name, subtitle); choose.append(partArt(part), copy);
      choose.addEventListener('click', () => selectPart(part, category, choose));
      const info = document.createElement('button');
      info.className = 'part-info'; info.type = 'button'; info.textContent = 'i'; info.setAttribute('aria-label', `Specificaties van ${part.name} vastzetten`);
      info.addEventListener('click', event => { event.stopPropagation(); showSpecs(part, category, true); });
      card.append(choose, info);
      if (state.selected[category.id] === part.id) {
        const tick = document.createElement('span'); tick.className = 'selected-tick'; tick.textContent = '✓'; tick.setAttribute('aria-hidden', 'true'); card.append(tick);
      }
      card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') showSpecs(part, category); });
      card.addEventListener('pointerleave', () => { if (!card.contains(document.activeElement)) hideSpecs(); });
      card.addEventListener('focusin', () => showSpecs(part, category));
      card.addEventListener('focusout', event => { if (!card.contains(event.relatedTarget) && !card.matches(':hover')) hideSpecs(); });
      $('examples').append(card);
    });
    setExamplesExpanded(state.expanded);
  }
  function setCategory(delta) {
    if (document.querySelector('dialog[open]')) return;
    hideSpecs(true);
    state.category = (state.category + delta + categories.length) % categories.length;
    renderExamples();
    status(`${categories[state.category].name} · ${state.category + 1} van ${categories.length}`);
  }
  function setExamplesExpanded(expanded) {
    state.expanded = expanded;
    if (!expanded && $('examples').contains(document.activeElement)) {
      $('toggle-examples').focus({ preventScroll: true });
    }
    $('examples-window').classList.toggle('is-collapsed', !expanded);
    $('examples').inert = !expanded;
    $('examples').setAttribute('aria-hidden', String(!expanded));
    $('toggle-examples').setAttribute('aria-expanded', String(expanded));
    $('toggle-examples').setAttribute('aria-label', expanded ? 'Voorbeelden sluiten' : 'Voorbeelden weergeven');
    $('examples-label').textContent = expanded ? 'Voorbeelden' : 'Openen';
  }
  function toggleExamples() {
    hideSpecs(true);
    setExamplesExpanded(!state.expanded);
  }
  function closeExamplesAfterChoice() {
    hideSpecs(true);
    setExamplesExpanded(false);
  }
  function updateSelectedCards() {
    const category = categories[state.category];
    document.querySelectorAll('.example').forEach(card => {
      const choose = card.querySelector('.part-select');
      const selected = state.selected[category.id] === choose.dataset.partId;
      card.classList.toggle('is-selected', selected);
      choose.setAttribute('aria-pressed', String(selected));
      const existingTick = card.querySelector('.selected-tick');
      if (selected && !existingTick) {
        const tick = document.createElement('span'); tick.className = 'selected-tick'; tick.textContent = '✓'; tick.setAttribute('aria-hidden', 'true'); card.append(tick);
      } else if (!selected && existingTick) existingTick.remove();
    });
  }
  function selectPart(part, category, source) {
    if (state.selected[category.id] === part.id) {
      status('Dit onderdeel zit al in je koker.');
      closeExamplesAfterChoice();
      return;
    }
    const replaced = Boolean(state.selected[category.id]);
    state.selected[category.id] = part.id;
    save();
    const entries = selectedEntries();
    state.page = Math.floor(entries.findIndex(entry => entry.part.id === part.id) / itemsPerPage);
    renderTube(part.id); updateSelectedCards();
    status(`${category.name} ${replaced ? 'vervangen' : 'toegevoegd'}: ${part.name}.`);
    if (state.inspected === part.id) $('spec-hint').textContent = 'Dit onderdeel zit in je koker.';
    $('welcome-note').classList.add('quiet');
    if (source) animateToTube(part, source);
    closeExamplesAfterChoice();
  }
  function removePart(category, announce = true) {
    const old = state.selected[category.id];
    if (!old) return;
    delete state.selected[category.id]; save(); renderTube(); updateSelectedCards();
    if (state.inspected === old) $('spec-hint').textContent = 'Klik op het voorbeeld om het te bewaren.';
    $('welcome-note').classList.toggle('quiet', selectedEntries().length > 0 || !$('specs').hidden);
    if (announce) status(`${category.name} uit de koker gehaald.`);
    if ($('list-dialog').open) renderList();
  }
  function renderTube(arrivingId) {
    renderWorkbench();
    const entries = selectedEntries();
    const pageCount = Math.max(1, Math.ceil(entries.length / itemsPerPage));
    state.page = Math.max(0, Math.min(state.page, pageCount - 1));
    $('selection-count').textContent = `${entries.length} / ${categories.length}`;
    $('list-count').textContent = String(entries.length);
    $('tube-page').textContent = `${state.page + 1} / ${pageCount}`;
    $('tube-previous').disabled = state.page === 0;
    $('tube-next').disabled = state.page === pageCount - 1;
    $('tube-items').replaceChildren();
    const visible = entries.slice(state.page * itemsPerPage, state.page * itemsPerPage + itemsPerPage);
    for (let i = 0; i < itemsPerPage; i++) {
      const slot = document.createElement('div'); slot.className = 'tube-slot';
      const entry = visible[i];
      if (entry) {
        slot.dataset.storedPart = entry.part.id;
        if (arrivingId === entry.part.id) slot.classList.add('arrived');
        const inspect = document.createElement('button'); inspect.type = 'button'; inspect.className = 'tube-item';
        inspect.setAttribute('aria-label', `${entry.category.name}: ${entry.part.name}. Bekijk specificaties.`);
        inspect.append(partArt(entry.part));
        const name = document.createElement('span'); name.className = 'tube-item-name'; name.textContent = entry.part.name; inspect.append(name);
        inspect.addEventListener('click', () => showSpecs(entry.part, entry.category, true));
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'tube-remove'; remove.textContent = '×';
        remove.setAttribute('aria-label', `${entry.part.name} uit koker verwijderen`);
        remove.addEventListener('click', () => { removePart(entry.category); $('open-list').focus(); });
        slot.append(inspect, remove);
      }
      $('tube-items').append(slot);
    }
    if (!entries.length) {
      const empty = document.createElement('div'); empty.className = 'empty-tube-message';
      const mark = document.createElement('span'); mark.className = 'empty-mark'; mark.textContent = '+';
      const text = document.createElement('span'); text.append('Je koker is nog leeg.', document.createElement('br'), 'Klik links op een', document.createElement('br'), 'onderdeel.');
      empty.append(mark, text); $('tube-items').append(empty);
    }
    $('welcome-note').classList.toggle('quiet', entries.length > 0 || !$('specs').hidden);
  }
  function renderWorkbench() {
    const caseId = state.selected.behuizing;
    const scene = $('case-scene');
    if (scene.dataset.caseId !== (caseId || '')) {
      scene.replaceChildren();
      scene.dataset.caseId = caseId || '';
      if (caseId) scene.append(partArt(partIndex.get(caseId).part));
    }
    app.classList.toggle('has-case', Boolean(caseId));
    $('workbench').setAttribute('aria-label', caseId
      ? `Werkbank met gekozen behuizing: ${partIndex.get(caseId).part.name}`
      : 'Lege werkbank; nog geen behuizing gekozen');
  }
  function animateToTube(part, source) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const destination = Array.from(document.querySelectorAll('[data-stored-part]')).find(el => el.dataset.storedPart === part.id);
    if (!destination) return;
    const from = source.querySelector('.part-art').getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    const stage = app.getBoundingClientRect();
    const scale = stage.width / 1000;
    const ghost = partArt(part); ghost.classList.add('flying-part');
    const x = (from.left - stage.left) / scale; const y = (from.top - stage.top) / scale;
    ghost.style.left = `${x}px`; ghost.style.top = `${y}px`;
    app.append(ghost);
    if (!ghost.animate) { ghost.remove(); return; }
    const endX = (to.left + to.width / 2 - stage.left) / scale - 39 - x;
    const endY = (to.top + to.height / 2 - stage.top) / scale - 39 - y;
    const animation = ghost.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${endX}px,${endY}px) scale(.65)`, opacity: .35 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.25,1)' });
    animation.onfinish = () => ghost.remove(); animation.oncancel = () => ghost.remove();
  }
  function openDialog(dialog) {
    hideSpecs(true);
    if (!dialog.open) dialog.showModal();
  }
  function openBoardView() {
    const category = categories[state.category];
    const isCase = category.id === 'behuizing';
    const isBoard = category.id === 'moederbord';
    const isProduct = !isCase && !isBoard;
    $('board-dialog').classList.toggle('case-comparison-modal', isCase);
    $('board-dialog').classList.toggle('product-comparison-modal', isProduct);
    $('board-view-title').textContent = isCase ? 'Drie verschillende behuizingen' : isBoard ? 'Moederborden op dezelfde schaal' : `${category.name} vergelijken`;
    $('board-dialog').querySelector('.small-button').setAttribute('aria-label', 'Vergelijking sluiten');
    $('board-dialog').querySelector('.board-scale-note').textContent = isCase
      ? 'Buitenmaten: breedte × hoogte × diepte. De hoogteverhouding volgt de werkelijke afmetingen; de foto’s zijn in perspectief.'
      : isBoard ? 'Breedte × hoogte van de printplaat. Alle drie zijn even sterk verkleind.'
      : 'Echte productfoto’s. Bekijk de afmetingen en aansluitingen bij de specificaties; de foto’s kunnen een ander perspectief hebben.';
    $('board-comparison').replaceChildren();
    for (const part of category.parts) {
      const figure = document.createElement('figure'); figure.className = 'board-figure';
      const stage = document.createElement('div'); stage.className = 'board-image-stage';
      stage.append(partArt(part));
      const caption = document.createElement('figcaption');
      const name = document.createElement('h3'); name.textContent = part.name;
      const type = document.createElement('p'); type.className = 'board-type'; type.textContent = part.subtitle;
      const size = document.createElement('p'); size.className = 'board-mm';
      size.textContent = isCase ? `${part.widthMm} × ${part.heightMm} × ${String(part.depthMm).replace('.', ',')} mm` : isBoard ? `${part.widthMm} × ${part.heightMm} mm` : (part.displayDimensions || part.sku || '');
      caption.append(name,type,size);figure.append(stage,caption);$('board-comparison').append(figure);
    }
    openDialog($('board-dialog'));
  }
  function renderList() {
    $('build-list').replaceChildren();
    for (const category of categories) {
      const part = state.selected[category.id] ? partIndex.get(state.selected[category.id]).part : null;
      const row = document.createElement('div'); row.className = 'build-row' + (part ? '' : ' empty');
      if (part) row.append(partArt(part));
      const copy = document.createElement('div'); copy.className = 'build-row-copy';
      const title = document.createElement('strong'); title.textContent = part ? part.name : category.name;
      const subtitle = document.createElement('small'); subtitle.textContent = part ? category.name : 'Nog niet gekozen';
      copy.append(title, subtitle); row.append(copy);
      if (part) {
        const remove = document.createElement('button'); remove.className = 'tube-remove'; remove.textContent = '×'; remove.setAttribute('aria-label', `${part.name} verwijderen`);
        remove.addEventListener('click', () => { removePart(category); $('download-list').focus(); }); row.append(remove);
      }
      $('build-list').append(row);
    }
    $('download-list').disabled = selectedEntries().length === 0;
    $('clear-selection').disabled = selectedEntries().length === 0;
  }
  function downloadList() {
    const lines = ['PC ASSEMBLAGE — TER AA ICT', 'Mijn onderdelenkeuze', '', 'Naam leerling: ________________________', 'Klas: _________________________________', 'Datum: ' + new Date().toLocaleDateString('nl-NL'), '', ''];
    for (const { category, part } of selectedEntries()) {
      lines.push(category.name.toUpperCase(), part.name);
      if (part.sku) lines.push('Model: ' + part.sku);
      for (const [label, value] of part.specs) lines.push(`  ${label}: ${value}`);
      if (part.source) lines.push('  Fabrikant: ' + part.source);
      lines.push('');
    }
    lines.push('Mijn onderbouwing: waarom passen deze onderdelen bij elkaar?', '', '________________________________________________________', '________________________________________________________', '________________________________________________________', '', 'Controleer zelf de compatibiliteit. Bewaren in de koker is geen compatibiliteitscontrole.');
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'PC-assemblage-mijn-bouwlijst.txt'; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('Je bouwlijst is gedownload.');
  }

  $('previous-category').addEventListener('click', () => setCategory(-1));
  $('next-category').addEventListener('click', () => setCategory(1));
  $('toggle-examples').addEventListener('click', toggleExamples);
  $('close-specs').addEventListener('click', () => { hideSpecs(true); $('toggle-examples').focus(); });
  $('tube-previous').addEventListener('click', () => { state.page--; hideSpecs(true); renderTube(); });
  $('tube-next').addEventListener('click', () => { state.page++; hideSpecs(true); renderTube(); });
  $('open-help').addEventListener('click', () => openDialog($('help-dialog')));
  $('start-workbench').addEventListener('click', () => $('intro-dialog').close());
  $('intro-dialog').addEventListener('close', () => $('toggle-examples').focus({ preventScroll: true }));
  $('open-intro').addEventListener('click', () => {
    $('help-dialog').close();
    openDialog($('intro-dialog'));
  });
  $('open-list').addEventListener('click', () => { renderList(); openDialog($('list-dialog')); });
  $('open-board-view').addEventListener('click', openBoardView);
  $('clear-selection').addEventListener('click', () => openDialog($('clear-dialog')));
  $('confirm-clear').addEventListener('click', () => {
    state.selected = {}; state.page = 0; save(); renderTube(); updateSelectedCards(); renderList(); $('clear-dialog').close(); status('De koker is leeg.');
  });
  $('download-list').addEventListener('click', downloadList);
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }));
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); setCategory(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); setCategory(1); }
    if (event.key === 'ArrowDown') { event.preventDefault(); toggleExamples(); }
    if (event.key === 'Escape') hideSpecs(true);
  });
  $('category-name').addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  $('category-name').addEventListener('touchend', event => { const delta = event.changedTouches[0].clientX - touchStartX; if (Math.abs(delta) > 30) setCategory(delta < 0 ? 1 : -1); }, { passive: true });
  window.addEventListener('resize', resize);
  restore(); resize(); renderExamples(); renderTube();
  openDialog($('intro-dialog'));
})();
