// Library Management System

//  Abstraction 

abstract class BaseBook {
  abstract getTitle(): string;
  abstract getAuthor(): string;
  abstract getCategory(): string;
  abstract getIsAvailable(): boolean;
  abstract toggleAvailability(): void;
  abstract displayInfo(): string;
}

//  Book

class Book extends BaseBook {
  #title: string;
  #author: string;
  #category: string;
  #isAvailable: boolean;

  constructor(title: string, author: string, category: string, isAvailable = true) {
    super();
    this.#title = title;
    this.#author = author;
    this.#category = category;
    this.#isAvailable = isAvailable;
  }

  getTitle()           { return this.#title; }
  getAuthor()          { return this.#author; }
  getCategory()        { return this.#category; }
  getIsAvailable()     { return this.#isAvailable; }
  toggleAvailability() { this.#isAvailable = !this.#isAvailable; }

  displayInfo() {
    return `Title: ${this.#title} | Author: ${this.#author} | Category: ${this.#category} | Status: ${this.#isAvailable ? 'Available' : 'Unavailable'}`;
  }
}

//  ReferenceBook — Inheritance + Polymorphism 

class ReferenceBook extends Book {
  #locationCode: string;

  constructor(title: string, author: string, category: string, locationCode: string, isAvailable = true) {
    super(title, author, category, isAvailable);
    this.#locationCode = locationCode;
  }

  getLocationCode() { return this.#locationCode; }

  displayInfo() { return super.displayInfo() + ` | Location: ${this.#locationCode}`; }
}

// Library 

class Library {
  #books: Book[] = [];
  readonly #KEY = 'library_data';

  private save() {
    localStorage.setItem(this.#KEY, JSON.stringify(
      this.#books.map(b => ({
        title: b.getTitle(), author: b.getAuthor(),
        category: b.getCategory(), isAvailable: b.getIsAvailable(),
        locationCode: b instanceof ReferenceBook ? b.getLocationCode() : undefined
      }))
    ));
  }

  load() {
    const raw = localStorage.getItem(this.#KEY);
    if (!raw) return;
    this.#books = JSON.parse(raw).map((b: any) =>
      b.locationCode
        ? new ReferenceBook(b.title, b.author, b.category, b.locationCode, b.isAvailable)
        : new Book(b.title, b.author, b.category, b.isAvailable)
    );
  }

  addBook(book: Book)    { this.#books.push(book); this.save(); }
  getAllBooks()           { return this.#books; }
  getCategories()        { return ['all', ...new Set(this.#books.map(b => b.getCategory()))]; }

  removeBook(title: string) {
    this.#books = this.#books.filter(b => b.getTitle().toLowerCase() !== title.toLowerCase());
    this.save();
  }

  searchBooks(query: string) {
    const q = query.toLowerCase();
    return this.#books.filter(b =>
      b.getTitle().toLowerCase().includes(q) || b.getAuthor().toLowerCase().includes(q)
    );
  }

  filterByCategory(cat: string) {
    return (!cat || cat === 'all')
      ? this.#books
      : this.#books.filter(b => b.getCategory().toLowerCase() === cat.toLowerCase());
  }

  toggleAvailability(title: string) {
    const book = this.#books.find(b => b.getTitle().toLowerCase() === title.toLowerCase());
    if (book) { book.toggleAvailability(); this.save(); }
  }
}

// App Init 

const library = new Library();
library.load();

if (!library.getAllBooks().length) {
  [
    new Book('The Muqaddimah', 'Ibn Khaldun', 'History'),
    new Book('One Thousand and One Nights', 'Anonymous', 'Literature'),
    new Book('You Are Stronger Than You Think', 'Robert de Board', 'Self-Help', false),
    new ReferenceBook('Fundamentals of Physics', 'Dr. Ahmed Ali', 'Science', 'B2-R4'),
    new ReferenceBook('Encyclopedia of Philosophy', 'A.R. Badawi', 'Philosophy', 'A1-R1'),
  ].forEach(b => library.addBook(b));
}

// DOM Helpers 

const $  = (id: string) => document.getElementById(id)!;
const $i = (id: string) => $(id) as HTMLInputElement;

const booksGrid      = $('booksGrid');
const emptyState     = $('emptyState');
const searchInput    = $i('searchInput');
const categoryFilter = $('categoryFilter') as HTMLSelectElement;
const modalOverlay   = $('modalOverlay');
const inputTitle     = $i('inputTitle');
const inputAuthor    = $i('inputAuthor');
const inputCategory  = $i('inputCategory');
const inputIsRef     = $i('inputIsRef');
const inputLocation  = $i('inputLocation');
const refGroup       = $('refGroup');
const formError      = $('formError');
const totalBadge     = $('totalBadge');
const availBadge     = $('availBadge');
const toast          = $('toast');

// Render

function render() {
  const query = searchInput.value.trim();
  const cat   = categoryFilter.value;

  let books = query ? library.searchBooks(query) : library.filterByCategory(cat);
  if (query && cat !== 'all')
    books = books.filter(b => b.getCategory().toLowerCase() === cat.toLowerCase());

  const all = library.getAllBooks();
  totalBadge.textContent = `${all.length} Books`;
  availBadge.textContent = `${all.filter(b => b.getIsAvailable()).length} Available`;

  categoryFilter.innerHTML = library.getCategories()
    .map(c => `<option value="${c}" ${c === cat ? 'selected' : ''}>${c === 'all' ? 'All Categories' : c}</option>`)
    .join('');

  booksGrid.innerHTML = '';
  emptyState.style.display = books.length ? 'none' : 'block';

  books.forEach((book, i) => {
    const isRef = book instanceof ReferenceBook;
    const avail = book.getIsAvailable();
    const title = book.getTitle();

    const card = document.createElement('div');
    card.className = 'book-card';
    card.style.animationDelay = `${i * 0.04}s`;
    card.innerHTML = `
      <div class="card-top">
        <span class="card-category-badge">${book.getCategory()}</span>
        ${isRef ? `<span class="card-type-badge"> Reference</span>` : ''}
      </div>
      <div class="card-title">${title}</div>
      <div class="card-author">${book.getAuthor()}</div>
      ${isRef ? `<div class="card-location">${(book as ReferenceBook).getLocationCode()}</div>` : ''}
      <div class="card-status">
        <span class="status-dot ${avail ? 'available' : 'unavailable'}"></span>
        <span class="status-text ${avail ? 'available' : 'unavailable'}">${avail ? 'Available' : 'Unavailable'}</span>
      </div>
      <div class="card-actions">
        <button class="btn-toggle" data-title="${title}">${avail ? ' Mark Unavailable' : ' Mark Available'}</button>
        <button class="btn-delete" data-title="${title}">Delete</button>
      </div>`;
    booksGrid.appendChild(card);
  });

  booksGrid.querySelectorAll<HTMLElement>('.btn-toggle').forEach(btn =>
    btn.addEventListener('click', () => {
      library.toggleAvailability(btn.dataset.title!);
      render();
      showToast('Updated', 'success');
    })
  );

  booksGrid.querySelectorAll<HTMLElement>('.btn-delete').forEach(btn =>
    btn.addEventListener('click', () => {
      const t = btn.dataset.title!;
      library.removeBook(t);
      render();
      showToast(`"${t}" removed`, 'error');
    })
  );
}

// Modal

const openModal  = () => { modalOverlay.classList.add('open'); inputTitle.focus(); };
const closeModal = () => { modalOverlay.classList.remove('open'); resetForm(); };

const resetForm = () => {
  [inputTitle, inputAuthor, inputCategory, inputLocation].forEach(el => el.value = '');
  inputIsRef.checked = false;
  refGroup.style.display = 'none';
  formError.textContent = '';
};

$('openModalBtn').addEventListener('click', openModal);
$('closeModalBtn').addEventListener('click', closeModal);
$('cancelBtn').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
inputIsRef.addEventListener('change', () => {
  refGroup.style.display = inputIsRef.checked ? 'flex' : 'none';
});

$('submitBtn').addEventListener('click', () => {
  const [title, author, category, location] = [inputTitle, inputAuthor, inputCategory, inputLocation].map(el => el.value.trim());
  const isRef = inputIsRef.checked;

  if (!title || !author || !category) return void (formError.textContent = ' Please fill in all required fields.');
  if (isRef && !location)             return void (formError.textContent = 'Location code is required for reference books.');

  library.addBook(isRef ? new ReferenceBook(title, author, category, location) : new Book(title, author, category));
  render();
  closeModal();
  showToast(`"${title}" Added`, 'success');
});

//  Search / Filter

searchInput.addEventListener('input', render);
categoryFilter.addEventListener('change', render);

// Toast

let toastTimer: number;
function showToast(msg: string, type: 'success' | 'error' = 'success') {
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.className = 'toast', 2800);
}

// Boot 
render();