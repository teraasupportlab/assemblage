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

  const categories = [
    { id: 'moederbord', name: 'Moederbord', parts: [
      { id: 'mb-am5', name: 'ASUS PRIME B650-PLUS', subtitle: 'AM5 · ATX · DDR5', image: 'assets/moederborden/asus-prime-b650-plus.webp', widthMm: 244, heightMm: 305, photo: {width:800,height:800,pcb:[125,49,568,710]}, specs: [['Socket', 'AM5'], ['Geheugen', 'DDR5 · 4 DIMM-slots'], ['Formaat', 'ATX · 305 × 244 mm'], ['Opslag', '2 × M.2 NVMe + 4 × SATA'], ['Voeding', '24-pins ATX + 8-pins CPU']], source:'https://www.asus.com/nl/motherboards-components/motherboards/prime/prime-b650-plus/techspec/' },
      { id: 'mb-intel', name: 'ASUS PRIME B660M-K D4', subtitle: 'LGA 1700 · mATX · DDR4', image: 'assets/moederborden/asus-prime-b660m-k-d4.webp', widthMm: 211, heightMm: 244, photo: {width:800,height:800,pcb:[105,45,617.459,714]}, specs: [['Socket', 'LGA 1700'], ['Geheugen', 'DDR4 · 2 DIMM-slots'], ['Formaat', 'micro-ATX · 244 × 211 mm'], ['Opslag', '2 × M.2 NVMe + 4 × SATA'], ['Voeding', '24-pins ATX + 8-pins CPU']], source:'https://www.asus.com/nl/motherboards-components/motherboards/prime/prime-b660m-k-d4/techspec/' },
      { id: 'mb-am4', name: 'MSI B550M PRO-VDH WIFI', subtitle: 'AM4 · mATX · DDR4', image: 'assets/moederborden/msi-b550m-pro-vdh-wifi.webp', widthMm: 244, heightMm: 244, photo: {width:1024,height:800,pcb:[212,96,628,628]}, specs: [['Socket', 'AM4'], ['Geheugen', 'DDR4 · 4 DIMM-slots'], ['Formaat', 'micro-ATX · 244 × 244 mm'], ['Opslag', '2 × M.2 NVMe + 4 × SATA'], ['Voeding', '24-pins ATX + 8-pins CPU']], source:'https://www.msi.com/Motherboard/B550M-PRO-VDH-WIFI/Specification' }
    ] },
    { id: 'processor', name: 'Processor', parts: [
      { id: 'cpu-7600', name: 'AMD Ryzen 5 7600', subtitle: 'AM5 · 6 cores', sprite: 3, specs: [['Socket', 'AM5'], ['Cores / threads', '6 / 12'], ['Geheugentype', 'DDR5'], ['Standaard-TDP', '65 W'], ['Ingebouwde GPU', 'AMD Radeon Graphics']], source: 'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600.html' },
      { id: 'cpu-12400', name: 'Intel Core i5-12400', subtitle: 'LGA 1700 · 6 cores', sprite: 4, specs: [['Socket', 'FCLGA 1700'], ['Cores / threads', '6 / 12'], ['Geheugentype', 'DDR4 óf DDR5; hangt af van bord'], ['Basis / max. turbo', '65 W / 117 W'], ['Ingebouwde GPU', 'Intel UHD Graphics 730']], source: 'https://www.intel.com/content/www/us/en/products/sku/134586/intel-core-i512400-processor-18m-cache-up-to-4-40-ghz/specifications.html' },
      { id: 'cpu-5600', name: 'AMD Ryzen 5 5600', subtitle: 'AM4 · 6 cores', sprite: 5, specs: [['Socket', 'AM4'], ['Cores / threads', '6 / 12'], ['Geheugentype', 'DDR4'], ['Standaard-TDP', '65 W'], ['Ingebouwde GPU', 'Geen; aparte videokaart nodig']], source: 'https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-5000-series/amd-ryzen-5-5600.html' }
    ] },
    { id: 'geheugen', name: 'Werkgeheugen', parts: [
      { id: 'ram-ddr5', name: 'DDR5 · 16 GB', subtitle: '2 × 8 GB · DIMM', sprite: 6, specs: [['Generatie', 'DDR5'], ['Formaat', 'DIMM · desktop'], ['Capaciteit', '16 GB · 2 × 8 GB'], ['Snelheid', '5200 MT/s'], ['Contacten', '288 pins · DDR5-uitsparing']] },
      { id: 'ram-ddr4', name: 'DDR4 · 16 GB', subtitle: '2 × 8 GB · DIMM', sprite: 6, specs: [['Generatie', 'DDR4'], ['Formaat', 'DIMM · desktop'], ['Capaciteit', '16 GB · 2 × 8 GB'], ['Snelheid', '3200 MT/s'], ['Contacten', '288 pins · DDR4-uitsparing']] },
      { id: 'ram-sodimm', name: 'DDR4 · 16 GB', subtitle: '1 × 16 GB · SO-DIMM', sprite: 7, specs: [['Generatie', 'DDR4'], ['Formaat', 'SO-DIMM · laptop / mini-pc'], ['Capaciteit', '16 GB · 1 × 16 GB'], ['Snelheid', '3200 MT/s'], ['Contacten', '260 pins']] }
    ] },
    { id: 'koeling', name: 'Koeling', parts: [
      { id: 'cool-universal', name: 'Towerkoeler 120', subtitle: 'AM4 · AM5 · LGA 1700', sprite: 8, specs: [['Montagebeugels', 'AM4 / AM5 / LGA 1700'], ['Hoogte', '155 mm'], ['Ventilator', '120 mm · 4-pins PWM'], ['Aansluiting', 'CPU_FAN op moederbord'], ['Koelpasta', 'Los aanbrengen']] },
      { id: 'cool-am4', name: 'Compacte AM4-koeler', subtitle: 'Alleen AM4 · 54 mm', sprite: 8, specs: [['Montagebeugel', 'AM4'], ['Hoogte', '54 mm'], ['Ventilator', '92 mm · 4-pins PWM'], ['Aansluiting', 'CPU_FAN op moederbord'], ['Koelpasta', 'Vooraf aangebracht']] },
      { id: 'cool-legacy', name: 'Low-profile Intel', subtitle: 'LGA 115x / 1200', sprite: 8, specs: [['Montagebeugels', 'LGA 115x / LGA 1200'], ['Hoogte', '47 mm'], ['Ventilator', '92 mm · 4-pins PWM'], ['Aansluiting', 'CPU_FAN op moederbord'], ['Koelpasta', 'Los aanbrengen']] }
    ] },
    { id: 'opslag', name: 'Opslag', parts: [
      { id: 'ssd-nvme', name: 'NVMe SSD · 1 TB', subtitle: 'M.2 2280 · PCIe 4.0', sprite: 10, specs: [['Capaciteit', '1 TB'], ['Formaat', 'M.2 2280'], ['Interface', 'NVMe · PCIe 4.0 ×4'], ['Aansluiting', 'M.2 Key M op moederbord'], ['Voeding', 'Via M.2-slot']] },
      { id: 'ssd-sata', name: 'SATA SSD · 500 GB', subtitle: '2,5 inch · SATA', sprite: 13, specs: [['Capaciteit', '500 GB'], ['Formaat', '2,5 inch'], ['Interface', 'SATA 6 Gbit/s'], ['Datakabel', 'SATA naar moederbord'], ['Voeding', 'SATA-voedingsstekker']] },
      { id: 'hdd-sata', name: 'Harde schijf · 2 TB', subtitle: '3,5 inch · SATA', sprite: 12, specs: [['Capaciteit', '2 TB'], ['Formaat', '3,5 inch'], ['Interface', 'SATA 6 Gbit/s'], ['Datakabel', 'SATA naar moederbord'], ['Voeding', 'SATA-voedingsstekker']] }
    ] },
    { id: 'voeding', name: 'Voeding', parts: [
      { id: 'psu-550', name: 'ATX · 550 W', subtitle: '24-pins + CPU 4+4', sprite: 9, specs: [['Formaat', 'ATX'], ['Vermogen', '550 W'], ['Moederbord', '24-pins ATX'], ['Processor', '4+4-pins EPS'], ['Overige stekkers', '1 × PCIe 6+2; 4 × SATA']] },
      { id: 'psu-750', name: 'ATX · 750 W', subtitle: 'Modulair · PCIe 2 × 8', sprite: 9, specs: [['Formaat', 'ATX'], ['Vermogen', '750 W'], ['Moederbord', '24-pins ATX'], ['Processor', '4+4-pins EPS'], ['Overige stekkers', '2 × PCIe 6+2; 6 × SATA']] },
      { id: 'psu-sfx', name: 'SFX · 450 W', subtitle: 'Compact · 125 × 100 mm', sprite: 9, specs: [['Formaat', 'SFX · compact'], ['Vermogen', '450 W'], ['Moederbord', '24-pins ATX'], ['Processor', '4+4-pins EPS'], ['Montage', 'ATX-kast: adapter nodig']] }
    ] },
    { id: 'videokaart', name: 'Videokaart', parts: [
      { id: 'gpu-8', name: 'Videokaart · 8 GB', subtitle: '240 mm · 1 × 8-pins', sprite: 11, specs: [['Aansluiting', 'PCIe ×16'], ['Videogeheugen', '8 GB'], ['Lengte', '240 mm · 2 slots'], ['Extra voeding', '1 × 8-pins PCIe'], ['Vermogen kaart', '160 W']] },
      { id: 'gpu-16', name: 'Videokaart · 16 GB', subtitle: '310 mm · 2 × 8-pins', sprite: 11, specs: [['Aansluiting', 'PCIe ×16'], ['Videogeheugen', '16 GB'], ['Lengte', '310 mm · 2,5 slots'], ['Extra voeding', '2 × 8-pins PCIe'], ['Vermogen kaart', '250 W']] },
      { id: 'gpu-4', name: 'Videokaart · 4 GB', subtitle: '170 mm · zonder kabel', sprite: 11, specs: [['Aansluiting', 'PCIe ×16'], ['Videogeheugen', '4 GB'], ['Lengte', '170 mm · 2 slots'], ['Extra voeding', 'Niet nodig'], ['Vermogen kaart', '75 W · via PCIe-slot']] }
    ] },
    { id: 'koelpasta', name: 'Koelpasta', parts: [
      { id: 'paste-2', name: 'Koelpasta · 2 gram', subtitle: 'Spuit · niet geleidend', sprite: 14, specs: [['Verpakking', 'Doseerspuit · 2 gram'], ['Elektrisch', 'Niet geleidend'], ['Gebruik', 'Tussen CPU en koeler'], ['Vooraf aangebracht?', 'Dan geen extra laag toevoegen'], ['Voorbereiding', 'Oude pasta eerst verwijderen']] },
      { id: 'paste-4', name: 'Koelpasta · 4 gram', subtitle: 'Spuit · niet geleidend', sprite: 14, specs: [['Verpakking', 'Doseerspuit · 4 gram'], ['Elektrisch', 'Niet geleidend'], ['Gebruik', 'Tussen CPU en koeler'], ['Vooraf aangebracht?', 'Dan geen extra laag toevoegen'], ['Voorbereiding', 'Oude pasta eerst verwijderen']] },
      { id: 'paste-8', name: 'Koelpasta · 8 gram', subtitle: 'Spuit · niet geleidend', sprite: 14, specs: [['Verpakking', 'Doseerspuit · 8 gram'], ['Elektrisch', 'Niet geleidend'], ['Gebruik', 'Tussen CPU en koeler'], ['Vooraf aangebracht?', 'Dan geen extra laag toevoegen'], ['Voorbereiding', 'Oude pasta eerst verwijderen']] }
    ] },
    { id: 'behuizing', name: 'Behuizing', parts: [
      { id: 'case-atx', name: 'Fractal Pop Air', subtitle: 'ATX tower · zwart', image: 'assets/behuizingen/fractal-pop-air.jpg', kind: 'case', widthMm: 215, heightMm: 454, depthMm: 473.5, photo: {width:2560,height:2560,bounds:[437,240,1686,2083],clip:'polygon(17.2% 23.4%,53.1% 9.4%,81.9% 14.6%,81.9% 72.1%,82.9% 72.1%,82.9% 76.2%,81.9% 76.2%,81.9% 88.4%,80.2% 89.2%,78.8% 86.9%,57.2% 88.6%,55.5% 90.6%,48.3% 89.9%,48.2% 88.1%,24.1% 85.4%,22.5% 83.4%,22% 85.2%,17.6% 85%,17.2% 83%)'}, specs: [['Moederbord', 'ATX / micro-ATX / Mini-ITX'], ['Voedingsformaat', 'ATX · maximaal 170 mm lang'], ['Buitenmaat B×H×D', '215 × 454 × 473,5 mm'], ['Max. koelerhoogte', '170 mm'], ['Max. videokaart', '405 mm · met frontventilator']], source: 'https://www.fractal-design.com/products/cases/pop-series/pop-air/pop-air-black-solid/' },
      { id: 'case-matx', name: 'ASUS Prime AP201', subtitle: 'micro-ATX · witte mesh', image: 'assets/behuizingen/asus-prime-ap201.png', kind: 'case', widthMm: 205, heightMm: 350, depthMm: 460, photo: {width:1000,height:1000,bounds:[108,52,778,917]}, specs: [['Moederbord', 'micro-ATX / Mini-ITX'], ['Voedingsformaat', 'ATX · 140–180 mm lang'], ['Buitenmaat B×H×D', '205 × 350 × 460 mm'], ['Max. koelerhoogte', '170 mm'], ['Max. videokaart', '338 mm']], source: 'https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap201-microatx-case/techspec/' },
      { id: 'case-itx', name: 'Fractal Terra Jade', subtitle: 'Mini-ITX · SFX / SFX-L', image: 'assets/behuizingen/fractal-terra-jade.jpg', kind: 'case', widthMm: 153, heightMm: 218, depthMm: 343, photo: {width:2560,height:2560,bounds:[295,445,1973,1667],clip:'polygon(11.6% 30%,12.1% 29.7%,55.4% 17.4%,87.5% 21.8%,88.2% 22%,88.5% 22.8%,88.5% 66.3%,88.2% 66.6%,88.5% 67.1%,88.5% 80.2%,88.2% 80.8%,55.7% 82.4%,48.4% 81.8%,47.5% 81%,45% 76.8%,18.9% 73.7%,16.4% 77.5%,16% 78%,12.4% 77.6%,11.6% 77%)'}, specs: [['Moederbord', 'Alleen Mini-ITX'], ['Voedingsformaat', 'SFX / SFX-L · max. 130 mm'], ['Buitenmaat B×H×D', '153 × 218 × 343 mm'], ['Max. koelerhoogte', '48–77 mm (zie GPU)'], ['Max. videokaart', '322 mm; koeler bepaalt dikte']], source: 'https://www.fractal-design.com/products/cases/terra-series/terra/terra-jade/' }
    ] }
  ];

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
    $('spec-category').textContent = category.name;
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
    const hasPhotoComparison = category.id === 'moederbord' || category.id === 'behuizing';
    $('open-board-view').hidden = !hasPhotoComparison;
    $('open-board-view').textContent = category.id === 'behuizing' ? 'Vergelijk' : 'Op schaal';
    $('open-board-view').setAttribute('aria-label', category.id === 'behuizing' ? 'Behuizingen groter vergelijken' : 'Moederborden groter op dezelfde schaal bekijken');
    $('examples-label').hidden = hasPhotoComparison;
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
    $('board-dialog').classList.toggle('case-comparison-modal', isCase);
    $('board-view-title').textContent = isCase ? 'Drie verschillende behuizingen' : 'Moederborden op dezelfde schaal';
    $('board-dialog').querySelector('.small-button').setAttribute('aria-label', 'Vergelijking sluiten');
    $('board-dialog').querySelector('.board-scale-note').textContent = isCase
      ? 'Buitenmaten: breedte × hoogte × diepte. De hoogteverhouding volgt de werkelijke afmetingen; de foto’s zijn in perspectief.'
      : 'Breedte × hoogte van de printplaat. Alle drie zijn even sterk verkleind.';
    $('board-comparison').replaceChildren();
    for (const part of category.parts) {
      const figure = document.createElement('figure'); figure.className = 'board-figure';
      const stage = document.createElement('div'); stage.className = 'board-image-stage';
      stage.append(partArt(part));
      const caption = document.createElement('figcaption');
      const name = document.createElement('h3'); name.textContent = part.name;
      const type = document.createElement('p'); type.className = 'board-type'; type.textContent = part.subtitle;
      const size = document.createElement('p'); size.className = 'board-mm';
      size.textContent = isCase ? `${part.widthMm} × ${part.heightMm} × ${String(part.depthMm).replace('.', ',')} mm` : `${part.widthMm} × ${part.heightMm} mm`;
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
