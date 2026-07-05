# Advanced Related Posts Slider for Squarespace

> **Touch-enabled, theme-adaptive slider** showing related or recent posts on your blog posts. Built with Swiper.js, zero dependencies beyond the included Swiper CDN.

[![Version](https://img.shields.io/badge/version-1.4.1-blue.svg)](https://github.com/markrecabo/squarespace-related-posts-slider/releases)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Squarespace](https://img.shields.io/badge/Squarespace-7.1-black.svg)](https://squarespace.com)

---

## 🚀 Features

| Feature | Details |
|---------|---------|
| **Two modes** | `recent` (latest posts) or `categories` (shared categories with current post) |
| **Theme-adaptive colors** (v1.4+) | Stacked cards auto-detect your Squarespace theme colors — dark cards on light sites, light cards on dark sites |
| **Two card styles** | `stacked` (image + text) or `overlay` (full-bleed image with text overlay) |
| **Touch/swipe enabled** | Powered by Swiper.js — works great on mobile |
| **Auto-fetches from Squarespace JSON** | No API keys, no external services — reads your blog's `?format=json-pretty` |
| **Multi-blog support** | Combine posts from multiple blog collections |
| **Category badges** | Up to 3 per card, styled to match theme |
| **Image fallbacks** | Built-in placeholder + custom fallback URL option |
| **Excerpt truncation** | 3-line clamp for consistent card heights |
| **Responsive pagination** | Dots + prev/next arrows (theme-colored) |

---

## 📦 Installation

### 1. Upload both files
**Website → Website Tools → Custom Files** → **Add File** and upload:
- `related-posts-slider.js`
- `related-posts-slider.css`

Copy both generated URLs.

### 2. Add to Footer Code Injection
**Settings → Developer Tools → Code Injection → Footer**

```html
<link rel="stylesheet" href="PASTE_YOUR_CSS_URL_HERE">

<script>
  window.RelatedPostsConfig = {
    mode: 'recent',           // 'recent' or 'categories'
    maxPosts: 6
  };
</script>

<script src="PASTE_YOUR_JS_URL_HERE"></script>
```

> ⚠️ **Code Injection requires a Business or Commerce plan.**

### 3. Test it
Visit any **single blog post** — you'll see a "Related Posts" slider above the prev/next pagination.

---

## ⚙️ Configuration

All options go in `window.RelatedPostsConfig` (set **before** the script tag).

```js
window.RelatedPostsConfig = {
  // Which blog(s) to pull from
  // ""          = auto-detect current post's blog
  // "/blog"     = specific blog slug
  // ["/blog", "/news"] = combine multiple blogs
  blogSlug: "",

  // "recent" = latest posts across blog(s)
  // "categories" = only posts sharing ≥1 category with current post
  mode: "recent",

  // Maximum posts to show (max 12)
  maxPosts: 6,

  // Custom placeholder when post has no featured image
  imageFallback: "",

  // Show category badges on cards
  showCategories: true,

  // Card image height (any CSS value)
  imageHeight: "200px",

  // Card border radius
  borderRadius: "12px",

  // "stacked" or "overlay"
  cardStyle: "stacked",

  // Post title font size
  titleFontSize: "1.1rem",

  // Category badge padding
  categoryPadding: "3px 8px",

  // Category badge border radius
  categoryBorderRadius: "12px",

  // Title color (auto-detected from theme if not set)
  titleColor: "#1a1a1a",

  // Outer wrapper padding
  wrapperPadding: "60px 4vw"
};
```

### Quick Config Examples

**Categories mode (posts with shared categories):**
```js
window.RelatedPostsConfig = {
  mode: 'categories',
  maxPosts: 6
};
```

**Overlay style with custom colors:**
```js
window.RelatedPostsConfig = {
  cardStyle: 'overlay',
  imageHeight: '250px',
  titleColor: '#fff',
  wrapperPadding: '80px 5vw'
};
```

**Multiple blogs combined:**
```js
window.RelatedPostsConfig = {
  blogSlug: ['/blog', '/news', '/insights'],
  mode: 'recent',
  maxPosts: 8
};
```

---

## 🎨 Theme-Adaptive Colors (v1.4+)

The **stacked** card style automatically reads your Squarespace 7.1 CSS custom properties:

| Variable | Fallback | Purpose |
|----------|----------|---------|
| `--siteBackgroundColor` | `--white`, `--light`, `body` bg | Wrapper background |
| `--white` / `--light` | `#fff` | Light pole (text on dark cards) |
| `--black` / `--dark` | `#1a1a1a` | Dark pole (text on light cards) |

**How it works:**
1. Detects site background → determines if site is light or dark
2. Sets **card background** to opposite pole (light site → dark cards, dark site → light cards)
3. **Title** gets pure opposite color for maximum contrast
4. **Meta text** (date, excerpt) uses same color family at 55–65% opacity
5. **Category badges** get semi-transparent background matching card text color
6. **Shadows** deepen on dark themes for definition
7. **Navigation arrows & pagination** inherit title color

> You can still override any color via config or Custom CSS — auto-detection only sets defaults.

---

## 🔧 Customizing the Design

### Via Config Builder
Open `instructions.html` in your browser for a live config builder with real-time preview.

### Via Custom CSS
Target these classes in **Design → Custom CSS**:

```css
/* Wrapper */
.sqs-related-posts-wrapper { }

/* Cards */
.sqs-related-post-card { }
.sqs-related-post-image { }
.sqs-related-post-content { }
.sqs-related-post-title { }
.sqs-related-post-date { }
.sqs-related-post-excerpt { }
.sqs-related-post-category { }
.sqs-related-post-categories { }

/* Overlay variant */
.sqs-card-overlay { }
.sqs-overlay-gradient { }

/* Swiper navigation */
.sqs-related-posts-slider .swiper-button-next,
.sqs-related-posts-slider .swiper-button-prev { }
.sqs-related-posts-slider .swiper-pagination-bullet { }
.sqs-related-posts-slider .swiper-pagination-bullet-active { }
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Slider doesn't appear** | Must be a **single blog post** (not list view). Check for `#itemPagination` in DOM. |
| **No images showing** | Ensure posts have **featured images** set. Add `imageFallback` URL in config if needed. |
| **MIME type / blocked error** | Re-upload files via **Custom Files** — don't use raw GitHub/external URLs. |
| **Duplicate slider** | Remove any other code injection loading the same plugin. |
| **Empty slider (categories mode)** | Current post must have categories; other posts must share at least one category. |
| **Title invisible on stacked cards** | Auto-detection should handle this. If not, set `titleColor` in config explicitly. |

---

## 📄 License

MIT License — Free for personal and commercial use.

---

## 🙋‍♂️ Author & Support

**Mark Jason Recabo** — Front-end Developer building custom Squarespace & WordPress websites.

- 💼 **LinkedIn:** [https://www.linkedin.com/in/markjason-recabo/](https://www.linkedin.com/in/markjason-recabo/)
- 💌 **Email:** markseoguy@gmail.com
- ☕ **Support this project:** [paypal.me/markpluginsquarespac](https://paypal.me/markpluginsquarespac)

---

## 📚 Related Plugins by Mark Recabo

- 🏷️ [Dynamic Schema Generator for Squarespace](https://github.com/markrecabo/squarespace-dynamic-schema-generator) — Auto-injects 8+ JSON-LD schema types
- 📑 [Dynamic Table of Contents for Squarespace](https://github.com/markrecabo/squarespace-table-of-contents) — Auto-generates TOC from h2/h3 headings

---

*Built with Swiper.js & ❤️ for the Squarespace community*