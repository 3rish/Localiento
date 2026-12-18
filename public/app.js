import { validateMap, createDirectory, searchDirectory, floorLabel, roomLabel, placeLabel, placeDetail } from './map-data.js';
import { createMap } from './map.js';

const $ = (id) => document.getElementById(id);
const panel = $('destination-panel');
const query = $('query');
let data, entries = [], category = 'all', selection = null;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, action, className) {
  const element = node('button', text, className);
  element.type = 'button';
  element.addEventListener('click', action);
  return element;
}

const map = createMap($('map'), {
  onSelect: (owner) => selectPlace(owner),
  onViewChange: (name, zoom) => {
    $('view-name').textContent = name + ' view';
    $('rotate').setAttribute('aria-label', 'Rotate map, currently ' + name + ' view');
    if (zoom !== undefined) $('zoom-level').textContent = zoom + '%';
  }
});

function setPanelOpen(open) {
  panel.classList.toggle('is-open', open);
  $('panel-toggle').setAttribute('aria-expanded', String(open));
  $('panel-toggle').replaceChildren(document.createTextNode(open ? 'Hide places ' : 'Show places '),
    node('span', open ? '↓' : '↑'));
  $('panel-toggle').lastElementChild.setAttribute('aria-hidden', 'true');
}

function renderResults() {
  if (!data) return;
  const matches = searchDirectory(entries, query.value, category);
  $('clear-query').hidden = !query.value;
  $('list-title').textContent = query.value.trim() ? 'Search results'
    : category === 'buildings' ? 'Campus buildings' : category === 'bathrooms' ? 'Campus bathrooms' : 'Around campus';
  $('result-count').textContent = matches.length + (matches.length === 1 ? ' place' : ' places');
  const rows = matches.map((entry) => {
    const row = button(undefined, () => selectPlace(entry.owner, entry.room?.level, entry.room), 'destination-row');
    const copy = node('span', undefined, 'destination-copy');
    copy.append(node('strong', entry.name), node('span', entry.detail, 'destination-detail'));
    const arrow = node('span', '→', 'row-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    row.append(copy, arrow);
    return row;
  });
  if (!rows.length) {
    const empty = node('div', undefined, 'empty-state');
    empty.append(node('h3', 'No matching places'),
      node('p', category === 'all' ? 'Try a building name, room number, or another spelling.' : 'Try another filter or search term.'));
    rows.push(empty);
  }
  $('results').replaceChildren(...rows);
}

function showDirectory() {
  selection = null;
  $('place').hidden = true;
  $('directory').hidden = false;
  $('selection-key').hidden = true;
  map.setSelection(-1);
  renderResults();
}

function selectPlace(owner, level, room) {
  if (!data?.objects[owner]) return;
  const item = data.objects[owner];
  const building = data.buildings.find((entry) => entry.owner === owner);
  level = level ?? room?.level ?? null;
  selection = { owner, level, room: room ?? null };
  $('directory').hidden = true;
  $('place').hidden = false;
  setPanelOpen(true);
  $('place-type').textContent = room ? placeLabel(item) : item.kind === 'building' ? 'Campus building' : 'Campus place';
  $('place-name').textContent = room ? roomLabel(room) : placeLabel(item);
  $('place-detail').textContent = level === null ? placeDetail(data, owner)
    : floorLabel(level) + (room ? ' · ' + room.detail : ' · ' + building.floors.length + (building.floors.length === 1 ? ' floor' : ' floors'));
  $('floor-list').replaceChildren(...(building?.floors || []).map((value) => {
    const chip = button(floorLabel(value), () => selectPlace(owner, value), 'floor-button');
    chip.setAttribute('aria-pressed', String(level === value));
    return chip;
  }));
  const roomEntries = building?.rooms.filter((entry) => entry.level === level) || [];
  const roomNodes = [];
  if (building && level !== null) {
    roomNodes.push(node('div', floorLabel(level) + ' directory', 'room-heading'));
    for (const entry of roomEntries) {
      const row = button(undefined, () => selectPlace(owner, entry.level, entry), 'room-row');
      const copy = node('span', undefined, 'destination-copy');
      copy.append(node('strong', roomLabel(entry)), node('span', entry.detail, 'destination-detail'));
      const selected = entry.id === room?.id;
      row.setAttribute('aria-pressed', String(selected));
      row.append(copy, node('span', selected ? 'Selected' : '→', 'room-indicator'));
      roomNodes.push(row);
    }
    if (!roomEntries.length) roomNodes.push(node('p', 'No rooms are listed for this floor yet.', 'empty-note'));
  }
  $('rooms').replaceChildren(...roomNodes);
  $('location-note').textContent = room
    ? 'The highlighted floor contains this destination. Exact room positions are not mapped.'
    : building ? level === null ? 'The whole building is highlighted. Choose a floor to see its rooms.'
      : 'Choose a room or another floor to explore this building.' : 'This place is highlighted on the campus map.';
  if (building && !building.rooms.length) $('location-note').textContent = 'This building is highlighted on the campus map.';
  $('selection-key').hidden = false;
  $('selection-caption').textContent = level === null ? building ? 'Selected building' : 'Selected place' : floorLabel(level) + ' highlighted';
  map.setSelection(owner, level, room);
  $('panel-content').scrollTop = 0;
  $('place-name').focus({ preventScroll: true });
}

query.addEventListener('focus', () => setPanelOpen(true));
query.addEventListener('input', () => { showDirectory(); setPanelOpen(true); });
query.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    if (selection) showDirectory();
    $('results').querySelector('button')?.click();
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (selection) showDirectory();
    $('results').querySelector('button')?.focus();
  } else if (event.key === 'Escape') {
    query.value = '';
    showDirectory();
  }
});
$('clear-query').onclick = () => { query.value = ''; showDirectory(); query.focus(); };
$('back').onclick = () => { showDirectory(); query.focus(); };
$('panel-toggle').onclick = () => setPanelOpen(!panel.classList.contains('is-open'));
for (const filter of document.querySelectorAll('[data-category]')) {
  filter.onclick = () => {
    category = filter.dataset.category;
    for (const item of document.querySelectorAll('[data-category]')) item.setAttribute('aria-pressed', String(item === filter));
    renderResults();
  };
}
$('rotate').onclick = map.rotate;
$('reset').onclick = map.reset;
$('zoom-in').onclick = () => map.zoom(1.3);
$('zoom-out').onclick = () => map.zoom(1 / 1.3);
$('about-open').onclick = () => $('about').showModal();
$('about-close').onclick = () => $('about').close();

async function loadMap() {
  $('load-state').hidden = false;
  $('load-message').textContent = 'Loading the campus map...';
  $('retry').hidden = true;
  $('map').setAttribute('aria-busy', 'true');
  for (const control of document.querySelectorAll('.map-toolbar button')) control.disabled = true;
  try {
    const response = await fetch(new URL('./map.json', import.meta.url));
    if (!response.ok) throw new Error('Map request failed');
    data = validateMap(await response.json());
    entries = createDirectory(data);
    map.load(data);
    renderResults();
    $('load-state').hidden = true;
    for (const control of document.querySelectorAll('.map-toolbar button')) control.disabled = false;
  } catch (error) {
    data = undefined;
    $('load-message').textContent = 'The campus map could not load. Check your connection and try again.';
    $('retry').hidden = false;
    $('results').replaceChildren(node('p', 'The directory is unavailable until the map loads.', 'empty-note'));
    console.error('Localiento could not load the map:', error);
  } finally {
    $('map').setAttribute('aria-busy', 'false');
  }
}
$('retry').onclick = loadMap;
await loadMap();
