# Azad Dhama | Frontend Portfolio

I build responsive websites and interactive interfaces with HTML, CSS, and JavaScript. This portfolio brings together my featured work, and GitHub projects.

[Live portfolio](https://golu-dhama.github.io/portfolio-site/) · [GitHub profile](https://github.com/golu-dhama)

## Website showcase

| Desktop · Light mode | Mobile · Dark mode |
| :---: | :---: |
| <img src="images/showcase-desktop.webp" alt="Light-mode portfolio on a desktop monitor, showing the glass navbar, introduction, and Pod Request Access preview" height="340"> | <img src="images/showcase-mobile.webp" alt="Dark-mode portfolio on a phone, showing the mobile menu control, and project preview" height="340"> |

## Featured project

**Pod Request Access** is a responsive Frontend Mentor landing page with an email request form, client-side validation, and responsive WebP imagery.

[Live demo](https://golu-dhama.github.io/pod-request-access/) · [Source code](https://github.com/golu-dhama/pod-request-access) · [Frontend Mentor profile](https://www.frontendmentor.io/profile/golu-dhama)

## Portfolio features

- Searchable GitHub project collection with source links and live demos where available.
- Mint, Luigi, Viola, Sunset, Aurora, Hibiscus, Blue Bloom, Mango, Rose, Autumn, and Avocado palettes in light and dark modes, a sticky glass navbar, and a keyboard-operable mobile sidebar.
- Reduced-motion support, visible keyboard focus, and screen-reader status updates for project search.

## Tech stack

HTML5, CSS3, and vanilla JavaScript. The site uses self-hosted Inter and responsive WebP images and is deployed with GitHub Pages.

## Run locally

Clone the repository and serve it with Python 3.

```sh
git clone https://github.com/golu-dhama/portfolio-site.git
cd portfolio-site
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The site needs no package installation to run locally.

## Source files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page content, metadata, and inline production CSS |
| [style.css](style.css) | Theme tokens, layout, and interaction styles |
| [logic.js](logic.js) | Navigation, theme, and project search |
| [scripts/inline-styles.mjs](scripts/inline-styles.mjs) | Inserts the generated stylesheet into the production HTML |

## Themes

The navbar picker remembers your palette and light or dark mode. Add future palettes alongside the existing choices and preserve stored selections. Verify both modes across the full page, with readable text and visible hover, focus, pressed, selected, and disabled states where applicable.
