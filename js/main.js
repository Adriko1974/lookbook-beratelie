// B & R Atelie Lookbook — loads products.json, validates it and renders the gallery.

const PRODUCTS_URL = 'products.json';

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const grid = document.querySelector('.product-grid');
const filters = document.querySelector('.filters');

// ---------- Validation (RF-08) ----------

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isNonEmptyStringArray(value) {
  return Array.isArray(value) && value.length > 0 && value.every(isNonEmptyString);
}

function isValidImage(image) {
  return (
    image !== null &&
    typeof image === 'object' &&
    isNonEmptyString(image.src) &&
    image.src.startsWith('images/') &&
    isNonEmptyString(image.alt)
  );
}

/**
 * Returns a list of problems found in a product. An empty list means it is valid.
 */
function findProblems(product) {
  if (product === null || typeof product !== 'object' || Array.isArray(product)) {
    return ['not an object'];
  }

  const problems = [];

  if (!isNonEmptyString(product.id) || !ID_PATTERN.test(product.id)) {
    problems.push('"id" must be a string with lowercase letters, numbers and hyphens');
  }
  if (!isNonEmptyString(product.name)) problems.push('"name" must be a non-empty string');
  if (!isNonEmptyString(product.collection)) problems.push('"collection" must be a non-empty string');
  if (!isNonEmptyString(product.description)) problems.push('"description" must be a non-empty string');
  if (!isNonEmptyStringArray(product.materials)) {
    problems.push('"materials" must be a list with at least one text item');
  }
  if (!Array.isArray(product.images) || product.images.length === 0 || !product.images.every(isValidImage)) {
    problems.push('"images" must be a list of { src: "images/...", alt: "..." } with at least one item');
  }
  if (!isNonEmptyString(product.storeUrl) || !product.storeUrl.startsWith('https://')) {
    problems.push('"storeUrl" must be a full https:// URL');
  }

  // Optional fields: only checked when present.
  if (product.colors !== undefined && !(Array.isArray(product.colors) && product.colors.every(isNonEmptyString))) {
    problems.push('"colors" must be a list of text items');
  }
  if (product.dimensions !== undefined && !isNonEmptyString(product.dimensions)) {
    problems.push('"dimensions" must be a non-empty string');
  }
  if (product.featured !== undefined && typeof product.featured !== 'boolean') {
    problems.push('"featured" must be true or false');
  }

  return problems;
}

function describeProduct(product, index) {
  const position = `#${index + 1}`;
  return product && isNonEmptyString(product.id) ? `"${product.id}" (${position})` : `at position ${position}`;
}

/**
 * Keeps only valid products, skipping duplicated ids, and warns about the rest.
 */
function validateProducts(data) {
  const seenIds = new Set();
  const valid = [];

  data.forEach((product, index) => {
    const problems = findProblems(product);
    if (problems.length > 0) {
      console.warn(`[lookbook] Product ${describeProduct(product, index)} ignored: ${problems.join('; ')}.`);
      return;
    }
    if (seenIds.has(product.id)) {
      console.warn(`[lookbook] Product ${describeProduct(product, index)} ignored: duplicated id.`);
      return;
    }
    seenIds.add(product.id);
    valid.push(product);
  });

  return valid;
}

// ---------- Ordering (RF-03) ----------

function sortFeaturedFirst(products) {
  const featured = products.filter((product) => product.featured === true);
  const others = products.filter((product) => product.featured !== true);
  return [...featured, ...others];
}

// ---------- Rendering (RF-02) ----------

function createCard(product) {
  const cover = product.images[0];

  const item = document.createElement('li');
  item.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-card__image';
  image.src = cover.src;
  image.alt = cover.alt;
  image.loading = 'lazy';
  // Intrinsic size hint (4:3, like most photos) so the layout doesn't jump while loading.
  image.width = 1200;
  image.height = 900;

  // The name is a button so the card works with the keyboard;
  // CSS stretches its click area over the whole card.
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'product-card__button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = product.name;
  button.addEventListener('click', () => openModal(product, button));

  const name = document.createElement('h3');
  name.className = 'product-card__name';
  name.append(button);

  const collection = document.createElement('p');
  collection.className = 'product-card__collection';
  collection.textContent = product.collection;

  item.append(image, name, collection);
  return item;
}

function renderProducts(products) {
  grid.replaceChildren(...products.map(createCard));
}

// ---------- Product detail modal (RF-05) ----------

const modal = document.querySelector('.modal');
const modalImage = modal.querySelector('.modal__image');
const modalCollection = modal.querySelector('.modal__collection');
const modalTitle = modal.querySelector('.modal__title');
const modalDescription = modal.querySelector('.modal__description');
const modalDetails = modal.querySelector('.modal__details');
const modalStore = modal.querySelector('.modal__store');
const modalPrev = modal.querySelector('.modal__nav--prev');
const modalNext = modal.querySelector('.modal__nav--next');
const modalCounter = modal.querySelector('.modal__counter');

// Photos of the product currently open and the index of the one on screen.
let currentImages = [];
let currentIndex = 0;

function showImage(index) {
  const total = currentImages.length;
  // Wrap around: after the last photo comes the first, and vice versa.
  currentIndex = (index + total) % total;
  const image = currentImages[currentIndex];
  modalImage.src = image.src;
  modalImage.alt = image.alt;
  modalCounter.textContent = `${currentIndex + 1} / ${total}`;
  preloadNeighbors();
}

// Loads the previous and next photos in the background so changing photo feels instant.
function preloadNeighbors() {
  const total = currentImages.length;
  if (total < 2) return;
  [currentIndex + 1, currentIndex - 1].forEach((index) => {
    new Image().src = currentImages[(index + total) % total].src;
  });
}

/**
 * Adds a label/value pair to the details list. `value` may be text or an element.
 */
function addDetail(label, value) {
  const term = document.createElement('dt');
  term.textContent = label;
  const description = document.createElement('dd');
  description.append(value);
  modalDetails.append(term, description);
}

function createList(items) {
  const list = document.createElement('ul');
  items.forEach((text) => {
    const item = document.createElement('li');
    item.textContent = text;
    list.append(item);
  });
  return list;
}

function fillModal(product) {
  currentImages = product.images;
  showImage(0);
  // Arrows and counter only make sense with more than one photo.
  const single = currentImages.length < 2;
  modalPrev.hidden = single;
  modalNext.hidden = single;
  modalCounter.hidden = single;

  modalCollection.textContent = product.collection;
  modalTitle.textContent = product.name;
  modalDescription.textContent = product.description;

  modalDetails.replaceChildren();
  addDetail('Materiais', createList(product.materials));
  // Optional fields are shown only when filled in.
  if (product.colors && product.colors.length > 0) {
    addDetail('Cores', product.colors.join(', '));
  }
  if (product.dimensions) {
    addDetail('Medidas', product.dimensions);
  }

  modalStore.href = product.storeUrl;
}

// The card button that opened the modal, so focus can return to it (RF-06).
let modalTrigger = null;

function openModal(product, trigger) {
  modalTrigger = trigger;
  fillModal(product);
  modal.showModal();
}

// ---------- Closing the modal (RF-06) ----------

// Returns focus to the card that opened the modal. Safe to call more than once.
function restoreFocus() {
  const trigger = modalTrigger;
  modalTrigger = null;
  if (!trigger) return;
  trigger.focus();
  // Right after closing, some browsers still treat the page behind as blocked
  // for a moment; if focus didn't stick, try again on the next frame.
  if (document.activeElement !== trigger) {
    requestAnimationFrame(() => trigger.focus());
  }
}

// Closes the modal and restores focus right away, without waiting for the
// asynchronous 'close' event (Safari doesn't focus buttons on click, so the
// browser itself has no card to return focus to).
function closeModal() {
  if (!modal.open) return;
  modal.close();
  restoreFocus();
}

modal.querySelector('.modal__close').addEventListener('click', closeModal);

// A click whose target is the <dialog> itself landed on the backdrop, outside the content.
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

// Esc key: handle it ourselves so focus is restored the same way.
modal.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeModal();
});

// Fallback for any other way the dialog gets closed (e.g. a browser that
// ignores preventDefault on repeated Esc presses).
modal.addEventListener('close', restoreFocus);

modalPrev.addEventListener('click', () => showImage(currentIndex - 1));
modalNext.addEventListener('click', () => showImage(currentIndex + 1));

// Left/right arrow keys also change the photo.
modal.addEventListener('keydown', (event) => {
  if (currentImages.length < 2) return;
  if (event.key === 'ArrowLeft') showImage(currentIndex - 1);
  if (event.key === 'ArrowRight') showImage(currentIndex + 1);
});

// ---------- Swipe between photos on touch screens (RF-05) ----------

const modalMedia = modal.querySelector('.modal__media');

// Minimum horizontal distance, in pixels, for a gesture to count as a swipe.
const SWIPE_THRESHOLD = 50;

let touchStartX = 0;
let touchStartY = 0;

modalMedia.addEventListener('touchstart', (event) => {
  const touch = event.changedTouches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: true });

modalMedia.addEventListener('touchend', (event) => {
  if (currentImages.length < 2) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  // Ignore short taps and mostly vertical gestures (those scroll the modal).
  if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) < Math.abs(deltaY)) return;
  // Finger moving left reveals the next photo, like turning a page.
  showImage(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
}, { passive: true });

// ---------- Collection filter (RF-04) ----------

const ALL_LABEL = 'Todas';

// Live region read by screen readers (visually hidden in CSS).
const galleryStatus = document.querySelector('.gallery__status');

function announce(text) {
  galleryStatus.textContent = text;
}

function getCollections(products) {
  // Unique collection names in alphabetical order (pt-BR rules, so accents sort naturally).
  const unique = [...new Set(products.map((product) => product.collection))];
  return unique.sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
}

function renderFilters(products) {
  const labels = [ALL_LABEL, ...getCollections(products)];

  const buttons = labels.map((label) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(label === ALL_LABEL));
    button.addEventListener('click', () => {
      buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      const visible = label === ALL_LABEL
        ? products
        : products.filter((product) => product.collection === label);
      renderProducts(visible);
      announce(`${visible.length} ${visible.length === 1 ? 'peça' : 'peças'}`);
    });
    return button;
  });

  filters.replaceChildren(...buttons);
}

// ---------- Error and empty states (RF-07) ----------

const STORE_URL = 'https://beratelie.com.br';
const ERROR_MESSAGE = 'Não foi possível carregar as peças agora. Visite nossa loja.';
const EMPTY_MESSAGE = 'Nenhuma peça disponível no momento. Visite nossa loja.';

function showMessage(text) {
  filters.replaceChildren();
  grid.replaceChildren();

  const box = document.createElement('div');
  box.className = 'message';

  const paragraph = document.createElement('p');
  paragraph.className = 'message__text';
  paragraph.textContent = text;

  const link = document.createElement('a');
  link.className = 'button';
  link.href = STORE_URL;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Ir para a loja';

  box.append(paragraph, link);
  grid.after(box);
}

// ---------- Startup (RF-01) ----------

async function loadProducts() {
  const response = await fetch(PRODUCTS_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while loading ${PRODUCTS_URL}`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`${PRODUCTS_URL} must contain a JSON array`);
  }
  return data;
}

async function init() {
  try {
    const data = await loadProducts();
    const products = sortFeaturedFirst(validateProducts(data));
    if (products.length === 0) {
      showMessage(EMPTY_MESSAGE);
      return;
    }
    renderFilters(products);
    renderProducts(products);
  } catch (error) {
    console.error('[lookbook] Could not load products:', error);
    showMessage(ERROR_MESSAGE);
  }
}

init();
