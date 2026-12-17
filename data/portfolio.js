/**
 * ============================================================================
 * PORTFOLIO CONTENT — THE ONLY FILE YOU NEED TO EDIT
 * ============================================================================
 * Update your bio, links, highlights, skills, experience, projects, or blog
 * post list right here. Save the file, commit, and push to GitHub to update
 * https://jigneshshiyal.github.io automatically.
 * ============================================================================
 */

window.PORTFOLIO = {
  // --------------------------------------------------------------------------
  // 1. PROFILE & HERO
  // --------------------------------------------------------------------------
  profile: {
    name: "Jignesh Shiyal",
    role: "Data Scientist & GenAI Engineer",
    badge: "GenAI · Multi-Agent Systems · Production ML",
    tagline:
      "I build production-grade LLM systems, multi-agent workflows, and multimodal RAG pipelines — turning messy real-world data into fast, reliable AI products.",
    photo: "assets/cv/profile_img.jpg",
    resumeUrl: "assets/cv/JigneshShiyal_Resume.pdf",
    location: "India",
    email: "jignesh.shiyal1122@gmail.com",
    socials: {
      github: "https://github.com/jigneshshiyal",
      linkedin: "https://www.linkedin.com/in/jigneshshiyal",
    },
  },

  // --------------------------------------------------------------------------
  // 2. KEY IMPACT HIGHLIGHTS (shown right under the Hero)
  // --------------------------------------------------------------------------
  highlights: [
    { value: "3+ yrs", label: "Production AI & Data Science" },
    { value: "45%", label: "Support load reduced via LLM agents" },
    { value: "4×", label: "Faster document extraction pipeline" },
    { value: "50%", label: "Lower WER with fine-tuned Whisper" },
  ],

  // --------------------------------------------------------------------------
  // 3. ABOUT SECTION (each string is one paragraph)
  // --------------------------------------------------------------------------
  about: [
    "I'm a Data Scientist and AI Engineer with 3+ years of experience designing and shipping production LLM systems, agentic workflows, and multimodal RAG pipelines. I specialize in orchestrating reliable multi-agent systems using LangChain, LangGraph, and MCP for complex enterprise workflows.",
    "Currently at Intellect Design Arena, I work on the Purple Fabric GenAI platform—building core LLM capabilities across document ingestion, chunking, retrieval optimization, and multi-agent banking automation. Previously at Credify Technologies, I built LLM repayment assistants and real-time computer vision & speech verification engines that cut latency and operating costs.",
    "Beyond modeling, I focus heavily on engineering for production: optimizing inference latency and cost, containerizing services with FastAPI, Docker, and Kubernetes, and deploying reliably on AWS.",
  ],

  // --------------------------------------------------------------------------
  // 4. WORK EXPERIENCE (newest first)
  // --------------------------------------------------------------------------
  experience: [
    {
      company: "Intellect Design Arena",
      role: "Consultant (Product Engineer) – GenAI",
      period: "Dec 2025 – Present",
      points: [
        "Working on the Purple Fabric GenAI platform, contributing to core LLM capabilities including chunking strategies, document ingestion pipelines, embedding workflows, and retrieval optimization.",
        "Building multi-agent orchestration systems for enterprise banking workflows using LangGraph and internal agent frameworks, enabling autonomous task execution and reasoning.",
        "Providing production support for GenAI services—improving stability, reducing latency, and optimizing cost across large-scale enterprise deployments.",
      ],
    },
    {
      company: "Credify Technologies",
      role: "Data Scientist",
      period: "Jan 2024 – Dec 2025",
      points: [
        "Built an LLM-powered repayment assistant using LangChain, LangGraph, MCP, and the Razorpay API, reducing customer support load by 45%.",
        "Developed a Table Transformer + DistilBERT document extraction engine achieving 4× faster processing and 35% cost reduction by replacing third-party APIs.",
        "Implemented a CNN + MediaPipe identity verification system delivering a 25% accuracy gain and 40% faster inference.",
        "Designed a Whisper + face recognition pipeline with real-time compliance validation, improving latency 2× and accuracy by 20%.",
      ],
    },
    {
      company: "Cybercom Creation",
      role: "Software Engineer",
      period: "Aug 2023 – Jan 2024",
      points: [
        "Designed time-series forecasting and image-based product matching pipelines (MobileNet, InceptionNet), improving inventory accuracy by 30%.",
        "Built CLIP, ViT, and EfficientNet embedding pipelines with PySpark parallelization and FAISS similarity search across millions of images.",
        "Reduced catalog mapping effort by 50% with automated image similarity and product-matching models.",
      ],
    },
    {
      company: "Cybercom Creation",
      role: "Software Engineer Intern",
      period: "Feb 2023 – Aug 2023",
      points: [
        "Built a Django + JavaScript event platform with end-to-end Razorpay payment integration.",
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // 5. FEATURED PROJECTS
  //    Tip: Set "category" to group projects in the filter bar.
  //    Add "demo: 'https://...'" to any project to show a Live Demo button.
  // --------------------------------------------------------------------------
  projects: [
    {
      title: "MultiModel-RAG",
      category: "RAG & LLMs",
      description:
        "Production-ready multimodal RAG system supporting text, audio, images, and video using CLIP, Whisper, FastAPI, and ChromaDB for enterprise search.",
      tags: ["Python", "RAG", "CLIP", "Whisper", "ChromaDB", "FastAPI"],
      github: "https://github.com/jigneshshiyal/MultiModel-RAG",
    },
    {
      title: "Advanced-RAG",
      category: "RAG & LLMs",
      description:
        "Hybrid retrieval architecture combining Semantic Search, BM25, and MMR with cross-encoder reranking and Gemini integration for high-precision document Q&A.",
      tags: ["Python", "Hybrid Retrieval", "LangChain", "Gemini", "Reranking"],
      github: "https://github.com/jigneshshiyal/Advanced-RAG",
    },
    {
      title: "SmartResumeAgent",
      category: "Agents",
      description:
        "ATS-aware multi-agent resume optimization pipeline using LangChain, FastAPI, ChromaDB, and LangFuse to generate and rank tailored resume variants.",
      tags: ["Python", "Multi-Agent", "LangChain", "FastAPI", "LangFuse"],
      github: "https://github.com/jigneshshiyal/SmartResumeAgent",
    },
    {
      title: "FastTuneWhisper",
      category: "Audio & Vision",
      description:
        "Fine-tuned OpenAI Whisper pipeline optimized with CTranslate2, cutting Word Error Rate by 50% for low-latency production speech-to-text.",
      tags: ["Python", "Whisper", "CTranslate2", "Speech-to-Text"],
      github: "https://github.com/jigneshshiyal/FastTuneWhisper",
    },
    {
      title: "FaceKYC",
      category: "Audio & Vision",
      description:
        "Browser-based Face KYC verification system using MediaPipe with real-time on-device selfie guidance for reliable identity verification.",
      tags: ["Computer Vision", "JavaScript", "Python", "MediaPipe"],
      github: "https://github.com/jigneshshiyal/facekyc",
    },
    {
      title: "VideoFusion Search",
      category: "RAG & LLMs",
      description:
        "Multimodal video search engine enabling fast text and image queries over YouTube videos using fine-tuned Whisper, CLIP embeddings, and ChromaDB.",
      tags: ["Python", "Multimodal", "CLIP", "Vector Search"],
      github: "https://github.com/jigneshshiyal/VideoFusionSearch",
    },
  ],

  // --------------------------------------------------------------------------
  // 6. SKILLS & TECH STACK (grouped for easy scanning)
  // --------------------------------------------------------------------------
  skills: [
    {
      group: "LLMs & Agentic AI",
      items: ["LangChain", "LangGraph", "Multi-Agent Systems", "RAG Pipelines", "MCP", "Prompt & Eval Engineering"],
    },
    {
      group: "ML, Vision & Speech",
      items: ["PyTorch", "TensorFlow", "Whisper", "CLIP", "MediaPipe", "Computer Vision", "NLP"],
    },
    {
      group: "Backend & MLOps",
      items: ["Python", "FastAPI", "Docker", "Kubernetes", "AWS", "CTranslate2 / ONNX"],
    },
    {
      group: "Data & Vector Stores",
      items: ["SQL", "ChromaDB", "FAISS", "PySpark", "Git"],
    },
  ],

  // --------------------------------------------------------------------------
  // 7. BLOG ARTICLES
  //    To add a new post:
  //    1. Create a Markdown file in posts/your-slug.md
  //    2. Add an entry at the top of this array
  // --------------------------------------------------------------------------
  posts: [
    {
      slug: "bank-statement-analysis",
      title: "AI-Powered Bank Statement Analysis: From PDF Chaos to Scalable Automation",
      date: "2025-09-01",
      readTime: "2 min read",
      tags: ["Document AI", "DistilBERT", "Kubernetes"],
      summary:
        "How we replaced brittle PDF parsers with a Table Transformer + DistilBERT pipeline on Kubernetes to process diverse bank statements 4× faster.",
    },
    {
      slug: "video-audio-model",
      title: "Building a Video-Audio Verification System with AI: Our Journey",
      date: "2025-09-01",
      readTime: "3 min read",
      tags: ["Whisper", "CTranslate2", "Face Recognition"],
      summary:
        "Combining CNN face embeddings with fine-tuned, CTranslate2-optimized Whisper to verify customer identity and spoken consent in real time.",
    },
    {
      slug: "face-matching",
      title: "Building a Face Matching System for Identity Verification",
      date: "2025-09-01",
      readTime: "2 min read",
      tags: ["Computer Vision", "MediaPipe", "FastAPI"],
      summary:
        "Pairing browser-side MediaPipe selfie guidance with backend CNN face embeddings to cut false mismatches during digital lending KYC.",
    },
  ],

  // --------------------------------------------------------------------------
  // 8. CONTACT SECTION
  // --------------------------------------------------------------------------
  contact: {
    heading: "Let's build something meaningful.",
    description:
      "I'm open to discussing GenAI architecture, data science roles, advisory collaborations, or interesting engineering challenges. Reach out anytime.",
  },
};
