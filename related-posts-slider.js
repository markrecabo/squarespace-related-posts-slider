!function () {
  "use strict";

  // ── Configuration ──────────────────────────────────────────────────────
  const cfg = Object.assign(
    {
      blogSlug: null,
      mode: "recent",
      maxPosts: 6,
      imageFallback:
        "https://via.placeholder.com/400x300?text=No+Image",
      showCategories: true,
      imageHeight: "200px",
      borderRadius: "12px",
      cardStyle: "stacked",
      titleFontSize: "1.1rem",
      categoryPadding: "3px 8px",
      categoryBorderRadius: "12px",
      titleColor: "#1a1a1a",
      wrapperPadding: "60px 4vw",
    },
    window.RelatedPostsConfig || {}
  );

  const SLIDER_SEL = ".sqs-related-posts-slider";

  // ── Theme colour detection ─────────────────────────────────────────────
  // Reads Squarespace 7.1 CSS custom properties so stacked cards inherit the
  // site's current palette automatically.
  // Design:
  //   - Wrapper  → site background colour (full-width band)
  //   - Card bg  → opposite of wrapper (light↔dark) for contrast
  //   - Title    → pure opposite of cardBg (always maximum contrast)
  //   - Meta     → same colour family as title, reduced opacity
  function getThemeColors() {
    var root = getComputedStyle(document.documentElement);
    var body = getComputedStyle(document.body);
    function readVar(props) {
      for (var i = 0; i < props.length; i++) {
        var v = root.getPropertyValue(props[i]).trim();
        if (v && v !== "transparent" && v !== "initial" && v !== "") return v;
      }
      return "";
    }

    // ── Site / wrapper background ────────────────────────────────────
    var wrapperBg =
      readVar([
        "--siteBackgroundColor",
        "--tweak-site-background-color",
        "--white",
        "--light",
        "--color-background",
      ]) || body.backgroundColor;

    // Many Squarespace themes set the background on a parent wrapper
    // rather than <body>, so body.backgroundColor can be transparent.
    if (isTransparent(wrapperBg)) wrapperBg = "#fff";

    var isLight = isLightColor(wrapperBg);

    // ── Card background: opposite of wrapper ─────────────────────────
    var poleLight = readVar(["--white", "--light"]) || "#fff";
    var poleDark  = readVar(["--black", "--dark"])  || "#1a1a1a";
    var cardBg = isLight ? poleDark : poleLight;

    // ── Title: always the pure opposite of cardBg ────────────────────
    var cardTitle = isLightColor(cardBg) ? "#1a1a1a" : "#fff";

    var titleIsLight = isLightColor(cardTitle);

    return {
      wrapperBg: wrapperBg,
      cardBg: cardBg,
      cardTitle: cardTitle,
      // All non-title text uses the same colour family at lower opacity
      // so the title dominates the visual hierarchy.
      cardTextMuted: titleIsLight
        ? "rgba(255,255,255,0.65)"
        : "rgba(0,0,0,0.55)",
      catBg: titleIsLight
        ? "rgba(255,255,255,0.15)"
        : "rgba(0,0,0,0.08)",
      catText: titleIsLight ? "#fff" : "#333",
      shadow: isLight
        ? "0 8px 30px rgba(0,0,0,0.18)"
        : "0 8px 30px rgba(0,0,0,0.25)",
      shadowHover: isLight
        ? "0 14px 40px rgba(0,0,0,0.25)"
        : "0 14px 40px rgba(0,0,0,0.35)",
      isLight: isLight,
    };
  }

  function isTransparent(color) {
    if (color === "transparent") return true;
    var m = color.match(
      /rgba?\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/
    );
    if (m) return parseFloat(m[1]) < 0.01;
    return false;
  }

  function isLightColor(color) {
    var r, g, b;
    if (color.charAt(0) === "#") {
      var hex = color.slice(1);
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
      } else {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      }
    } else if (color.indexOf("rgb") === 0) {
      var m = color.match(/\d+/g);
      if (m) {
        r = +m[0];
        g = +m[1];
        b = +m[2];
      }
    } else if (color.indexOf("hsl") === 0) {
      // hsla(…, …, L%, …) — extract Lightness
      var parts = color.match(/[\d.]+/g);
      if (parts && parts.length >= 3) {
        // parts[2] is the Lightness percentage
        var L = parseFloat(parts[2]);
        // Convert lightness % to approximate RGB luminance scale
        r = g = b = (L / 100) * 255;
      }
    }
    if (r == null) return true;
    return 0.299 * r + 0.587 * g + 0.114 * b > 155;
  }

  // ── Helpers ────────────────────────────────────────────────────────────
  function getImageUrl(post) {
    return post.assetUrl &&
      /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(post.assetUrl)
      ? post.assetUrl
      : post.mainImage && post.mainImage.url
        ? post.mainImage.url
        : post.thumbnailUrl || cfg.imageFallback;
  }

  function stripHtml(str) {
    var d = document.createElement("div");
    d.innerHTML = str;
    return d.textContent || d.innerText || "";
  }

  function normalizeCategories(cats) {
    return (cats || []).map(function (c) { return c.trim().toLowerCase(); });
  }

  // ── Card markup ────────────────────────────────────────────────────────
  function renderCard(post) {
    var img = getImageUrl(post);
    var title = post.title || "Untitled";
    var excerpt = post.excerpt
      ? stripHtml(post.excerpt).slice(0, 100) + "\u2026"
      : "";
    var date = post.publishOn
      ? new Date(post.publishOn).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "";
    var url = post.fullUrl || "#";
    var cats = normalizeCategories(post.categories).slice(0, 3);
    var catHtml = "";
    if (cfg.showCategories && cats.length) {
      catHtml =
        '<div class="sqs-related-post-categories">' +
        cats
          .map(function (c) {
            return '<span class="sqs-related-post-category">' + c + "</span>";
          })
          .join("") +
        "</div>";
    }

    if (cfg.cardStyle === "overlay") {
      return (
        '<div class="swiper-slide">' +
        '<a href="' +
        url +
        '" class="sqs-related-post-card sqs-card-overlay" style="background-image:url(\'' +
        img +
        "')\">" +
        '<div class="sqs-overlay-gradient"></div>' +
        '<div class="sqs-related-post-content">' +
        '<h3 class="sqs-related-post-title">' +
        title +
        "</h3>" +
      (date ? '<span class="sqs-related-post-date">' + date + "</span>" : "") +
      catHtml +
      (excerpt ? '<p class="sqs-related-post-excerpt truncate-3-lines">' + excerpt + "</p>" : "") +
      "</div>" +
      "</a>" +
      "</div>"
    );

    // stacked (default)
    return (
      '<div class="swiper-slide">' +
      '<a href="' +
      url +
      '" class="sqs-related-post-card">' +
      '<div class="sqs-related-post-image" style="background-image:url(\'' +
      img +
      "')\"></div>" +
      '<div class="sqs-related-post-content">' +
      '<h3 class="sqs-related-post-title">' +
      title +
      "</h3>" +
      (date ? '<span class="sqs-related-post-date">' + date + "</span>" : "") +
      catHtml +
      (excerpt ? '<p class="sqs-related-post-excerpt truncate-3-lines">' + excerpt + "</p>" : "") +
        "</div>" +
        "</a>" +
        "</div>"
      );
    }

    // stacked (default)
    return (
      '<div class="swiper-slide">' +
      '<a href="' +
      url +
      '" class="sqs-related-post-card">' +
      '<div class="sqs-related-post-image" style="background-image:url(\'' +
      img +
      "')\"></div>" +
      '<div class="sqs-related-post-content">' +
      '<h3 class="sqs-related-post-title">' +
      title +
      "</h3>" +
      (date ? '<span class="sqs-related-post-date">' + date + "</span>" : "") +
      catHtml +
      (excerpt ? '<p class="sqs-related-post-excerpt truncate-3-lines">' + excerpt + "</p>" : "") +
      "</div>" +
      "</a>" +
      "</div>"
    );
  }

  // ── Dynamic CSS injection ──────────────────────────────────────────────
  function injectStyles() {
    document
      .querySelectorAll("#sqs-related-posts-custom-css")
      .forEach(function (el) { el.remove(); });

    var theme = getThemeColors();

    var customTitleColor =
      window.RelatedPostsConfig &&
      window.RelatedPostsConfig.titleColor !== undefined;

    var css =
      "" +
      // ── Wrapper: padding (not margin) + site background ────────────
      ".sqs-related-posts-wrapper {" +
      "  padding: " + (cfg.wrapperPadding || "60px 4vw") + " !important;" +
      "  margin: 0 !important;" +
      "  background: " +
      theme.wrapperBg +
      " !important;" +
      "}" +
      ".sqs-related-post-image { height: " +
      cfg.imageHeight +
      " !important; border-radius: " +
      cfg.borderRadius +
      " !important; }" +
      ".sqs-related-post-card { border-radius: " +
      cfg.borderRadius +
      " !important; }" +
      ".sqs-related-post-title { font-size: " +
      cfg.titleFontSize +
      " !important; }" +
      ".sqs-related-post-category { padding: " +
      cfg.categoryPadding +
      " !important; border-radius: " +
      cfg.categoryBorderRadius +
      " !important; }";

    // ── Stacked theme-aware overrides ──────────────────────────────
    if (cfg.cardStyle === "stacked") {
      var S = ".sqs-related-posts-wrapper .sqs-related-post-card";
      var C = S + " "; // descendant prefix
      css +=
        "" +
        // Card background + shadow (specificity bump to beat Squarespace)
        S + "{ background: " +
        theme.cardBg +
        " !important; box-shadow: " +
        theme.shadow +
        " !important; }" +
        S + ":hover { box-shadow: " +
        theme.shadowHover +
        " !important; }" +
        // Title – brightest colour (respects user config if set, with
        // contrast guard — if the custom color is on the same pole as
        // cardBg we fall back to auto-detection for readability).
        C + ".sqs-related-post-title { color: " +
        (customTitleColor && isLightColor(cfg.titleColor) !== isLightColor(theme.cardBg)
          ? cfg.titleColor
          : theme.cardTitle) +
        " !important; }" +
        // Body text – same colour family as title, lower opacity
        C + ".sqs-related-post-date { color: " +
        theme.cardTextMuted +
        " !important; }" +
        C + ".sqs-related-post-excerpt { color: " +
        theme.cardTextMuted +
        " !important; }" +
        C + ".sqs-related-post-category {" +
        "  background: " +
        theme.catBg +
        " !important; color: " +
        theme.catText +
        " !important;" +
        "}" +
        // Image: round only top corners so it blends into the content
        C + ".sqs-related-post-image { border-radius: " +
        cfg.borderRadius + " " + cfg.borderRadius + " 0 0 !important; }" +
        // Navigation
        ".sqs-related-posts-slider .swiper-button-next," +
        ".sqs-related-posts-slider .swiper-button-prev { color: " +
        theme.cardTitle +
        " !important; }" +
        ".sqs-related-posts-slider .swiper-pagination-bullet-active { background: " +
        theme.cardTitle +
        " !important; }" +
        ".sqs-related-posts-slider .swiper-pagination-bullet { background: " +
        theme.cardTextMuted +
        " !important; opacity: 0.4 !important; }" +
        // Truncation for long excerpts
        ".sqs-related-post-excerpt.truncate-3-lines {" +
        "  display: -webkit-box !important;" +
        "  -webkit-line-clamp: 3 !important;" +
        "  -webkit-box-orient: vertical !important;" +
        "  overflow: hidden !important;" +
        "}" +
        // Pagination: relative so it sits in-flow below the slider
        ".sqs-related-posts-slider .swiper-pagination {" +
        "  position: relative !important;" +
        "  margin-top: 2vw !important;" +
        "}";
    }

    // ── Overlay-specific — unchanged ───────────────────────────────
    if (cfg.cardStyle === "overlay") {
      css +=
        "" +
        ".sqs-card-overlay {" +
        "  position: relative; overflow: hidden; transform: translateZ(0);" +
        "  background-size: cover; background-position: center;" +
        "  min-height: " +
        cfg.imageHeight +
        " !important;" +
        "  display: flex; flex-direction: column; justify-content: flex-end;" +
        "  color: #fff; text-decoration: none;" +
        "}" +
        ".sqs-card-overlay::after {" +
        "  content: ''; position: absolute; inset: 0;" +
        "  background: rgba(0,0,0,0.3); z-index: 1; border-radius: inherit;" +
        "}" +
        ".sqs-overlay-gradient {" +
        "  position: absolute; inset: 0;" +
        "  background: linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 70%);" +
        "  z-index: 2; border-radius: inherit;" +
        "}" +
        ".sqs-card-overlay .sqs-related-post-content {" +
        "  position: relative; z-index: 3; padding: 1.2rem; color: #fff;" +
        "}" +
        ".sqs-card-overlay .sqs-related-post-title," +
        ".sqs-card-overlay .sqs-related-post-date," +
        ".sqs-card-overlay .sqs-related-post-excerpt {" +
        "  color: #fff !important; text-shadow: 0 1px 3px rgba(0,0,0,0.5);" +
        "}" +
        ".sqs-card-overlay .sqs-related-post-category {" +
        "  background: rgba(255,255,255,0.25); color: #fff;" +
        "}";
    }

    var style = document.createElement("style");
    style.id = "sqs-related-posts-custom-css";
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ── Fetch & render ─────────────────────────────────────────────────────
  async function main() {
    if (!document.body.className.includes("collection-type-blog")) {
      return;
    }
    if (!document.querySelector("#itemPagination")) {
      return;
    }

    var slugs = cfg.blogSlug
      ? Array.isArray(cfg.blogSlug)
        ? cfg.blogSlug.map(function (s) {
            return s.indexOf("/") === 0 ? s : "/" + s;
          })
        : [cfg.blogSlug.indexOf("/") === 0 ? cfg.blogSlug : "/" + cfg.blogSlug]
      : (function () {
          var parts = window.location.pathname.split("/").filter(Boolean);
          parts.pop();
          return ["/" + parts.join("/")];
        })();

    try {
      var posts = await (async function (urls) {
          var results = await Promise.all(
            urls.map(function (u) {
              var full =
                "" +
                window.location.origin +
                u +
                "?format=json-pretty";
              return fetch(full)
                .then(function (r) {
                  return r.json();
                })
                .catch(function (e) {
                  return { items: [] };
                });
            })
          );
          var flat = results.reduce(function (acc, r) {
            // Squarespace returns items at the root: { items: [...] }
            // but also sometimes under collection: { items: [...] }
            var items = r.collection && r.collection.items
              ? r.collection.items
              : r.items || [];
            return acc.concat(items);
          }, []);
          var seen = {};
          return flat.filter(function (item) {
            if (seen[item.id]) return false;
            seen[item.id] = true;
            return true;
          });
        })(slugs);

        function getCurrentPost(all) {
          // window.location.pathname is URL-encoded (e.g. %20 for spaces)
          // while Squarespace JSON fullUrl uses decoded characters.
          // Decode both sides and strip trailing slash for a clean match.
          var cur = decodeURIComponent(window.location.pathname).replace(/\/$/, "");
          for (var i = 0; i < all.length; i++) {
            var fu = decodeURIComponent(all[i].fullUrl || "").replace(/\/$/, "");
            if (fu === cur) return all[i];
          }
          return null;
        }

        var current = getCurrentPost(posts);
        if (!current) {
          return;
        }

        function filterPosts(curr, all) {
          var rest = all.filter(function (p) {
            return p.fullUrl !== curr.fullUrl && p.id !== curr.id;
          });
          if (cfg.mode !== "categories") {
            rest.sort(function (a, b) {
              return new Date(b.publishOn) - new Date(a.publishOn);
            });
            return rest.slice(0, cfg.maxPosts);
          }
          var currCats = normalizeCategories(curr.categories);
          if (!currCats.length) {
            return [];
          }
          rest = rest.filter(function (p) {
            return normalizeCategories(p.categories).some(function (c) {
              return currCats.indexOf(c) !== -1;
            });
          });
          rest.sort(function (a, b) {
            return new Date(b.publishOn) - new Date(a.publishOn);
          });
          return rest.slice(0, cfg.maxPosts);
        }

        var related = filterPosts(current, posts);
        if (!related.length) {
          return;
        }

        var pagination = document.querySelector("#itemPagination");
        if (!pagination) {
          return;
        }

        var existing =
          document.querySelector(".sqs-related-posts-wrapper");
        if (existing) {
          existing.remove();
        }

        var html =
          '<div class="sqs-related-posts-wrapper">' +
          '<h2 class="sqs-related-posts-heading">Related Posts</h2>' +
          '<div class="swiper-container ' +
          SLIDER_SEL.slice(1) +
          '">' +
          '<div class="swiper-wrapper">' +
          related.map(renderCard).join("") +
          "</div>" +
          '<div class="swiper-button-prev"></div>' +
          '<div class="swiper-button-next"></div>' +
          '<div class="swiper-pagination"></div>' +
          "</div>" +
          "</div>";

        pagination.insertAdjacentHTML("beforebegin", html);
        injectStyles();

        // Load Swiper if needed
        await new Promise(function (resolve) {
          if (window.Swiper) return resolve();
          var link = document.createElement("link");
          link.rel = "stylesheet";
          link.href =
            "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";
          document.head.appendChild(link);
          var script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
          script.onload = resolve;
          document.head.appendChild(script);
        });

        new Swiper(SLIDER_SEL, {
          slidesPerView: 1,
          spaceBetween: 30,
          loop: false,
          pagination: { el: ".swiper-pagination", clickable: true },
          navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
          },
          breakpoints: {
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3, spaceBetween: 40 },
          },
        });

        document.body.classList.add("sqs-related-posts-loaded");
      } catch (e) {
        console.error("[Related Posts]", e);
      }
    }

  // ── Bootstrap ──────────────────────────────────────────────────────────
  var bootstrapped = false;
  function onReady() {
    if (bootstrapped) return;
    bootstrapped = true;
    // Squarespace versions fire either mercury:load or squarespace:load
    window.addEventListener("mercury:load", main);
    window.addEventListener("squarespace:load", main);
    main();
  }

  if (window.Squarespace && window.Squarespace.afterLoad) {
    window.Squarespace.afterLoad(onReady);
  } else {
    document.addEventListener("DOMContentLoaded", onReady);
  }
}();
