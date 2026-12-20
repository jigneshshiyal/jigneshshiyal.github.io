/* ============================================================================
   Portfolio Renderer & Interactions (reads from data/portfolio.js)
   ============================================================================ */

(function () {
  "use strict";

  var data = window.PORTFOLIO;
  if (!data) return;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoDate) {
    var d = new Date(isoDate + "T00:00:00");
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  var ICONS = {
    github:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
    linkedin:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.49 2.49 0 1 1 0 4.98 2.49 2.49 0 0 1 0-4.98zM3 9h4v12H3V9zm7 0h3.83v1.64h.05c.53-1.01 1.84-2.08 3.79-2.08C21.73 8.56 22 11.2 22 14.63V21h-4v-5.63c0-1.34-.03-3.07-1.87-3.07-1.88 0-2.16 1.46-2.16 2.97V21h-4V9z"/></svg>',
    mail:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/></svg>',
    arrowUpRight:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
  };

  /* 1. Profile & Hero ------------------------------------------------------- */
  var p = data.profile;
  document.title = p.name + " — " + p.role;
  document.getElementById("nav-brand").textContent = p.name;
  document.getElementById("hero-badge").textContent = p.badge;
  document.getElementById("hero-name").textContent = p.name;
  document.getElementById("hero-role").textContent = p.role;
  document.getElementById("hero-tagline").textContent = p.tagline;

  var photoEl = document.getElementById("hero-photo");
  photoEl.src = p.photo;
  photoEl.alt = p.name;
  document.getElementById("hero-resume").href = p.resumeUrl;

  document.getElementById("hero-socials").innerHTML =
    '<a class="social-link" href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">' + ICONS.github + "<span>GitHub</span></a>" +
    '<a class="social-link" href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">' + ICONS.linkedin + "<span>LinkedIn</span></a>" +
    '<a class="social-link" href="mailto:' + escapeHtml(p.email) + '">' + ICONS.mail + "<span>" + escapeHtml(p.email) + "</span></a>";

  /* 2. Highlights Bar ------------------------------------------------------- */
  document.getElementById("highlights-bar").innerHTML = (data.highlights || [])
    .map(function (item) {
      return (
        '<div class="highlight-item">' +
        '<span class="highlight-value">' + escapeHtml(item.value) + "</span>" +
        '<span class="highlight-label">' + escapeHtml(item.label) + "</span>" +
        "</div>"
      );
    })
    .join("");

  /* 3. About ---------------------------------------------------------------- */
  document.getElementById("about-body").innerHTML = (data.about || [])
    .map(function (para) {
      return "<p>" + escapeHtml(para) + "</p>";
    })
    .join("");

  /* 4. Experience ----------------------------------------------------------- */
  document.getElementById("experience-list").innerHTML = (data.experience || [])
    .map(function (job) {
      var pts = (job.points || [])
        .map(function (pt) {
          return "<li>" + escapeHtml(pt) + "</li>";
        })
        .join("");
      return (
        '<article class="exp-item">' +
        '<div class="exp-header">' +
        '<h3 class="exp-role">' + escapeHtml(job.role) + "</h3>" +
        '<span class="exp-period">' + escapeHtml(job.period) + "</span>" +
        "</div>" +
        '<p class="exp-company">' + escapeHtml(job.company) + "</p>" +
        '<ul class="exp-points">' + pts + "</ul>" +
        "</article>"
      );
    })
    .join("");

  /* 5. Projects + Category Filter ------------------------------------------- */
  var projects = data.projects || [];
  var categories = ["All"];
  projects.forEach(function (proj) {
    if (proj.category && categories.indexOf(proj.category) === -1) {
      categories.push(proj.category);
    }
  });

  var activeCategory = "All";
  var filtersEl = document.getElementById("project-filters");
  var projectsGrid = document.getElementById("projects-grid");

  function renderFilters() {
    if (categories.length <= 2) {
      filtersEl.style.display = "none";
      return;
    }
    filtersEl.innerHTML = categories
      .map(function (cat) {
        var active = cat === activeCategory ? " is-active" : "";
        return (
          '<button type="button" class="filter-pill' + active + '" role="tab" aria-selected="' + (cat === activeCategory) + '" data-cat="' + escapeHtml(cat) + '">' +
          escapeHtml(cat) +
          "</button>"
        );
      })
      .join("");
  }

  function renderProjects() {
    var visible =
      activeCategory === "All"
        ? projects
        : projects.filter(function (proj) {
            return proj.category === activeCategory;
          });

    projectsGrid.innerHTML = visible
      .map(function (proj) {
        var tags = (proj.tags || [])
          .map(function (tag) {
            return '<span class="tag">' + escapeHtml(tag) + "</span>";
          })
          .join("");

        var links =
          '<a class="inline-link" href="' + escapeHtml(proj.github) + '" target="_blank" rel="noopener">' +
          ICONS.github + "<span>Code</span>" + ICONS.arrowUpRight + "</a>";

        if (proj.demo) {
          links +=
            '<a class="inline-link" href="' + escapeHtml(proj.demo) + '" target="_blank" rel="noopener">' +
            "<span>Live Demo</span>" + ICONS.arrowUpRight + "</a>";
        }

        return (
          '<article class="project-card">' +
          "<div>" +
          '<div class="project-top">' +
          '<h3 class="project-title">' + escapeHtml(proj.title) + "</h3>" +
          (proj.category ? '<span class="project-category">' + escapeHtml(proj.category) + "</span>" : "") +
          "</div>" +
          '<p class="project-desc">' + escapeHtml(proj.description) + "</p>" +
          "</div>" +
          "<div>" +
          '<div class="tag-row">' + tags + "</div>" +
          '<div class="project-links">' + links + "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  filtersEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".filter-pill");
    if (!btn) return;
    activeCategory = btn.getAttribute("data-cat");
    renderFilters();
    renderProjects();
  });

  renderFilters();
  renderProjects();

  /* 6. Skills --------------------------------------------------------------- */
  document.getElementById("skills-groups").innerHTML = (data.skills || [])
    .map(function (grp) {
      var pills = (grp.items || [])
        .map(function (skill) {
          return '<span class="skill-pill">' + escapeHtml(skill) + "</span>";
        })
        .join("");
      return (
        '<div class="skill-group">' +
        '<h3 class="skill-group-title">' + escapeHtml(grp.group) + "</h3>" +
        '<div class="skill-pills">' + pills + "</div>" +
        "</div>"
      );
    })
    .join("");

  /* 7. Writing (Latest 3 + Hover Prefetch) ---------------------------------- */
  var writingEl = document.getElementById("writing-list");
  var latestPosts = (data.posts || []).slice(0, 3);
  writingEl.innerHTML = latestPosts
    .map(function (post) {
      var tags = (post.tags || [])
        .map(function (t) {
          return '<span class="tag">' + escapeHtml(t) + "</span>";
        })
        .join("");
      return (
        '<a class="post-row" href="blog.html?post=' + encodeURIComponent(post.slug) + '" data-prefetch="' + escapeHtml(post.slug) + '">' +
        '<div class="post-meta-line">' +
        "<span>" + escapeHtml(formatDate(post.date)) + "</span>" +
        "<span>&middot;</span>" +
        "<span>" + escapeHtml(post.readTime || "") + "</span>" +
        "</div>" +
        '<h3 class="post-row-title">' + escapeHtml(post.title) + "</h3>" +
        '<p class="post-row-summary">' + escapeHtml(post.summary) + "</p>" +
        '<div class="post-row-tags">' + tags + "</div>" +
        "</a>"
      );
    })
    .join("");

  var prefetched = {};
  writingEl.addEventListener(
    "pointerenter",
    function (e) {
      var row = e.target.closest("[data-prefetch]");
      if (!row) return;
      var slug = row.getAttribute("data-prefetch");
      if (prefetched[slug]) return;
      prefetched[slug] = true;
      var link = document.createElement("link");
      link.rel = "prefetch";
      link.href = "posts/" + encodeURIComponent(slug) + ".md";
      document.head.appendChild(link);
    },
    true
  );

  /* 8. Contact & Footer ----------------------------------------------------- */
  document.getElementById("contact-heading").textContent = data.contact.heading;
  document.getElementById("contact-desc").textContent = data.contact.description;
  document.getElementById("contact-email-btn").href = "mailto:" + p.email;

  var copyBtn = document.getElementById("copy-email-btn");
  var copyLabel = document.getElementById("copy-email-label");
  copyBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(p.email).then(function () {
        copyLabel.textContent = "Copied!";
        setTimeout(function () {
          copyLabel.textContent = "Copy Email";
        }, 1800);
      });
    } else {
      window.location.href = "mailto:" + p.email;
    }
  });

  document.getElementById("contact-links").innerHTML =
    '<a href="mailto:' + escapeHtml(p.email) + '">' + escapeHtml(p.email) + "</a>" +
    '<a href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
    '<a href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>';

  document.getElementById("footer-copy").textContent =
    "© " + new Date().getFullYear() + " " + p.name + ".";

  document.getElementById("footer-links").innerHTML =
    '<a href="' + escapeHtml(p.socials.github) + '" target="_blank" rel="noopener">GitHub</a>' +
    '<a href="' + escapeHtml(p.socials.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' +
    '<a href="mailto:' + escapeHtml(p.email) + '">Email</a>' +
    '<a href="blog.html">Writing</a>' +
    '<a href="#top">Top &uarr;</a>';

  /* Theme Toggle ------------------------------------------------------------ */
  document.getElementById("theme-toggle").addEventListener("click", function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  /* Mobile Menu ------------------------------------------------------------- */
  var menuToggle = document.getElementById("menu-toggle");
  var navMenu = document.getElementById("nav-menu");
  menuToggle.addEventListener("click", function () {
    var open = navMenu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  navMenu.addEventListener("click", function (e) {
    if (e.target.classList.contains("nav-link")) {
      navMenu.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* Scroll Reveal & Active Nav Tracking ------------------------------------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    reveals.forEach(function (el) {
      revealIO.observe(el);
    });

    var navLinks = document.querySelectorAll(".nav-link[data-section]");
    var sectionIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("data-section") === id);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    ["about", "experience", "projects", "skills", "contact"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) sectionIO.observe(sec);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* 9. Live Daily Newspaper Preview Card on Homepage ----------------------- */
  var briefMount = document.getElementById("daily-brief-mount");
  if (briefMount) {
    fetch("data/news/index.json?v=" + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (idx) {
        if (!idx || !idx.editions || !idx.editions.length) return;
        var latest = idx.editions[0];
        var thumb = latest.image
          ? '<a class="home-news-thumb" href="news.html"><img src="' + escapeHtml(latest.image) + '" alt="' + escapeHtml(latest.headline) + '" loading="lazy" onerror="this.closest(\'.home-news-thumb\').remove();this.closest(\'.home-news-card\').classList.add(\'no-photo\');"></a>'
          : "";
        briefMount.innerHTML =
          '<article class="home-news-card ' + (latest.image ? "" : "no-photo") + '">' +
          thumb +
          '  <div class="home-news-body">' +
          '    <div class="story-meta" style="margin-bottom:0"><span class="story-meta-cat">The Morning Dispatch</span><span>&middot;</span><span>' + escapeHtml(formatDate(latest.date)) + '</span><span>&middot;</span><span>Daily at 8:30 AM IST</span></div>' +
          '    <h3 class="home-news-title"><a href="news.html">' + escapeHtml(latest.headline) + '</a></h3>' +
          '    <p class="home-news-desc">' + escapeHtml(latest.subhead || "Curated tech, product stories, and interesting research explained simply.") + '</p>' +
          '    <div style="margin-top:0.25rem"><a href="news.html" class="read-source-link">Read Today\u2019s Newspaper &amp; Calendar &rarr;</a></div>' +
          '  </div>' +
          '</article>';
      })
      .catch(function () {});
  }
})();
