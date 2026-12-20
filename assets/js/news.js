/* ============================================================================
   The 8:30 AM AI Brief — Zero-Dependency Newspaper Renderer
   Reads data/news/index.json & data/news/YYYY-MM-DD.json
   ============================================================================ */

(function () {
  "use strict";

  var root = document.getElementById("news-root");
  var progressBar = document.getElementById("reading-progress");
  var dialog = document.getElementById("meme-dialog");
  var dialogImg = document.getElementById("meme-dialog-img");
  var dialogTitle = document.getElementById("meme-dialog-title");
  var dialogCaption = document.getElementById("meme-dialog-caption");
  var dialogClose = document.getElementById("meme-dialog-close");

  var state = {
    editions: [],
    current: null,
    category: "All",
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    var s = String(url || "").trim();
    if (/^https?:\/\//i.test(s) || /^assets\//i.test(s)) return s;
    return "#";
  }

  function formatDate(isoDate) {
    var d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  /* Theme & Navigation Sync ----------------------------------------------- */
  function setupChrome() {
    var p = (window.PORTFOLIO && window.PORTFOLIO.profile) || {
      name: "Jignesh Shiyal",
      socials: { github: "https://github.com/jigneshshiyal", linkedin: "https://www.linkedin.com/in/jigneshshiyal" },
    };
    var navBrand = document.getElementById("nav-brand");
    if (navBrand) navBrand.textContent = p.name;

    var footerCopy = document.getElementById("footer-copy");
    if (footerCopy) {
      footerCopy.textContent = "\u00A9 " + new Date().getFullYear() + " " + p.name + " \u00B7 Updated daily at 8:30 AM IST.";
    }
    var footerLinks = document.getElementById("footer-links");
    if (footerLinks && p.socials) {
      footerLinks.innerHTML =
        '<a href="index.html">Home</a>' +
        '<a href="blog.html">Writing</a>' +
        '<a href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>' +
        '<a href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>';
    }

    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        var next = dark ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function (e) {
        if (!localStorage.getItem("theme")) {
          document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
    }

    var menuBtn = document.getElementById("menu-toggle");
    var navMenu = document.getElementById("nav-menu");
    if (menuBtn && navMenu) {
      menuBtn.addEventListener("click", function () {
        var open = navMenu.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    window.addEventListener("scroll", function () {
      if (!progressBar) return;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      progressBar.style.width = pct + "%";
    });
  }

  /* Native Light-Dismiss Dialog + Safari Fallback ------------------------- */
  function setupDialog() {
    if (!dialog) return;
    if (dialogClose) {
      dialogClose.addEventListener("click", function () {
        dialog.close();
      });
    }
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", function (event) {
        if (event.target !== dialog) return;
        var rect = dialog.getBoundingClientRect();
        var inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }
  }

  function openVisualModal(src, title, caption) {
    if (!dialog || !dialogImg) return;
    dialogImg.src = safeUrl(src);
    dialogImg.alt = title || "AI Daily Visual";
    dialogTitle.textContent = title || "Editorial Visual";
    dialogCaption.textContent = caption || "";
    dialog.showModal();
  }

  /* Render Newspaper Edition ---------------------------------------------- */
  function renderEdition() {
    var ed = state.current;
    if (!ed || !root) return;

    var stories = ed.stories || [];
    var cats = ["All"];
    stories.forEach(function (s) {
      if (s.category && cats.indexOf(s.category) === -1) cats.push(s.category);
    });

    var filtered = stories.filter(function (s) {
      return state.category === "All" || s.category === state.category;
    });

    var panic = Math.min(10, Math.max(1, Number(ed.panic_level || 7)));
    var archiveOptions = (state.editions || [])
      .map(function (item) {
        var sel = item.date === ed.date ? " selected" : "";
        return (
          '<option value="' + escapeHtml(item.date) + '"' + sel + ">" +
          "Issue #" + escapeHtml(item.issue_num) + " \u00B7 " + escapeHtml(item.date) +
          "</option>"
        );
      })
      .join("");

    var lead = ed.lead_story || {};
    var meme = ed.meme_of_the_day || {};
    var leadCitations = (lead.citations || [])
      .map(function (c) {
        return (
          '<a class="citation-pill" href="' + escapeHtml(safeUrl(c.url)) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(c.source) + " \u2197</a>"
        );
      })
      .join("");

    var tldrHtml = (ed.brain_download || [])
      .map(function (item, idx) {
        return (
          '<div class="tldr-item">' +
          '<span class="tldr-num">0' + (idx + 1) + " / TL;DR</span>" +
          "<p>" + escapeHtml(item) + "</p>" +
          "</div>"
        );
      })
      .join("");

    var filterHtml = cats
      .map(function (cat) {
        var pressed = cat === state.category ? "true" : "false";
        return (
          '<button type="button" class="news-filter-btn" data-cat="' +
          escapeHtml(cat) +
          '" aria-pressed="' +
          pressed +
          '">' +
          escapeHtml(cat) +
          "</button>"
        );
      })
      .join("");

    var storiesHtml = filtered
      .map(function (st, idx) {
        var cites = (st.citations || [])
          .map(function (c) {
            return (
              '<a class="citation-pill" href="' + escapeHtml(safeUrl(c.url)) + '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(c.source) + (c.points ? " \u00B7 " + escapeHtml(c.points) : "") + " \u2197</a>"
            );
          })
          .join("");
        var imgBlock = st.image
          ? '<button type="button" class="story-thumb-btn" data-modal-img="' +
            escapeHtml(st.image) +
            '" data-modal-title="' +
            escapeHtml(st.title) +
            '" data-modal-caption="' +
            escapeHtml(st.funny_take || "") +
            '"><img src="' +
            escapeHtml(safeUrl(st.image)) +
            '" alt="' +
            escapeHtml(st.title) +
            '" loading="lazy"></button>'
          : "";

        return (
          '<article class="story-card">' +
          '<div class="story-top">' +
          '<span class="story-cat">' + escapeHtml(st.category || "AI Tech") + "</span>" +
          '<span class="news-mono">#' + (idx + 1) + " \u00B7 " + escapeHtml(st.read_time || "45s") + "</span>" +
          "</div>" +
          '<h3 class="story-title">' + escapeHtml(st.title) + "</h3>" +
          imgBlock +
          '<p class="story-eli5">' + escapeHtml(st.eli5) + "</p>" +
          '<p class="story-funny">\u201C' + escapeHtml(st.funny_take) + "\u201D</p>" +
          '<div class="citation-pills">' + cites + "</div>" +
          "</article>"
        );
      })
      .join("");

    var streetFightHtml = (ed.street_fight || [])
      .map(function (q) {
        return (
          '<figure class="dev-quote">' +
          "<blockquote>\u201C" + escapeHtml(q.quote) + "\u201D</blockquote>" +
          "<footer><span>" + escapeHtml(q.community) + "</span>" +
          '<a href="' + escapeHtml(safeUrl(q.url)) + '" target="_blank" rel="noopener noreferrer">Thread \u2197</a></footer>' +
          "</figure>"
        );
      })
      .join("");

    var tool = ed.tool_of_the_day || {};
    var receiptsHtml = (ed.citations || [])
      .map(function (c) {
        return (
          "<li><strong>[" + escapeHtml(c.source) + "]</strong> " +
          '<a href="' + escapeHtml(safeUrl(c.url)) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(c.title) + "</a></li>"
        );
      })
      .join("");

    root.innerHTML =
      '<section class="newspaper-masthead">' +
      '  <div class="masthead-meta-row">' +
      '    <div class="masthead-badges">' +
      '      <span class="edition-pill"><span class="live-pulse" aria-hidden="true"></span>8:30 AM IST DAILY</span>' +
      '      <span class="news-mono">ISSUE #' + escapeHtml(ed.issue_num || 1) + " \u00B7 " + escapeHtml(formatDate(ed.date)) + "</span>" +
      '      <span class="panic-pill">SHIPPING HYPE ' + panic + "/10</span>" +
      "    </div>" +
      '    <div class="archive-controls">' +
      '      <label for="edition-select" class="news-mono">Archive:</label>' +
      '      <select id="edition-select" class="archive-select">' + archiveOptions + "</select>" +
      "    </div>" +
      "  </div>" +
      '  <div class="masthead-title-row">' +
      "    <div>" +
      '      <h1 class="masthead-title">The 8:30 AM AI Brief</h1>' +
      '      <p class="masthead-tagline">' + escapeHtml(ed.subhead || "Zero hype, maximum caffeine: strictly technical AI breakthroughs translated into plain English, sharp humor, memes, and receipts.") + "</p>" +
      "    </div>" +
      '    <div class="panic-gauge" aria-label="Daily Builder Hype Meter">' +
      '      <div class="panic-gauge-top"><span>BUILDER HYPE METER</span><strong>' + panic + " / 10</strong></div>" +
      '      <div class="panic-bar-track"><div class="panic-bar-fill" style="width:' + panic * 10 + '%"></div></div>' +
      '      <p class="panic-caption">' + escapeHtml(ed.panic_label || "Fresh tech drops & open-source toys for your morning coffee.") + "</p>" +
      "    </div>" +
      "  </div>" +
      "</section>" +

      '<section class="front-page-grid" aria-label="Lead Story and Meme of the Morning">' +
      '  <article class="lead-story-card">' +
      '    <span class="lead-kicker">LEAD TECH DROP \u00B7 ' + escapeHtml(lead.category || "FRONT PAGE") + "</span>" +
      '    <h2 class="lead-headline">' + escapeHtml(lead.title || ed.headline) + "</h2>" +
      '    <p class="lead-summary">' + escapeHtml(lead.eli5 || "") + "</p>" +
      '    <div class="why-scary-box">' +
      '      <span class="why-scary-label">Why Builders Care</span>' +
      "      <p>" + escapeHtml(lead.why_it_matters || "") + "</p>" +
      "    </div>" +
      '    <div class="citation-pills">' + leadCitations + "</div>" +
      "  </article>" +
      '  <aside class="meme-card">' +
      '    <div class="meme-card-header">' +
      '      <span class="lead-kicker" style="margin:0">MEME OF THE MORNING</span>' +
      '      <span class="news-mono">Click to zoom</span>' +
      "    </div>" +
      '    <button type="button" class="meme-frame-btn" data-modal-img="' +
             escapeHtml(meme.image || "") +
             '" data-modal-title="' + escapeHtml(meme.title || "Meme of the Morning") +
             '" data-modal-caption="' + escapeHtml(meme.caption || "") + '">' +
      '      <img src="' + escapeHtml(safeUrl(meme.image || "")) + '" alt="' + escapeHtml(meme.title || "Daily AI Meme") + '" fetchpriority="high">' +
      "    </button>" +
      '    <p class="meme-caption">' + escapeHtml(meme.caption || "") + "</p>" +
      '    <p class="meme-subcaption">' + escapeHtml(meme.punchline || "") + "</p>" +
      "  </aside>" +
      "</section>" +

      '<section class="tldr-strip" aria-label="30-Second Brain Download">' +
      '  <div class="section-kicker-row">' +
      '    <h2 class="section-kicker-title">30-Second Brain Download</h2>' +
      '    <span class="news-mono">Everything you need before standup</span>' +
      "  </div>" +
      '  <div class="tldr-grid">' + tldrHtml + "</div>" +
      "</section>" +

      '<section aria-label="Tech Drops">' +
      '  <div class="section-kicker-row">' +
      '    <h2 class="section-kicker-title">Today\u2019s Tech Drops (No Fluff, All Receipts)</h2>' +
      '    <span class="news-mono">' + filtered.length + " stories</span>" +
      "  </div>" +
      '  <div class="news-filter-bar" role="group" aria-label="Filter stories by category">' + filterHtml + "</div>" +
      '  <div class="stories-grid">' + storiesHtml + "</div>" +
      "</section>" +

      '<section class="lower-split">' +
      '  <div class="street-fight-card">' +
      '    <div class="section-kicker-row">' +
      '      <h2 class="section-kicker-title">Reddit &amp; HN Street Fight</h2>' +
      '      <span class="news-mono">Peak dev sentiment</span>' +
      "    </div>" +
      '    <div class="quote-list">' + streetFightHtml + "</div>" +
      "  </div>" +
      '  <div class="tool-card">' +
      '    <span class="lead-kicker">REPO / TOOL WORTH STEALING</span>' +
      '    <h2 class="tool-name">' + escapeHtml(tool.name || "Featured Open-Source Tool") + "</h2>" +
      '    <p class="tool-desc">' + escapeHtml(tool.why || "") + "</p>" +
      '    <a class="btn btn-primary" href="' + escapeHtml(safeUrl(tool.url)) + '" target="_blank" rel="noopener noreferrer">Open Repo / Link \u2197</a>' +
      "  </div>" +
      "</section>" +

      '<section class="receipts-card" aria-label="Verified Citations">' +
      '  <div class="section-kicker-row">' +
      '    <h2 class="section-kicker-title">Receipts &amp; Verified Citations</h2>' +
      '    <span class="news-mono">100% real tech sources</span>' +
      "  </div>" +
      '  <ol class="receipts-list">' + receiptsHtml + "</ol>" +
      "</section>";

    bindEvents();
  }

  function bindEvents() {
    var sel = document.getElementById("edition-select");
    if (sel) {
      sel.addEventListener("change", function () {
        loadEdition(sel.value);
      });
    }
    root.querySelectorAll(".news-filter-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-cat") || "All";
        renderEdition();
      });
    });
    root.querySelectorAll("[data-modal-img]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openVisualModal(
          btn.getAttribute("data-modal-img"),
          btn.getAttribute("data-modal-title"),
          btn.getAttribute("data-modal-caption")
        );
      });
    });
  }

  function loadEdition(dateStr) {
    fetch("data/news/" + encodeURIComponent(dateStr) + ".json?v=" + Date.now())
      .then(function (r) {
        if (!r.ok) throw new Error("Edition not found");
        return r.json();
      })
      .then(function (ed) {
        state.current = ed;
        state.category = "All";
        renderEdition();
        if (window.history && window.history.replaceState) {
          var url = new URL(window.location.href);
          url.searchParams.set("date", ed.date);
          window.history.replaceState({}, "", url.toString());
        }
      })
      .catch(function (err) {
        root.innerHTML =
          '<div class="receipts-card"><h2>Could not load edition</h2><p class="news-mono">' +
          escapeHtml(err.message) +
          "</p></div>";
      });
  }

  function boot() {
    setupChrome();
    setupDialog();
    fetch("data/news/index.json?v=" + Date.now())
      .then(function (r) {
        if (!r.ok) throw new Error("No editions published yet.");
        return r.json();
      })
      .then(function (idx) {
        state.editions = idx.editions || [];
        if (!state.editions.length) throw new Error("No editions published yet.");
        var params = new URLSearchParams(window.location.search);
        var requested = params.get("date");
        var chosen = state.editions[0].date;
        if (requested && state.editions.some(function (e) { return e.date === requested; })) {
          chosen = requested;
        }
        loadEdition(chosen);
      })
      .catch(function (err) {
        root.innerHTML =
          '<div class="receipts-card"><h2>The 8:30 AM AI Brief is warming up</h2><p>' +
          escapeHtml(err.message) +
          "</p></div>";
      });
  }

  boot();
})();
