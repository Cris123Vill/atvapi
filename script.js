/* =========================================================
   Apenas um Show — Crachás do Parque
   Consome dados públicos da Regular Show API no GitHub.
   ========================================================= */

/* ---------- 1. Configuração ---------- */
const API_ORIGIN = 'https://raw.githubusercontent.com/oguzhan18/regularshow-api/main';
const API_BASE = `${API_ORIGIN}/src/data/characters.json`;
const IMAGES_BASE = `${API_ORIGIN}/public`;
let charactersCachePromise = null;

const PAGE_LIMIT = 50;      // personagens pedidos por página à API
const CARDS_PER_VIEW = 24;  // cards mostrados na tela por vez
const FAV_KEY = 'apenas-um-show:favoritos';

/* ---------- 2. Estado da aplicação ---------- */
const state = {
  all: [],              // todos os personagens (já normalizados)
  filtered: [],         // resultado depois de busca/filtro
  visible: CARDS_PER_VIEW,
  term: '',
  category: 'all',
  favoritesOnly: false,
  favorites: loadFavorites(),
};

/* ---------- 3. Elementos da página ---------- */
const $ = (id) => document.getElementById(id);
const els = {
  grid: $('character-grid'),
  searchInput: $('search-input'),
  searchBtn: $('search-btn'),
  categoryFilter: $('category-filter'),
  favToggle: $('favorites-toggle'),
  favCount: $('fav-count'),
  banner: $('status-banner'),
  resultCount: $('result-count'),
  loadMore: $('load-more-btn'),
  modal: $('character-modal'),
  modalBody: $('modal-body'),
  closeModal: $('close-modal'),
};

/* =========================================================
   4. CHAMADAS À API  (é AQUI que o código usa o fetch)
   ========================================================= */

// Busca TODOS os personagens: pede a página 1, descobre quantas páginas
// existem (info.pages) e pede as outras ao mesmo tempo com Promise.all.
async function fetchAllCharacters() {
  const first = await fetchCharactersPage(1);
  const totalPages = first.info?.pages ?? 1;

  const otherPages = [];
  for (let page = 2; page <= totalPages; page++) {
    otherPages.push(fetchCharactersPage(page));
  }
  const responses = await Promise.all(otherPages);

  const list = [first, ...responses].flatMap((r) => r.results ?? []);

  // remove repetidos (por segurança) usando o id
  const unique = new Map();
  list.forEach((item) => { if (!unique.has(item.id)) unique.set(item.id, item); });
  return [...unique.values()];
}

// Busca UMA página da lista de personagens.
// Os dados vêm de um arquivo JSON público e são paginados aqui no navegador.
async function fetchCharactersPage(page) {
  const all = await fetchCharactersData();
  const start = (page - 1) * PAGE_LIMIT;
  const results = all.slice(start, start + PAGE_LIMIT);
  return {
    info: {
      count: all.length,
      pages: Math.ceil(all.length / PAGE_LIMIT),
      current_page: page,
    },
    results,
  };
}

async function fetchCharactersData() {
  if (!charactersCachePromise) {
    charactersCachePromise = fetch(API_BASE).then((response) => {
      if (!response.ok) throw new Error(`Não foi possível acessar os dados (${response.status})`);
      return response.json();
    }).then((data) => {
      const characters = data.characters ?? [];

      characters.forEach((character) => {
        if (character.id === 87 || character.name === 'Frivola-Kranus') {
          character.image = 'https://static.wikia.nocookie.net/regularshow/images/3/3f/Frivola_Kranus.png/revision/latest/thumbnail/width/360/height/360?cb=20231225173239&path-prefix=es';
        }
        if (character.id === 118 || character.name === 'Jimbros') {
          character.image = 'https://static.wikia.nocookie.net/fictionalcompanies/images/d/d6/Jimbros_Burritos_founders%2C_Jimbo%2C_Jimmy_%26_Jim.png/revision/latest/scale-to-width-down/985?cb=20240610054936';
        }
      });

      const principais = [
        {
          id: 253,
          name: 'Mordecai',
          slug: 'mordecai',
          image: './images/characters/mordecai.png',
          categories: ['Personagens principais', 'Protagonistas', 'Aves', 'Machos'],
          info: { Home: 'Parque', Occupation: 'Encarregado no parque', Species: 'Tuim azul', Gender: 'Masculino', First_appearance: 'The Power' }
        },
        {
          id: 254,
          name: 'Rigby',
          slug: 'rigby',
          image: './images/characters/rigby.jpg',
          categories: ['Personagens principais', 'Protagonistas', 'Guaxinins', 'Machos'],
          info: { Home: 'Parque', Occupation: 'Encarregado no parque', Species: 'Guaxinim', Gender: 'Masculino', First_appearance: 'The Power' }
        }
      ];

      principais.forEach((personagem) => {
        if (!characters.some((character) => character.name.toLowerCase() === personagem.name.toLowerCase())) {
          characters.push(personagem);
        }
      });

      return characters;
    });
  }
  return charactersCachePromise;
}

// Busca UM personagem pelo id (usado ao abrir a ficha).
async function fetchCharacterById(id) {
  const all = await fetchCharactersData();
  const character = all.find((item) => String(item.id) === String(id));
  if (!character) throw new Error('Personagem não encontrado');
  return character;
}

/* =========================================================
   5. Funções de apoio
   ========================================================= */

function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAV_KEY)) ?? []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
  } catch {
    /* sem localStorage (modo privado): favoritos valem só até fechar a página */
  }
}

// Evita que texto vindo da API seja interpretado como HTML.
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

// A API devolve o caminho da imagem (ex.: "images/Benson.png").
// Se for relativo, completamos com o endereço do servidor.
function resolveImage(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const fileName = String(path).split('/').pop();
  return `./images/characters/${fileName}`;
}

const categoryTranslations = {
  'Adults': 'Adultos', 'Aliens': 'Alienígenas', 'Allies': 'Aliados', 'Animals': 'Animais',
  'Antagonists': 'Antagonistas', 'Arrested': 'Presos', 'Article stubs': 'Artigos curtos',
  'Articles to Improve': 'Artigos para melhorar', 'Artists': 'Artistas', 'Benson Images': 'Imagens do Benson',
  "Benson's Family": 'Família do Benson', 'Candidates for merging': 'Candidatos a fusão',
  'Celebrities': 'Celebridades', 'Character Cleanup Project': 'Projeto de organização',
  'Characters': 'Personagens', 'Christmas Characters': 'Personagens de Natal', 'Citations needed': 'Precisa de fontes',
  'Criminals': 'Criminosos', 'Deceased Characters': 'Personagens falecidos', 'Defeated Enemies': 'Inimigos derrotados',
  'Deity': 'Divindades', 'Demons': 'Demônios', 'Doctors': 'Médicos', 'Family Members': 'Família',
  'Fathers': 'Pais', 'Featured Articles': 'Artigos em destaque', 'Female Characters': 'Personagens femininas',
  'Food': 'Comida', 'Groups': 'Grupos', 'Gumball Machines': 'Máquinas de chiclete', 'Halloween': 'Halloween',
  'Halloween Characters': 'Personagens de Halloween', 'Heroes': 'Heróis', "Hi Five Ghost's Family": 'Família do Fantasma do Hi Five',
  'Humanoid': 'Humanóides', 'Humans': 'Humanos', 'Husbands': 'Maridos', 'Living': 'Vivos',
  'Love Interests': 'Interesses românticos', 'Main Characters': 'Personagens principais', 'Male Characters': 'Personagens masculinos',
  "Margaret's Family": 'Família da Margaret', 'Minor Characters': 'Personagens secundários',
  'Misc Cleanup Project': 'Projeto de organização', 'Monsters/Creatures': 'Monstros ou criaturas',
  "Mordecai's Family": 'Família do Mordecai', 'Mothers': 'Mães', 'Music': 'Música', 'Objects': 'Objetos',
  'One Episode Appearance': 'Apareceu em um episódio', 'Parents': 'Pais', 'Park Employees': 'Funcionários do parque',
  'Park Workers': 'Trabalhadores do parque', 'Pigs': 'Porcos', 'Possibly Deceased Characters': 'Possivelmente falecidos',
  'Presumably Deceased Characters': 'Provavelmente falecidos', 'Pure Evil': 'Puro mal',
  'Recurring Characters': 'Personagens recorrentes', 'Redeemed Antagonists': 'Antagonistas redimidos',
  'Reporters': 'Repórteres', 'Revived Characters': 'Personagens revividos', 'Robots': 'Robôs', 'Rocks': 'Pedras',
  'Season Eight Episode Images': 'Imagens da oitava temporada', 'Sisters': 'Irmãs', "Skips' Family": 'Família do Skips',
  'Sorrenstein Family': 'Família Sorrenstein', 'Spark Initiative': 'Iniciativa Spark', 'Species': 'Espécies',
  'Stuck in an Elevator Images': 'Presos no elevador', 'Trees': 'Árvores', 'Undead Characters': 'Personagens mortos-vivos',
  'Undefeated Enemies': 'Inimigos invencíveis', 'Unnamed characters': 'Personagens sem nome', 'Vehicles': 'Veículos',
  'Villains': 'Vilões', 'Wifes': 'Esposas', 'Workers': 'Trabalhadores'
};

function translateCategory(category) {
  return categoryTranslations[category] ?? category;
}

// "categories" pode vir como lista de textos ou de objetos; aceitamos os dois.
function categoryNames(categories) {
  if (!Array.isArray(categories)) return [];
  return categories
    .map((c) => (typeof c === 'string' ? c : c?.name ?? c?.title ?? ''))
    .filter(Boolean);
}

function normalize(raw) {
  return {
    id: raw.id,
    name: raw.name ?? 'Sem nome',
    image: resolveImage(raw.image),
    categories: categoryNames(raw.categories).map(translateCategory),
    info: raw.info && typeof raw.info === 'object' ? raw.info : {},
  };
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '';
  if (Array.isArray(value)) return value.map(formatValue).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([k, v]) => `${humanize(k)}: ${formatValue(v)}`)
      .join('; ');
  }

  const valueTranslations = {
    'Male': 'Masculino', 'Female': 'Feminino', 'Unknown': 'Desconhecido', 'Alive': 'Vivo',
    'Deceased': 'Falecido', 'Human': 'Humano', 'Humans': 'Humanos', 'Alien': 'Alienígena',
    'Blue jay': 'Tuim azul', 'Raccoon': 'Guaxinim', 'Park': 'Parque', 'White': 'Branco',
    'Black': 'Preto', 'Brown': 'Marrom', 'Blonde': 'Louro', 'Lolliland humanoid': 'Humanóide de Lolliland'
  };
  return valueTranslations[String(value)] ?? String(value);
}

function humanize(key) {
  const translations = {
    Home: 'Casa', Occupation: 'Ocupação', Species: 'Espécie', Gender: 'Gênero',
    Hair_color: 'Cor do cabelo', Hair_Color: 'Cor do cabelo', Relatives: 'Familiares',
    Voiced_by: 'Voz por', First_appearance: 'Primeira aparição', First_Appearance: 'Primeira aparição',
    Appears_in: 'Aparece em', Appearances: 'Aparições', Status: 'Estado', Cause_of_death: 'Causa da morte',
    'Romance(s)': 'Relacionamentos'
  };
  if (translations[key]) return translations[key];
  const textValue = String(key).replace(/[_-]+/g, ' ').trim();
  return textValue.charAt(0).toUpperCase() + textValue.slice(1);
}

function photoHTML(character) {
  const initial = escapeHTML(character.name.charAt(0).toUpperCase());
  if (!character.image) return `<div class="badge-photo"><span class="photo-fallback">${initial}</span></div>`;
  return `
    <div class="badge-photo">
      <img src="${escapeHTML(character.image)}" alt="${escapeHTML(character.name)}"
           loading="lazy" data-initial="${initial}">
    </div>`;
}

// Se uma imagem não carregar, mostra a inicial do nome no lugar.
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.dataset.initial) {
    const span = document.createElement('span');
    span.className = 'photo-fallback';
    span.textContent = img.dataset.initial;
    img.replaceWith(span);
  }
}, true);

/* =========================================================
   6. Mensagens de status
   ========================================================= */

function showBanner(message, { error = false, retry = false } = {}) {
  els.banner.className = `status-banner${error ? ' error' : ''}`;
  els.banner.textContent = message;
  if (retry) {
    const button = document.createElement('button');
    button.textContent = 'Tentar de novo';
    button.addEventListener('click', init);
    els.banner.appendChild(button);
  }
}

function hideBanner() {
  els.banner.className = 'status-banner hidden';
  els.banner.textContent = '';
}

/* =========================================================
   7. Filtros e desenho na tela
   ========================================================= */

function buildCategoryFilter() {
  const counts = new Map();
  state.all.forEach((c) => c.categories.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1)));

  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
    .slice(0, 15);

  els.categoryFilter.innerHTML = '<option value="all">Todas as categorias</option>' +
    top.map(([name, n]) => `<option value="${escapeHTML(name)}">${escapeHTML(name)} (${n})</option>`).join('');
}

function applyFilters() {
  const term = state.term.trim().toLowerCase();

  state.filtered = state.all.filter((c) => {
    if (state.favoritesOnly && !state.favorites.has(c.id)) return false;
    if (state.category !== 'all' && !c.categories.includes(state.category)) return false;
    if (term && !c.name.toLowerCase().includes(term) && String(c.id) !== term) return false;
    return true;
  });

  state.visible = CARDS_PER_VIEW;
  render();
}

function badgeHTML(c) {
  const isFav = state.favorites.has(c.id);
  const chips = c.categories.slice(0, 2).map((name) => `<span class="chip">${escapeHTML(name)}</span>`).join('');
  return `
    <article class="badge" data-id="${escapeHTML(c.id)}" tabindex="0" role="button"
             aria-label="Abrir ficha de ${escapeHTML(c.name)}">
      <button class="fav-btn" data-fav="${escapeHTML(c.id)}" aria-pressed="${isFav}"
              aria-label="${isFav ? 'Remover' : 'Adicionar'} ${escapeHTML(c.name)} ${isFav ? 'dos' : 'aos'} favoritos">⭐</button>
      ${photoHTML(c)}
      <h2 class="badge-name">${escapeHTML(c.name)}</h2>
      <div class="chips">${chips}</div>
    </article>`;
}

function render() {
  const shown = state.filtered.slice(0, state.visible);
  els.grid.innerHTML = shown.map(badgeHTML).join('');

  els.favCount.textContent = state.favorites.size;
  els.favToggle.setAttribute('aria-pressed', String(state.favoritesOnly));
  els.loadMore.classList.toggle('hidden', state.visible >= state.filtered.length);

  if (state.all.length === 0) return;

  if (state.filtered.length === 0) {
    els.resultCount.textContent = '';
    showBanner(state.favoritesOnly && state.favorites.size === 0
      ? 'Você ainda não favoritou ninguém. Clique na ⭐ de um crachá para guardar o personagem aqui.'
      : 'Nenhum personagem encontrado. Tente outro nome, ID ou categoria.');
  } else {
    hideBanner();
    els.resultCount.textContent = `Mostrando ${shown.length} de ${state.filtered.length} personagens`;
  }
}

/* =========================================================
   8. Favoritos
   ========================================================= */

function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  saveFavorites();

  // se estamos vendo só favoritos, o card some; senão apenas atualiza a tela
  if (state.favoritesOnly) applyFilters();
  else render();
}

/* =========================================================
   9. Modal (ficha do personagem)
   ========================================================= */

let lastFocused = null;

function modalHTML(c, { detailFailed = false } = {}) {
  const isFav = state.favorites.has(c.id);
  const chips = c.categories.map((name) => `<span class="chip soft">${escapeHTML(name)}</span>`).join('');

  const rows = Object.entries(c.info)
    .map(([key, value]) => [humanize(key), formatValue(value)])
    .filter(([, value]) => value);

  const infoBlock = rows.length
    ? `<h3 class="modal-section-title">Ficha</h3>
       <dl class="info-list">${rows.map(([k, v]) => `<dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd>`).join('')}</dl>`
    : '<p class="modal-note">A API não tem detalhes extras para este personagem.</p>';

  return `
    <div class="modal-head">
      ${photoHTML(c)}
      <div>
        <h2 id="modal-title">${escapeHTML(c.name)}</h2>
        <div class="chips" style="justify-content:flex-start"><span class="chip">ID ${escapeHTML(c.id)}</span></div>
        <button class="btn-outline" data-modal-fav="${escapeHTML(c.id)}" aria-pressed="${isFav}">
          ${isFav ? '⭐ Nos favoritos' : '☆ Favoritar'}
        </button>
      </div>
    </div>
    ${chips ? `<h3 class="modal-section-title">Categorias</h3><div class="chips" style="justify-content:flex-start">${chips}</div>` : ''}
    ${infoBlock}
    ${detailFailed ? '<p class="modal-note">Não deu para buscar os detalhes agora. Mostrando os dados da lista.</p>' : ''}`;
}

async function openModal(id) {
  const base = state.all.find((c) => String(c.id) === String(id));
  if (!base) return;

  lastFocused = document.activeElement;
  els.modalBody.innerHTML = modalHTML(base);
  els.modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  els.closeModal.focus();

  // Segunda chamada à API: busca a ficha completa do personagem.
  try {
    const detail = normalize(await fetchCharacterById(base.id));
    // só atualiza se o modal ainda está aberto neste mesmo personagem
    if (!els.modal.classList.contains('hidden') && els.modalBody.querySelector(`[data-modal-fav="${CSS.escape(String(base.id))}"]`)) {
      els.modalBody.innerHTML = modalHTML({ ...base, ...detail, image: detail.image || base.image });
    }
  } catch (error) {
    console.warn('Falha ao buscar detalhes do personagem:', error);
    els.modalBody.innerHTML = modalHTML(base, { detailFailed: true });
  }
}

function closeModal() {
  els.modal.classList.add('hidden');
  document.body.style.overflow = '';
  lastFocused?.focus?.();
}

/* =========================================================
   10. Eventos
   ========================================================= */

let searchTimer;
els.searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.term = els.searchInput.value;
    applyFilters();
  }, 200);
});

function searchNow() {
  clearTimeout(searchTimer);
  state.term = els.searchInput.value;
  applyFilters();
}
els.searchBtn.addEventListener('click', searchNow);
els.searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchNow(); });

els.categoryFilter.addEventListener('change', () => {
  state.category = els.categoryFilter.value;
  applyFilters();
});

els.favToggle.addEventListener('click', () => {
  state.favoritesOnly = !state.favoritesOnly;
  applyFilters();
});

els.loadMore.addEventListener('click', () => {
  state.visible += CARDS_PER_VIEW;
  render();
});

els.grid.addEventListener('click', (event) => {
  const favButton = event.target.closest('[data-fav]');
  if (favButton) {
    event.stopPropagation();
    const target = state.all.find((c) => String(c.id) === favButton.dataset.fav);
    if (target) toggleFavorite(target.id);
    return;
  }

  const card = event.target.closest('.badge');
  if (card) openModal(card.dataset.id);
});

els.grid.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    const badge = event.target.closest('.badge');
    if (badge) {
      event.preventDefault();
      const id = badge.dataset.id;
      openModal(id);
    }
  }
});

els.modalBody.addEventListener('click', (event) => {
  const button = event.target.closest('[data-modal-fav]');
  if (!button) return;

  const character = state.all.find((c) => String(c.id) === button.dataset.modalFav);
  if (!character) return;

  toggleFavorite(character.id);
  const isFav = state.favorites.has(character.id);
  button.setAttribute('aria-pressed', String(isFav));
  button.textContent = isFav ? '⭐ Nos favoritos' : '☆ Favoritar';
});

els.closeModal.addEventListener('click', closeModal);
els.modal.addEventListener('click', (event) => {
  if (event.target === els.modal) closeModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !els.modal.classList.contains('hidden')) closeModal();
});

/* =========================================================
   11. Inicialização
   ========================================================= */

async function init() {
  showBanner('Carregando personagens...');

  try {
    const all = await fetchAllCharacters();
    state.all = all.map(normalize);
    applyFilters();
    buildCategoryFilter();

    if (all.length === 0) {
      showBanner('Nenhum personagem encontrado. Tente mais tarde.', { error: true });
    } else {
      hideBanner();
    }
  } catch (error) {
    console.error('Erro ao iniciar o aplicativo:', error);
    showBanner('Erro ao carregar personagens. Tente novamente mais tarde.', { error: true, retry: true });
  }
}

init();
