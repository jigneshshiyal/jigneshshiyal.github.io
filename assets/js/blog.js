/* ============================================================================
   Editorial Blog Index & Zero-Dependency Markdown Reader
   Features: search, tag filter, reading progress, sticky TOC, copyable code,
             tables/images, instant client-side navigation & post caching
   ============================================================================ */

(function () {
  "use strict";

  var data = window.PORTFOLIO;
  if (!data) return;

  var p = data.profile;
  var posts = data.posts || [];
  var root = document.getElementById("blog-root");
  var progressBar = document.getElementById("reading-progress");

  var postCache = {};
  var searchQuery = "";
  var activeTag = "All";
  var cleanupScrollHandlers = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text) {
    return String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function formatDate(isoDate) {
    var d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function estimateReadTime(md) {
    var words = md.replace(/```[\s\S]*?```/g, " ").trim().split(/\s+/).filter(Boolean).length;
    var mins = Math.max(1, Math.round(words / 200));
    return mins + " min read";
  }

  function fetchPostMarkdown(slug) {
    if (postCache[slug]) return Promise.resolve(postCache[slug]);
    return fetch("posts/" + encodeURIComponent(slug) + ".md")
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load article");
        return res.text();
      })
      .then(function (md) {
        postCache[slug] = md;
        return md;
      });
  }

  /* Rich Zero-Dependency Markdown -> HTML Parser ---------------------------- */
  function renderInline(text) {
    var out = escapeHtml(text);
    // Inline code (protect contents from bold/italic transforms)
    var codeSpans = [];
    out = out.replace(/`([^`]+)`/g, function (_, code) {
      var idx = codeSpans.length;
      codeSpans.push("<code>" + code + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });
    // Links [label](url)
    out = out.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>'
    );
    // Strikethrough ~~text~~
    out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    // Bold **text**
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic *text*
    out = out.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    // Restore inline code
    out = out.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
      return codeSpans[Number(idx)];
    });
    return out;
  }

  function parseMarkdown(md) {
    var lines = md.replace(/\r\n/g, "\n").split("\n");
    var html = [];
    var headings = [];
    var usedIds = {};
    var i = 0;

    function uniqueId(base) {
      var id = slugify(base) || "section";
      if (!usedIds[id]) {
        usedIds[id] = 1;
        return id;
      }
      usedIds[id]++;
      return id + "-" + usedIds[id];
    }

    while (i < lines.length) {
      var line = lines[i];

      if (/^\s*$/.test(line)) {
        i++;
        continue;
      }

      // Fenced code block ```lang
      var fenceMatch = line.match(/^```(\w*)\s*$/);
      if (fenceMatch) {
        var lang = fenceMatch[1] || "code";
        var codeLines = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          codeLines.push(escapeHtml(lines[i]));
          i++;
        }
        i++;
        html.push(
          '<div class="code-block">' +
            '<div class="code-block-bar">' +
            "<span>" + escapeHtml(lang) + "</span>" +
            '<button type="button" class="copy-code-btn">Copy</button>' +
            "</div>" +
            "<pre><code>" + codeLines.join("\n") + "</code></pre>" +
          "</div>"
        );
        continue;
      }

      // Headings
      var headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
      if (headingMatch) {
        var level = headingMatch[1].length;
        var rawTitle = headingMatch[2].trim();
        var id = uniqueId(rawTitle);
        if (level === 2) {
          headings.push({ id: id, text: rawTitle });
        }
        var anchor = level >= 2 ? '<a class="heading-anchor" href="#' + id + '" aria-label="Link to section">#</a>' : "";
        html.push("<h" + level + ' id="' + id + '">' + renderInline(rawTitle) + anchor + "</h" + level + ">");
        i++;
        continue;
      }

      // Standalone image ![alt](src)
      var imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (imgMatch) {
        var alt = escapeHtml(imgMatch[1]);
        var src = escapeHtml(imgMatch[2]);
        html.push(
          "<figure>" +
            '<img src="' + src + '" alt="' + alt + '" loading="lazy" decoding="async">' +
            (alt ? "<figcaption>" + alt + "</figcaption>" : "") +
          "</figure>"
        );
        i++;
        continue;
      }

      // Markdown table
      if (
        /^\|.*\|$/.test(line.trim()) &&
        i + 1 < lines.length &&
        /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
      ) {
        var parseRow = function (rowStr) {
          return rowStr
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map(function (c) {
              return c.trim();
            });
        };
        var headers = parseRow(line);
        i += 2; // skip header + separator
        var rowsHtml = [];
        while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
          var cells = parseRow(lines[i]);
          rowsHtml.push(
            "<tr>" +
              cells
                .map(function (cell) {
                  return "<td>" + renderInline(cell) + "</td>";
                })
                .join("") +
            "</tr>"
          );
          i++;
        }
        html.push(
          "<table><thead><tr>" +
            headers
              .map(function (h) {
                return "<th>" + renderInline(h) + "</th>";
              })
              .join("") +
          "</tr></thead><tbody>" +
            rowsHtml.join("") +
          "</tbody></table>"
        );
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(line.trim())) {
        html.push("<hr>");
        i++;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        var quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(renderInline(lines[i].replace(/^>\s?/, "")));
          i++;
        }
        html.push("<blockquote><p>" + quoteLines.join("<br>") + "</p></blockquote>");
        continue;
      }

      // Unordered list (supports nested bullets)
      if (/^-\s+/.test(line)) {
        var ulHtml = ["<ul>"];
        while (i < lines.length && /^(\s*)-\s+/.test(lines[i])) {
          var itemMatch = lines[i].match(/^(\s*)-\s+(.*)$/);
          var indent = itemMatch[1].length;
          var content = renderInline(itemMatch[2]);
          if (indent === 0) {
            ulHtml.push("<li>" + content);
            i++;
            if (i < lines.length && /^\s+-\s+/.test(lines[i])) {
              ulHtml.push("<ul>");
              while (i < lines.length && /^\s+-\s+/.test(lines[i])) {
                var sub = lines[i].match(/^\s+-\s+(.*)$/)[1];
                ulHtml.push("<li>" + renderInline(sub) + "</li>");
                i++;
              }
              ulHtml.push("</ul>");
            }
            ulHtml.push("</li>");
          } else {
            ulHtml.push("<li>" + content + "</li>");
            i++;
          }
        }
        ulHtml.push("</ul>");
        html.push(ulHtml.join(""));
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        var olHtml = ["<ol>"];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          olHtml.push("<li>" + renderInline(lines[i].replace(/^\d+\.\s+/, "")) + "</li>");
          i++;
        }
        olHtml.push("</ol>");
        html.push(olHtml.join(""));
        continue;
      }

      // Paragraph (always consume at least one line to prevent stalls)
      var paraLines = [];
      while (
        i < lines.length &&
        !/^\s*$/.test(lines[i]) &&
        (paraLines.length === 0 ||
          !/^(#{1,4}\s+|```|---+$|>\s?|-\s+|\d+\.\s+|!\[|\|.*\|$)/.test(lines[i].trim()))
      ) {
        paraLines.push(renderInline(lines[i]));
        i++;
      }
      html.push("<p>" + paraLines.join(" ") + "</p>");
    }

    return { html: html.join("\n"), headings: headings };
  }

  /* Navigation Helper (instant SPA transitions) ----------------------------- */
  function navigateTo(slug) {
    var nextUrl = slug ? "blog.html?post=" + encodeURIComponent(slug) : "blog.html";
    if (window.history && window.history.pushState) {
      window.history.pushState({ slug: slug || null }, "", nextUrl);
      route();
    } else {
      window.location.href = nextUrl;
    }
  }

  function resetReaderChrome() {
    if (cleanupScrollHandlers) {
      cleanupScrollHandlers();
      cleanupScrollHandlers = null;
    }
    if (progressBar) {
      progressBar.classList.remove("is-active");
      progressBar.style.width = "0";
    }
  }

  /* Blog Index View (with Search + Tag Filter) ------------------------------ */
  function getAllTags() {
    var tags = ["All"];
    posts.forEach(function (post) {
      (post.tags || []).forEach(function (t) {
        if (tags.indexOf(t) === -1) tags.push(t);
      });
    });
    return tags;
  }

  function renderBlogList() {
    resetReaderChrome();
    document.title = "Writing — " + p.name;

    var tags = getAllTags();
    var filterPillsHtml = tags
      .map(function (t) {
        var active = t === activeTag ? " is-active" : "";
        return (
          '<button type="button" class="filter-pill' + active + '" data-tag="' + escapeHtml(t) + '">' +
          escapeHtml(t) +
          "</button>"
        );
      })
      .join("");

    root.innerHTML =
      '<div class="blog-index-shell">' +
        '<div class="blog-header">' +
          '<span class="section-num">Writing</span>' +
          "<h1>Articles &amp; Engineering Notes</h1>" +
          "<p>Field notes from building production LLM systems, document AI pipelines, computer vision, and speech verification.</p>" +
        "</div>" +
        '<div class="blog-toolbar">' +
          '<div class="search-wrap">' +
            '<svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
            '<input type="search" id="blog-search" class="search-input" placeholder="Search articles by title, topic, or stack..." value="' + escapeHtml(searchQuery) + '" aria-label="Search articles">' +
          "</div>" +
          '<div class="blog-filter-row">' +
            '<div class="filter-pills" id="blog-tags">' + filterPillsHtml + "</div>" +
            '<span class="blog-count" id="blog-count"></span>' +
          "</div>" +
        "</div>" +
        '<div class="writing-list" id="blog-list-items"></div>' +
      "</div>";

    var listEl = document.getElementById("blog-list-items");
    var countEl = document.getElementById("blog-count");
    var searchEl = document.getElementById("blog-search");
    var tagsEl = document.getElementById("blog-tags");

    function updateList() {
      var q = searchQuery.trim().toLowerCase();
      var filtered = posts.filter(function (post) {
        var matchesTag = activeTag === "All" || (post.tags || []).indexOf(activeTag) !== -1;
        if (!matchesTag) return false;
        if (!q) return true;
        var haystack = (
          post.title + " " + post.summary + " " + (post.tags || []).join(" ")
        ).toLowerCase();
        return haystack.indexOf(q) !== -1;
      });

      countEl.textContent = filtered.length + (filtered.length === 1 ? " article" : " articles");

      if (!filtered.length) {
        listEl.innerHTML =
          '<div class="empty-state"><p>No articles match your filter. Try clearing the search or selecting "All".</p></div>';
        return;
      }

      listEl.innerHTML = filtered
        .map(function (post) {
          var postTags = (post.tags || [])
            .map(function (t) {
              return '<span class="tag">' + escapeHtml(t) + "</span>";
            })
            .join("");
          return (
            '<a class="post-row" href="blog.html?post=' + encodeURIComponent(post.slug) + '" data-slug="' + escapeHtml(post.slug) + '">' +
              '<div class="post-meta-line">' +
                "<span>" + escapeHtml(formatDate(post.date)) + "</span>" +
                "<span>&middot;</span>" +
                "<span>" + escapeHtml(post.readTime || "") + "</span>" +
              "</div>" +
              '<h2 class="post-row-title">' + escapeHtml(post.title) + "</h2>" +
              '<p class="post-row-summary">' + escapeHtml(post.summary) + "</p>" +
              '<div class="post-row-tags">' + postTags + "</div>" +
            "</a>"
          );
        })
        .join("");
    }

    searchEl.addEventListener("input", function () {
      searchQuery = searchEl.value;
      updateList();
    });

    tagsEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeTag = btn.getAttribute("data-tag");
      tagsEl.querySelectorAll(".filter-pill").forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-tag") === activeTag);
      });
      updateList();
    });

    // Hover prefetch + instant SPA navigation
    listEl.addEventListener(
      "pointerenter",
      function (e) {
        var row = e.target.closest("[data-slug]");
        if (row) fetchPostMarkdown(row.getAttribute("data-slug")).catch(function () {});
      },
      true
    );

    listEl.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var row = e.target.closest("[data-slug]");
      if (!row) return;
      e.preventDefault();
      navigateTo(row.getAttribute("data-slug"));
    });

    updateList();
  }

  /* Article Reader View ----------------------------------------------------- */
  function renderArticle(slug) {
    resetReaderChrome();

    var idx = -1;
    for (var j = 0; j < posts.length; j++) {
      if (posts[j].slug === slug) {
        idx = j;
        break;
      }
    }

    if (idx === -1) {
      root.innerHTML =
        '<div class="blog-index-shell">' +
          '<a class="back-link" href="blog.html" data-back>&larr; All articles</a>' +
          "<h1>Article not found</h1>" +
          '<p class="hero-tagline">This article does not exist or may have moved.</p>' +
        "</div>";
      return;
    }

    var post = posts[idx];
    document.title = post.title + " — " + p.name;

    var tags = (post.tags || [])
      .map(function (t) {
        return '<span class="tag">' + escapeHtml(t) + "</span>";
      })
      .join("");

    var prevPost = idx > 0 ? posts[idx - 1] : null;
    var nextPost = idx < posts.length - 1 ? posts[idx + 1] : null;
    var navHtml = "";
    if (prevPost || nextPost) {
      navHtml = '<nav class="article-nav" aria-label="Article navigation">';
      navHtml += prevPost
        ? '<a class="article-nav-card" href="blog.html?post=' + encodeURIComponent(prevPost.slug) + '" data-slug="' + escapeHtml(prevPost.slug) + '">' +
            '<span class="article-nav-label">&larr; Newer</span>' +
            '<span class="article-nav-title">' + escapeHtml(prevPost.title) + "</span></a>"
        : "<div></div>";
      navHtml += nextPost
        ? '<a class="article-nav-card" href="blog.html?post=' + encodeURIComponent(nextPost.slug) + '" data-slug="' + escapeHtml(nextPost.slug) + '">' +
            '<span class="article-nav-label">Older &rarr;</span>' +
            '<span class="article-nav-title">' + escapeHtml(nextPost.title) + "</span></a>"
        : "<div></div>";
      navHtml += "</nav>";
    }

    var authorCardHtml =
      '<aside class="author-card">' +
        '<img class="author-avatar" src="' + escapeHtml(p.photo) + '" alt="' + escapeHtml(p.name) + '" width="56" height="56" loading="lazy" decoding="async">' +
        "<div>" +
          '<p class="author-name">' + escapeHtml(p.name) + " &middot; " + escapeHtml(p.role) + "</p>" +
          '<p class="author-bio">' + escapeHtml(p.tagline) + "</p>" +
          '<div class="author-links">' +
            '<a href="index.html">Portfolio</a>' +
            '<a href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>' +
            '<a href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
          "</div>" +
        "</div>" +
      "</aside>";

    root.innerHTML =
      '<div class="article-layout no-toc" id="article-layout">' +
        "<article>" +
          '<div class="article-topbar">' +
            '<a class="back-link" href="blog.html" id="back-to-blog">&larr; Back to all articles</a>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="share-btn">Copy Link</button>' +
          "</div>" +
          '<header class="article-header">' +
            '<div class="post-meta-line">' +
              "<span>" + escapeHtml(formatDate(post.date)) + "</span>" +
              "<span>&middot;</span>" +
              '<span id="article-read-time">' + escapeHtml(post.readTime || "") + "</span>" +
            "</div>" +
            '<h1 class="article-title">' + escapeHtml(post.title) + "</h1>" +
            '<div class="post-row-tags">' + tags + "</div>" +
          "</header>" +
          '<div id="toc-mobile-slot"></div>' +
          '<div class="prose" id="article-body"><p>Loading article...</p></div>' +
          authorCardHtml +
          navHtml +
        "</article>" +
        '<aside class="toc-desktop" id="toc-desktop-slot" hidden></aside>' +
      "</div>";

    document.getElementById("back-to-blog").addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigateTo(null);
    });

    var shareBtn = document.getElementById("share-btn");
    shareBtn.addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          shareBtn.textContent = "Link Copied!";
          setTimeout(function () {
            shareBtn.textContent = "Copy Link";
          }, 1800);
        });
      }
    });

    root.querySelectorAll(".article-nav-card[data-slug]").forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigateTo(card.getAttribute("data-slug"));
      });
    });

    fetchPostMarkdown(post.slug)
      .then(function (md) {
        var parsed = parseMarkdown(md);
        var bodyEl = document.getElementById("article-body");
        if (!bodyEl) return;

        bodyEl.innerHTML = parsed.html;

        // Update accurate reading time
        var rtEl = document.getElementById("article-read-time");
        if (rtEl) rtEl.textContent = estimateReadTime(md);

        // Wire copy buttons inside code blocks
        bodyEl.querySelectorAll(".copy-code-btn").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var codeEl = btn.closest(".code-block").querySelector("code");
            if (!codeEl || !navigator.clipboard) return;
            navigator.clipboard.writeText(codeEl.textContent).then(function () {
              btn.textContent = "Copied!";
              setTimeout(function () {
                btn.textContent = "Copy";
              }, 1500);
            });
          });
        });

        // Build Table of Contents if >= 2 sections
        if (parsed.headings.length >= 2) {
          var tocItems = parsed.headings
            .map(function (h) {
              return '<li><a class="toc-link" href="#' + escapeHtml(h.id) + '" data-toc="' + escapeHtml(h.id) + '">' + escapeHtml(h.text) + "</a></li>";
            })
            .join("");

          var layoutEl = document.getElementById("article-layout");
          var desktopSlot = document.getElementById("toc-desktop-slot");
          var mobileSlot = document.getElementById("toc-mobile-slot");

          layoutEl.classList.remove("no-toc");
          desktopSlot.hidden = false;
          desktopSlot.innerHTML =
            '<p class="toc-heading">On this page</p>' +
            '<ul class="toc-list">' + tocItems + "</ul>";

          mobileSlot.innerHTML =
            '<details class="toc-mobile">' +
              "<summary>Table of Contents</summary>" +
              '<ul class="toc-list">' + tocItems + "</ul>" +
            "</details>";
        }

        setupReadingProgressAndToc(parsed.headings);
      })
      .catch(function () {
        var bodyEl = document.getElementById("article-body");
        if (bodyEl) {
          bodyEl.innerHTML =
            "<p>Could not load the Markdown file. If you opened this file directly via <code>file://</code>, run <code>python3 -m http.server 8000</code> in the project folder to preview articles locally.</p>";
        }
      });
  }

  function setupReadingProgressAndToc(headings) {
    if (progressBar) progressBar.classList.add("is-active");

    function onScroll() {
      if (progressBar) {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progressBar.style.width = pct.toFixed(1) + "%";
      }

      if (headings && headings.length >= 2) {
        var currentId = headings[0].id;
        for (var k = 0; k < headings.length; k++) {
          var el = document.getElementById(headings[k].id);
          if (el && el.getBoundingClientRect().top <= 120) {
            currentId = headings[k].id;
          }
        }
        document.querySelectorAll(".toc-link[data-toc]").forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("data-toc") === currentId);
        });
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    cleanupScrollHandlers = function () {
      window.removeEventListener("scroll", onScroll);
    };
  }

  function route() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("post");
    if (slug) {
      renderArticle(slug);
    } else {
      renderBlogList();
    }
    window.scrollTo(0, 0);
  }

  /* Header, Footer, Theme, Mobile Menu -------------------------------------- */
  document.getElementById("nav-brand").textContent = p.name;
  document.getElementById("footer-copy").textContent =
    "© " + new Date().getFullYear() + " " + p.name + ".";
  document.getElementById("footer-links").innerHTML =
    '<a href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>' +
    '<a href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
    '<a href="mailto:' + escapeHtml(p.email) + '">Email</a>' +
    '<a href="index.html">Home</a>';

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  var menuToggle = document.getElementById("menu-toggle");
  var navMenu = document.getElementById("nav-menu");
  menuToggle.addEventListener("click", function () {
    var open = navMenu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("popstate", route);
  route();
})();
