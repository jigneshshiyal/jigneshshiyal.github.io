# jigneshshiyal.github.io

Personal portfolio & technical writing site for **Jignesh Shiyal** — built as a zero-build static site (HTML + CSS + vanilla JS + Markdown) so it is fast, clean, and effortless to update.

## How to Edit Your Site

### 1. Update bio, skills, experience, projects, or contact links
Open **`data/portfolio.js`** and edit the sections directly. Every section is clearly commented.

### 2. Update your resume or profile photo
Replace the files in `assets/cv/`:
- `assets/cv/JigneshShiyal_Resume.pdf`
- `assets/cv/profile_img.jpg`

### 3. Add a new blog article
1. Create a plain Markdown file in `posts/`, e.g. `posts/my-new-post.md`.
2. Add a matching entry at the top of the `posts` array in `data/portfolio.js`:
   ```js
   {
     slug: "my-new-post",
     title: "My New Article Title",
     date: "2026-01-15",
     readTime: "5 min read",
     tags: ["LLMs", "RAG"],
     summary: "Short one-sentence summary shown on the homepage and blog list.",
   }
   ```

## Local Preview

No Ruby, Node, or build tools needed—just run any static server from the project folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Publish Updates to GitHub Pages

```bash
git add .
git commit -m "Update portfolio content"
git push origin main
```

GitHub Pages serves the site directly (via `.nojekyll`), so changes go live at `https://jigneshshiyal.github.io` in under a minute.
