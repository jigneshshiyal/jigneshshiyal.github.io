---
layout: default
title: "Jignesh Shiyal | Data Scientist & AI Engineer"
---

<!-- Hero Section - Outside main container for full-width control -->
<section id="hero" class="hero">
  <div class="hero-container">
    <div class="hero-left">
      <img src="/assets/cv/profile_img.png" alt="Jignesh Shiyal - Data Scientist" class="hero-photo">
    </div>
    <div class="hero-right">
      <h1>Hi, I'm <span class="highlight">Jignesh Shiyal</span></h1>
      <h2>
        <span class="typing-container">
          <span id="typing-text" class="typing-text">Data Scientist</span>
        </span>
      </h2>
      <p class="hero-tagline">
        Building production-grade LLM systems, Agentic Workflows, and Multimodal RAG pipelines. 
        Specializing in LangChain, LangGraph, Multi-Agent Orchestration, and Scalable AI Deployment.
      </p>
      <div class="cta-buttons">
        <a href="#projects" class="btn btn-primary">
          <i class="fas fa-rocket"></i> View Projects
        </a>
        <a href="/assets/cv/JigneshShiyal_Resume.pdf" class="btn btn-secondary" target="_blank">
          <i class="fas fa-download"></i> Download CV
        </a>
      </div>
    </div>
  </div>
</section>

<div class="container">

  <!-- About Section -->
  <section id="about" class="fade-in">
    <h2 class="section-title">About Me</h2>
    <div class="about-grid">
      <div class="about-image">
        <img src="/assets/cv/profile_img.png" alt="About Jignesh Shiyal">
      </div>
      <div class="about-text">
        <p>
          I'm a <strong>Data Scientist</strong> with 3 years of experience building production-grade <strong>LLM systems, agentic workflows, and multimodal RAG pipelines</strong>. I specialize in orchestrating multi-agent systems using LangChain, LangGraph, and MCP to solve complex enterprise problems.
        </p>
        <p>
          Currently at <strong>Intellect Design Arena</strong>, I work on the Purple Fabric GenAI platform, developing core LLM capabilities and multi-agent systems for banking workflows. Previously at <strong>Credify</strong>, I built LLM-powered assistants and AI verification engines that significantly reduced operational costs and latency.
        </p>
        <p>
          My expertise lies in deploying scalable AI systems using <strong>FastAPI, Docker, Kubernetes, and AWS</strong>, with a strong focus on optimizing inference for latency and cost.
        </p>
      </div>
    </div>
  </section>

  <!-- Skills Section -->
  <section id="skills" class="fade-in">
    <h2 class="section-title">Skills & Tech Stack</h2>
    <div class="skills-grid">
      {% for skill in site.data.skills %}
      <div class="skill-card">
        <i class="{{ skill.icon }}"></i>
        <p>{{ skill.name }}</p>
      </div>
      {% endfor %}
    </div>
  </section>

  <!-- Projects Section -->
  <section id="projects" class="fade-in">
    <h2 class="section-title">Featured Projects</h2>
    <div class="projects-grid">
      {% for project in site.data.projects %}
      <div class="project-card">
        <h3>{{ project.title }}</h3>
        <p>{{ project.description }}</p>
        <div class="project-tags">
          {% for tag in project.tags %}
          <span>{{ tag }}</span>
          {% endfor %}
        </div>
        <div class="project-links">
          <a href="{{ project.github }}" target="_blank" class="btn btn-secondary btn-small">
            <i class="fab fa-github"></i> GitHub
          </a>
          {% if project.demo %}
          <a href="{{ project.demo }}" target="_blank" class="btn btn-primary btn-small">
            <i class="fas fa-external-link-alt"></i> Demo
          </a>
          {% endif %}
        </div>
      </div>
      {% endfor %}
    </div>
  </section>

  <!-- Experience Section -->
  <section id="experience" class="fade-in">
    <h2 class="section-title">Work Experience</h2>
    <div class="timeline">
      {% for exp in site.data.experience %}
      <div class="timeline-item">
        <span class="timeline-period">{{ exp.period }}</span>
        <h3>{{ exp.role }} @ {{ exp.company }}</h3>
        <ul>
          {% for point in exp.points %}
          <li>{{ point }}</li>
          {% endfor %}
        </ul>
      </div>
      {% endfor %}
    </div>
  </section>

  <!-- Blog Section -->
  <section id="blog" class="fade-in">
    <h2 class="section-title">Latest Articles</h2>
    <div class="blog-grid">
      {% for post in site.posts limit:3 %}
      <div class="blog-card">
        <h3><a href="{{ post.url }}">{{ post.title }}</a></h3>
        <p class="post-meta">
          <i class="far fa-calendar-alt"></i> {{ post.date | date_to_string }}
        </p>
        <p>{{ post.excerpt | strip_html | truncate: 120 }}</p>
        <a href="{{ post.url }}" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
      </div>
      {% endfor %}
    </div>
    {% if site.posts.size > 3 %}
    <div class="text-center mt-3">
      <a href="/blog.html" class="btn btn-secondary">
        <i class="fas fa-book-open"></i> View All Articles
      </a>
    </div>
    {% endif %}
  </section>

  <!-- Contact Section -->
  <section id="contact" class="fade-in">
    <h2 class="section-title">Get In Touch</h2>
    <div class="contact-container">
      <div class="contact-info">
        <h3>Let's Connect!</h3>
        <p>
          I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Feel free to reach out!
        </p>
        <div class="contact-links">
          <a href="mailto:jignesh.shiyal1122@gmail.com" class="contact-link">
            <i class="fas fa-envelope"></i>
            <span>jignesh.shiyal1122@gmail.com</span>
          </a>
          <a href="https://www.linkedin.com/in/jigneshshiyal" target="_blank" class="contact-link">
            <i class="fab fa-linkedin"></i>
            <span>linkedin.com/in/jigneshshiyal</span>
          </a>
          <a href="https://github.com/jigneshshiyal" target="_blank" class="contact-link">
            <i class="fab fa-github"></i>
            <span>github.com/jigneshshiyal</span>
          </a>
        </div>
      </div>
    </div>
  </section>

</div>
