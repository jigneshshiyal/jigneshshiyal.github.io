/* ============================================================================
   Daily News — Clean Normal Newspaper + Dedicated Reddit & Subreddits + Calendar
   Reads data/news/index.json & data/news/YYYY-MM-DD.json (zero dependencies)
   ============================================================================ */

(function () {
  "use strict";

  var root = document.getElementById("news-root");
  var progressBar = document.getElementById("reading-progress");
  var calDialog = document.getElementById("calendar-dialog");
  var calWidget = document.getElementById("calendar-widget");
  var calClose = document.getElementById("calendar-dialog-close");

  var state = {
    editions: [],
    editionMap: {},
    current: null,
    activeCategory: "All",
    activeSubreddit: "All",
    calYear: 2026,
    calMonth: 11,
  };

  function esc(str) {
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

  function formatFullDate(isoDate) {
    var d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function formatShortDate(isoDate) {
    var d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function setupChrome() {
    var p = (window.PORTFOLIO && window.PORTFOLIO.profile) || {
      name: "Jignesh Shiyal",
      socials: { github: "https://github.com/jigneshshiyal", linkedin: "https://www.linkedin.com/in/jigneshshiyal" },
    };
    var navBrand = document.getElementById("nav-brand");
    if (navBrand) navBrand.textContent = p.name;

    var footerCopy = document.getElementById("footer-copy");
    if (footerCopy) {
      footerCopy.textContent = "\u00A9 " + new Date().getFullYear() + " " + p.name + " \u00B7 Daily News updated every morning at 8:30 AM IST.";
    }
    var footerLinks = document.getElementById("footer-links");
    if (footerLinks && p.socials) {
      footerLinks.innerHTML =
        '<a href="index.html">Home</a>' +
        '<a href="blog.html">Writing</a>' +
        '<a href="' + esc(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>' +
        '<a href="' + esc(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>';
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
      if (mq.addEventListener) {
        mq.addEventListener("change", function (e) {
          if (!localStorage.getItem("theme")) {
            document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
          }
        });
      }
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
      progressBar.style.width = (h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0) + "%";
    });
  }

  function setupCalendarDialog() {
    if (!calDialog) return;
    if (calClose) {
      calClose.addEventListener("click", function () { calDialog.close(); });
    }
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      calDialog.addEventListener("click", function (event) {
        if (event.target !== calDialog) return;
        var r = calDialog.getBoundingClientRect();
        var inside = r.top <= event.clientY && event.clientY <= r.top + r.height && r.left <= event.clientX && event.clientX <= r.left + r.width;
        if (!inside) calDialog.close();
      });
    }
  }

  function renderCalendar() {
    if (!calWidget) return;
    var y = state.calYear;
    var m = state.calMonth;
    var firstDay = new Date(y, m, 1).getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var monthTitle = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    var curDate = state.current ? state.current.date : "";

    var cells = [];
    for (var pad = 0; pad < firstDay; pad++) {
      cells.push('<span class="cal-day" aria-hidden="true"></span>');
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var mm = String(m + 1).padStart(2, "0");
      var dd = String(day).padStart(2, "0");
      var iso = y + "-" + mm + "-" + dd;
      var hasEd = Boolean(state.editionMap[iso]);
      var isSel = iso === curDate;
      var cls = "cal-day" + (hasEd ? " has-edition" : "") + (isSel ? " is-selected" : "");
      var title = hasEd ? state.editionMap[iso].headline : "No edition on " + iso;
      cells.push(
        '<button type="button" class="' + cls + '" data-cal-date="' + iso + '" title="' + esc(title) + '"' + (hasEd ? "" : " disabled") + ">" +
          day +
        "</button>"
      );
    }

    calWidget.innerHTML =
      '<div class="calendar-shell">' +
      '  <div class="cal-header">' +
      '    <button type="button" class="icon-btn" id="cal-prev" aria-label="Previous month">&larr;</button>' +
      '    <span class="cal-month-label">' + esc(monthTitle) + "</span>" +
      '    <button type="button" class="icon-btn" id="cal-next" aria-label="Next month">&rarr;</button>' +
      "  </div>" +
      '  <div class="cal-weekdays" aria-hidden="true"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>' +
      '  <div class="cal-days">' + cells.join("") + "</div>" +
      '  <div class="cal-legend"><span>Click any highlighted date to read that day\u2019s paper</span><span class="news-mono">' + state.editions.length + " issues</span></div>" +
      "</div>";

    document.getElementById("cal-prev").addEventListener("click", function () {
      state.calMonth -= 1;
      if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
      renderCalendar();
    });
    document.getElementById("cal-next").addEventListener("click", function () {
      state.calMonth += 1;
      if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
      renderCalendar();
    });
    calWidget.querySelectorAll("[data-cal-date]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var iso = btn.getAttribute("data-cal-date");
        if (calDialog && calDialog.open) calDialog.close();
        loadEdition(iso);
      });
    });
  }

  function renderEdition() {
    var ed = state.current;
    if (!ed || !root) return;

    var lead = ed.lead_article || ed.lead_story || {};
    var allArticles = ed.articles || ed.stories || [];
    var allReddit = ed.reddit_posts || [];
    var papers = ed.papers || [];

    // Categories for main news
    var cats = ["All"];
    allArticles.forEach(function (a) {
      if (a.category && cats.indexOf(a.category) === -1) cats.push(a.category);
    });
    var visibleArticles = allArticles.filter(function (a) {
      return state.activeCategory === "All" || a.category === state.activeCategory;
    });

    // Subreddits list for dedicated Reddit section
    var subs = ["All"];
    allReddit.forEach(function (r) {
      if (r.subreddit && subs.indexOf(r.subreddit) === -1) subs.push(r.subreddit);
    });
    var visibleReddit = allReddit.filter(function (r) {
      return state.activeSubreddit === "All" || r.subreddit === state.activeSubreddit;
    });

    var leadImgHtml = lead.image
      ? '<a class="lead-photo-link" href="' + esc(safeUrl(lead.url)) + '" target="_blank" rel="noopener noreferrer">' +
        '<img src="' + esc(safeUrl(lead.image)) + '" alt="' + esc(lead.title) + '" fetchpriority="high" onerror="this.closest(\'.lead-photo-link\').remove();document.querySelector(\'.lead-feature\').classList.add(\'no-photo\');">' +
        "</a>"
      : "";

    var catPillsHtml = cats.length > 2
      ? '<div class="section-filter-pills" role="group" aria-label="Filter stories by category">' +
        cats.map(function (c) {
          return '<button type="button" class="pill-btn" data-news-cat="' + esc(c) + '" aria-pressed="' + (c === state.activeCategory ? "true" : "false") + '">' + esc(c) + "</button>";
        }).join("") +
        "</div>"
      : "";

    var articlesHtml = visibleArticles.map(function (a) {
      var href = a.url || (a.citations && a.citations[0] && a.citations[0].url) || "#";
      var source = a.source || "Source";
      var summary = (a.summary || a.eli5 || "").trim();
      var photo = a.image
        ? '<a class="news-row-photo" href="' + esc(safeUrl(href)) + '" target="_blank" rel="noopener noreferrer">' +
          '<img src="' + esc(safeUrl(a.image)) + '" alt="' + esc(a.title) + '" loading="lazy" onerror="this.closest(\'.news-row-photo\').remove();this.closest(\'.news-row\').classList.add(\'no-photo\');">' +
          "</a>"
        : "";

      return (
        '<article class="news-row ' + (a.image ? "" : "no-photo") + '">' +
        '  <div class="news-row-content">' +
        '    <div class="story-meta"><span class="story-meta-cat">' + esc(a.category || "Tech") + '</span><span>&middot;</span><span>' + esc(source) + "</span></div>" +
        '    <h3 class="article-title"><a href="' + esc(safeUrl(href)) + '" target="_blank" rel="noopener noreferrer">' + esc(a.title) + "</a></h3>" +
        '    <p class="article-summary">' + esc(summary) + "</p>" +
        '    <a class="read-source-link" href="' + esc(safeUrl(href)) + '" target="_blank" rel="noopener noreferrer">Read full article (' + esc(source) + ") &#8599;</a>" +
        "  </div>" +
        photo +
        "</article>"
      );
    }).join("");

    // Dedicated Reddit & Subreddits Section
    var subPillsHtml = subs.map(function (s) {
      var label = s === "All" ? "All Subreddits (" + allReddit.length + ")" : s;
      return '<button type="button" class="pill-btn" data-sub-filter="' + esc(s) + '" aria-pressed="' + (s === state.activeSubreddit ? "true" : "false") + '">' + esc(label) + "</button>";
    }).join("");

    var redditRowsHtml = visibleReddit.map(function (r) {
      var photo = r.image
        ? '<a class="news-row-photo" href="' + esc(safeUrl(r.url)) + '" target="_blank" rel="noopener noreferrer">' +
          '<img src="' + esc(safeUrl(r.image)) + '" alt="' + esc(r.title) + '" loading="lazy" onerror="this.closest(\'.news-row-photo\').remove();this.closest(\'.news-row\').classList.add(\'no-photo\');">' +
          "</a>"
        : "";
      var subUrl = r.subreddit_url || ("https://www.reddit.com/" + r.subreddit + "/");
      return (
        '<article class="news-row ' + (r.image ? "" : "no-photo") + '">' +
        '  <div class="news-row-content">' +
        '    <div class="story-meta"><a class="subreddit-tag" href="' + esc(safeUrl(subUrl)) + '" target="_blank" rel="noopener noreferrer">' + esc(r.subreddit) + "</a><span>&middot;</span><span>Reddit Community</span></div>" +
        '    <h3 class="article-title"><a href="' + esc(safeUrl(r.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + "</a></h3>" +
        '    <p class="article-summary">' + esc(r.summary || "") + "</p>" +
        '    <div class="paper-links">' +
        '      <a class="read-source-link" href="' + esc(safeUrl(r.url)) + '" target="_blank" rel="noopener noreferrer">Open Thread / Story &#8599;</a>' +
        '      <a class="read-source-link muted-link" href="' + esc(safeUrl(subUrl)) + '" target="_blank" rel="noopener noreferrer">Visit ' + esc(r.subreddit) + " &#8599;</a>" +
        "    </div>" +
        "  </div>" +
        photo +
        "</article>"
      );
    }).join("");

    var redditSectionHtml = allReddit.length
      ? '<section id="reddit-section" class="reddit-section" aria-label="Reddit and Subreddits">' +
        '  <div class="section-bar">' +
        '    <h2>Reddit &amp; Subreddits</h2>' +
        '    <span class="news-mono">' + visibleReddit.length + " discussions across " + (subs.length - 1) + " subreddits</span>" +
        "  </div>" +
        '  <div class="section-filter-pills" role="group" aria-label="Filter by subreddit">' + subPillsHtml + "</div>" +
        redditRowsHtml +
        "</section>"
      : "";

    var papersHtml = papers.length
      ? '<section id="papers-section" class="papers-list-section" aria-label="Research Papers">' +
        '  <div class="section-bar"><h2>Research Papers</h2><span class="news-mono">' + papers.length + " papers · Plain English</span></div>" +
        papers.map(function (p) {
          var pPhoto = p.image
            ? '<a class="news-row-photo" href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer">' +
              '<img src="' + esc(safeUrl(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy" onerror="this.closest(\'.news-row-photo\').remove();this.closest(\'.news-row\').classList.add(\'no-photo\');">' +
              "</a>"
            : "";
          return (
            '<article class="news-row ' + (p.image ? "" : "no-photo") + '">' +
            '  <div class="news-row-content">' +
            '    <div class="story-meta"><span class="story-meta-cat">Paper</span><span>&middot;</span><span>' + esc(p.source || "Research") + "</span></div>" +
            '    <h3 class="article-title"><a href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(p.title) + "</a></h3>" +
            '    <p class="article-summary">' + esc((p.plain_english || p.summary || "").trim()) + "</p>" +
            '    <div class="paper-links">' +
            '      <a class="read-source-link" href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer">Read Paper &#8599;</a>' +
                   (p.arxiv_url && p.arxiv_url !== p.url ? '<a class="read-source-link muted-link" href="' + esc(safeUrl(p.arxiv_url)) + '" target="_blank" rel="noopener noreferrer">arXiv &#8599;</a>' : "") +
            "    </div>" +
            "  </div>" +
            pPhoto +
            "</article>"
          );
        }).join("") +
        "</section>"
      : "";

    root.innerHTML =
      '<section class="paper-masthead">' +
      '  <div class="masthead-bar">' +
      '    <div class="masthead-dateline">' +
      '      <span>' + esc(formatFullDate(ed.date)) + "</span>" +
      '      <span class="masthead-sep">&middot;</span>' +
      '      <span>Edition #' + esc(ed.issue_num || 1) + "</span>" +
      '      <span class="masthead-sep">&middot;</span>' +
      '      <span>' + (1 + allArticles.length + allReddit.length + papers.length) + " items</span>" +
      "    </div>" +
      '    <button type="button" class="calendar-trigger" id="open-calendar-btn">' +
      '      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
      '      <span>' + esc(formatShortDate(ed.date)) + " &middot; Calendar</span>" +
      "    </button>" +
      "  </div>" +
      '  <div class="masthead-center">' +
      '    <h1 class="masthead-name">Daily News</h1>' +
      '    <p class="masthead-deck">Technology, products, Reddit communities, and research papers — summarized simply every morning at 8:30 AM IST.</p>' +
      "  </div>" +
      '  <nav class="section-jump-bar" aria-label="Newspaper sections">' +
      '    <a href="#top-story">Top Story</a>' +
      '    <a href="#latest-stories">Latest News (' + allArticles.length + ")</a>" +
           (allReddit.length ? '<a href="#reddit-section">Reddit &amp; Subreddits (' + allReddit.length + ")</a>" : "") +
           (papers.length ? '<a href="#papers-section">Research Papers (' + papers.length + ")</a>" : "") +
      "  </nav>" +
      "</section>" +

      '<section id="top-story" class="lead-feature ' + (lead.image ? "" : "no-photo") + '" aria-label="Top story">' +
      leadImgHtml +
      '  <div>' +
      '    <div class="story-meta"><span class="story-meta-cat">Top Story &middot; ' + esc(lead.category || "Tech") + '</span><span>&middot;</span><span>' + esc(lead.source || "Source") + "</span></div>" +
      '    <h2 class="lead-title"><a href="' + esc(safeUrl(lead.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(lead.title || ed.headline) + "</a></h2>" +
      '    <p class="lead-summary">' + esc((lead.summary || lead.eli5 || "").trim()) + "</p>" +
      '    <a class="read-source-link" href="' + esc(safeUrl(lead.url)) + '" target="_blank" rel="noopener noreferrer">Read full article (' + esc(lead.source || "source") + ") &#8599;</a>" +
      "  </div>" +
      "</section>" +

      '<section id="latest-stories" class="news-list-section" aria-label="Latest news">' +
      '  <div class="section-bar"><h2>Latest Tech &amp; Product News</h2><span class="news-mono">' + visibleArticles.length + " articles</span></div>" +
      catPillsHtml +
      articlesHtml +
      "</section>" +

      redditSectionHtml +
      papersHtml;

    var calBtn = document.getElementById("open-calendar-btn");
    if (calBtn && calDialog) {
      calBtn.addEventListener("click", function () {
        var parts = (ed.date || "").split("-");
        if (parts.length === 3) {
          state.calYear = Number(parts[0]);
          state.calMonth = Number(parts[1]) - 1;
        }
        renderCalendar();
        calDialog.showModal();
      });
    }

    root.querySelectorAll("[data-news-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeCategory = btn.getAttribute("data-news-cat") || "All";
        renderEdition();
      });
    });

    root.querySelectorAll("[data-sub-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeSubreddit = btn.getAttribute("data-sub-filter") || "All";
        renderEdition();
        var sec = document.getElementById("reddit-section");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function loadEdition(dateStr) {
    fetch("data/news/" + encodeURIComponent(dateStr) + ".json?v=" + Date.now())
      .then(function (r) {
        if (!r.ok) throw new Error("Edition not found for " + dateStr);
        return r.json();
      })
      .then(function (ed) {
        state.current = ed;
        state.activeCategory = "All";
        state.activeSubreddit = "All";
        renderEdition();
        if (window.history && window.history.replaceState) {
          var url = new URL(window.location.href);
          url.searchParams.set("date", ed.date);
          window.history.replaceState({}, "", url.toString());
        }
      })
      .catch(function (err) {
        root.innerHTML = '<div class="papers-section"><h2>Edition unavailable</h2><p class="news-mono">' + esc(err.message) + "</p></div>";
      });
  }

  function boot() {
    setupChrome();
    setupCalendarDialog();
    fetch("data/news/index.json?v=" + Date.now())
      .then(function (r) {
        if (!r.ok) throw new Error("No editions published yet.");
        return r.json();
      })
      .then(function (idx) {
        state.editions = idx.editions || [];
        state.editionMap = {};
        state.editions.forEach(function (e) { state.editionMap[e.date] = e; });
        if (!state.editions.length) throw new Error("No editions published yet.");
        var params = new URLSearchParams(window.location.search);
        var req = params.get("date");
        var chosen = req && state.editionMap[req] ? req : state.editions[0].date;
        loadEdition(chosen);
      })
      .catch(function (err) {
        root.innerHTML = '<div class="papers-section"><h2>Daily News</h2><p>' + esc(err.message) + "</p></div>";
      });
  }

  boot();
})();
