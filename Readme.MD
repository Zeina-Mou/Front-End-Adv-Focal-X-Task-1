# Library Management System

A client-side library management application built with HTML, CSS, and TypeScript. Designed as an educational project to demonstrate core object-oriented programming principles without reliance on external libraries or frameworks.

## Repository

`Front-End-Adv-Focal X-Task-1`


## Project Structure

```
library-system/
├── index.html       # UI markup
├── style.css        # Indigo/navy blue theme
├── app.ts           # TypeScript source
└── app.js           # Compiled JavaScript (generated from app.ts)
```

## Getting Started

Open `index.html` directly in any modern browser. No build server or package manager is required.

To recompile after modifying `app.ts`, run:

```Terminal
tsc app.ts
```

---

## OOP Design

The application is structured around four classes that demonstrate key object-oriented concepts.

### Abstraction

`BaseBook` is an abstract class that defines the contract all book types must implement. It enforces a consistent interface across the class hierarchy.

### Encapsulation

Private fields (`#title`, `#author`, `#category`, `#isAvailable`) in `Book`, and `#locationCode` in `ReferenceBook`, are inaccessible from outside their respective classes. The `Library` class similarly encapsulates its internal collection.

### Inheritance

`ReferenceBook` extends `Book`, inheriting all base behavior while adding a `#locationCode` field used to identify the physical shelf or section (e.g., `Roof-1 Shelf-2`).

### Polymorphism

`displayInfo()` is overridden in `ReferenceBook` to include location code output, demonstrating runtime polymorphism over the base implementation in `Book`.

---

## Class Overview

### `BaseBook` (abstract)

Defines the interface that all book types must implement.

### `Book`

Core book entity with the following private fields:

- `#title`
- `#author`
- `#category`
- `#isAvailable`

### `ReferenceBook extends Book`

Extends `Book` with an additional private field:

- `#locationCode` — shelf or section identifier (e.g., `Roof-1 Shelf-2`)

Overrides `displayInfo()` to include the location code in output.

### `Library`

Manages the book collection and exposes the following methods:

| Method                 | Description                               |
| ---------------------- | ----------------------------------------- |
| `addBook()`            | Adds a book to the collection             |
| `removeBook()`         | Removes a book by reference               |
| `searchBooks()`        | Searches by title or author               |
| `filterByCategory()`   | Filters the collection by category        |
| `toggleAvailability()` | Toggles the availability status of a book |
| `save()`               | Persists the collection to localStorage   |
| `load()`               | Restores the collection from localStorage |

---

## Features

- Live search by title or author
- Category filter via dropdown
- Add books through an animated modal
- Toggle availability per book card
- Delete books directly from the card view
- Automatic persistence via localStorage
- Support for reference books with shelf location codes

---

## UI

Dark indigo/navy blue theme with glassmorphism-style cards, animated modal, smooth hover transitions, and a sticky responsive header.