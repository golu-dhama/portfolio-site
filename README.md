# Azad Dhama | Frontend Portfolio

I build responsive websites and interactive interfaces with HTML, CSS, and JavaScript. This portfolio brings together selected projects, implementation notes, live demos, and source code.

[Live portfolio](https://golu-dhama.github.io/portfolio-site/) · [GitHub profile](https://github.com/golu-dhama) · [Request my CV](https://golu-dhama.github.io/portfolio-site/#contact)

## Website showcase

| Desktop · Light mode | Mobile · Dark mode |
| :---: | :---: |
| <img src="images/showcase-desktop.webp" alt="Light-mode portfolio on desktop with the glass navbar and featured Pod project" width="420"> | <img src="images/showcase-mobile.webp" alt="Dark-mode portfolio on a phone with the menu control and project preview" width="200"> |

## Selected work

| Project | What to look for | Links |
| --- | --- | --- |
| Pod Request Access | Responsive landing page, email validation, and adaptive WebP imagery | [Demo](https://golu-dhama.github.io/pod-request-access/) · [Code](https://github.com/golu-dhama/pod-request-access) |
| Responsive Sidebar Menu Card | Collapsible navigation, tooltips, and a saved dark mode preference | [Demo](https://golu-dhama.github.io/responsive-sidebar-menu-card/) · [Code](https://github.com/golu-dhama/responsive-sidebar-menu-card) |
| Interactive Rating Component | Keyboard-operable rating selection and confirmation showing the submitted score | [Demo](https://golu-dhama.github.io/Interactive-rating-component/) · [Code](https://github.com/golu-dhama/Interactive-rating-component) |

The [Projects section](https://golu-dhama.github.io/portfolio-site/#projects) includes notes for each featured project and a searchable archive of 29 projects. [Quick Search](https://golu-dhama.github.io/portfolio-site/#projects) finds a section or project with `Ctrl+K` or `⌘K`. The [navbar case study](https://golu-dhama.github.io/portfolio-site/#navbar-case-study) walks through a reproduced interaction bug and its fix.

## Themes and navigation

Eleven palettes are available in light and dark mode. The theme picker saves the selected palette and appearance in the browser.

Mint, Luigi, Viola, Sunset, Aurora, Hibiscus, Blue Bloom, Mango, Rose, Autumn, and Avocado.

The glass navbar tracks the active section as you scroll. On desktop, its capsule previews hovered or keyboard-focused links. On mobile, the navigation opens in a touch- and keyboard-operable menu. The site respects reduced-motion preferences.

## Request CV access

1. Open [Contact](https://golu-dhama.github.io/portfolio-site/#contact) and submit your name and work email.
2. The site checks approval while the page is open. You can also return in the same browser and select **Check approval**.
3. Once approved, **Open CV** and **Download CV** appear. The eight-hour access window starts when you first open or download the PDF.

Requests go to me for approval through Telegram. The file is stored privately in Cloudflare and delivered through the approved browser session. Recruiters can use this flow without Google sign-in. The PDF includes document language, tagged headings, and selectable text.

## Run locally

The frontend uses HTML, CSS, and vanilla JavaScript, with self-hosted Inter and responsive WebP imagery. GitHub Pages serves the static site.

```sh
git clone https://github.com/golu-dhama/portfolio-site.git
cd portfolio-site
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The local server is enough to browse the frontend. For a real CV request, use the [live Contact section](https://golu-dhama.github.io/portfolio-site/#contact), which the private backend accepts.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Site content, share metadata, and inline production CSS |
| [style.css](style.css) | Source styles, palette tokens, and responsive layouts |
| [logic.js](logic.js) | Theme, navigation, search, and CV request interactions |
| [style.min.css](style.min.css) and [logic.min.js](logic.min.js) | Production builds of CSS and JavaScript |
| [scripts/inline-styles.mjs](scripts/inline-styles.mjs) | Embeds the generated CSS in the page |
| [DESIGN-REFERENCES.md](DESIGN-REFERENCES.md) | References used during portfolio development |

After CSS changes, regenerate `style.min.css` and run `node scripts/inline-styles.mjs`. After JavaScript changes, regenerate `logic.min.js` and update its version in `index.html`.

## Verification

Desktop and mobile-sized layouts were checked in Chrome and Firefox with light and dark modes. Browser checks covered navbar hover and activation, rapid selection, browser Back/Forward, orientation changes, and the tablet-to-desktop breakpoint. Keyboard focus, project search, contrast samples, and PDF structure were also checked.

The production HTML and its embedded CSS scored **100/100** with Unslop 2.1.2, with zero errors and warnings in that scan.
