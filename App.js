import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  Platform,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Storage = {
  async getItem(key) {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      if (Platform.OS === "web" && typeof localStorage !== "undefined") return localStorage.getItem(key);
      return null;
    }
  },
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, value);
      return;
    } catch {
      if (Platform.OS === "web" && typeof localStorage !== "undefined") localStorage.setItem(key, value);
    }
  },
  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
      return;
    } catch {
      if (Platform.OS === "web" && typeof localStorage !== "undefined") localStorage.removeItem(key);
    }
  },
};

const STORAGE_KEYS = {
  users: "neuralpath_users",
  session: "neuralpath_session",
  apiKey: "neuralpath_api_key",
  profile: "neuralpath_profile",
  currentRoadmap: "neuralpath_current_roadmap",
  savedRoadmaps: "neuralpath_saved_roadmaps",
  activeNav: "neuralpath_active_nav",
  dailyAnswers: "neuralpath_daily_answers",
  testSeries: "neuralpath_test_series",
  learningStats: "neuralpath_learning_stats",
  roadmapCoach: "neuralpath_roadmap_coach",
  progressHistory: "neuralpath_progress_history",
  compilerPrefs: "neuralpath_compiler_prefs",
};

const DEFAULT_PROFILE = {
  name: "",
  targetRole: "",
  experienceLevel: "Beginner",
  timeline: "90",
  hoursPerWeek: "10",
  primaryLanguage: "Python",
  focusArea: "LLM Apps",
  background: "",
  goals: "",
  constraints: "",
};

const SAMPLE_PROFILE = {
  name: "Jatin",
  targetRole: "AI Engineer",
  experienceLevel: "Beginner",
  timeline: "90",
  hoursPerWeek: "12",
  primaryLanguage: "Python",
  focusArea: "LLM Apps",
  background:
    "I know beginner Python, HTML, CSS, JavaScript, and I have built small projects but no strong AI portfolio yet.",
  goals:
    "Become job-ready for internships or junior roles, build portfolio projects, and understand APIs, prompt engineering, vector databases, and deployment.",
  constraints:
    "Prefer practical learning, free or low-cost resources, and a plan that fits around a busy schedule.",
};

const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced", "Career Switcher"];
const TIMELINES = ["30", "60", "90", "180"];
const PRIMARY_LANGUAGES = ["Python", "JavaScript", "Java", "C++", "Go", "SQL"];
const FOCUS_AREAS = [
  "LLM Apps",
  "Machine Learning",
  "Data Science",
  "MLOps",
  "Computer Vision",
  "NLP",
  "AI Product Engineering",
];

const TARGET_ROLES = [
  "AI Engineer",
  "Machine Learning Engineer",
  "Data Scientist",
  "Data Analyst",
  "MLOps Engineer",
  "NLP Engineer",
  "Computer Vision Engineer",
  "AI Researcher",
  "AI Product Manager",
  "Prompt Engineer",
  "Full-Stack Developer",
  "Backend Developer",
  "Frontend Developer",
  "Mobile App Developer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Cybersecurity Analyst",
  "QA Engineer",
  "UI/UX Designer",
  "Product Designer",
  "Business Analyst",
  "Solution Architect",
  "Technical Writer",
  "Blockchain Developer",
  "Game Developer",
];

const COMPILER_TEMPLATES = {
  JavaScript: `function roadmapScore(tasksDone, totalTasks) {\n  const percent = totalTasks === 0 ? 0 : Math.round((tasksDone / totalTasks) * 100);\n  return \`Roadmap completion: \${percent}%\`;\n}\n\nconsole.log(roadmapScore(7, 12));`,
  Python: `def roadmap_score(tasks_done, total_tasks):\n    percent = 0 if total_tasks == 0 else round((tasks_done / total_tasks) * 100)\n    return f\"Roadmap completion: {percent}%\"\n\nprint(roadmap_score(7, 12))`,
  Java: `import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int tasksDone = sc.hasNextInt() ? sc.nextInt() : 7;\n    int totalTasks = sc.hasNextInt() ? sc.nextInt() : 12;\n    int percent = totalTasks == 0 ? 0 : (int)Math.round((tasksDone * 100.0) / totalTasks);\n    System.out.println(\"Roadmap completion: \" + percent + \"%\");\n  }\n}`,
  C: `#include <stdio.h>\n\nint main() {\n  int tasksDone = 7, totalTasks = 12;\n  if (scanf(\"%d %d\", &tasksDone, &totalTasks) != 2) {\n    // defaults\n  }\n  int percent = totalTasks == 0 ? 0 : (int)((tasksDone * 100 + totalTasks / 2) / totalTasks);\n  printf(\"Roadmap completion: %d%%\\n\", percent);\n  return 0;\n}`,
  "C++": `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n\n  int tasksDone = 7, totalTasks = 12;\n  if (cin >> tasksDone >> totalTasks) {\n    // read OK\n  }\n\n  int percent = (totalTasks == 0) ? 0 : (int)lround((tasksDone * 100.0) / totalTasks);\n  cout << \"Roadmap completion: \" << percent << \"%\" << \"\\n\";\n  return 0;\n}`,
  Go: `package main\n\nimport (\n  \"bufio\"\n  \"fmt\"\n  \"math\"\n  \"os\"\n)\n\nfunc main() {\n  in := bufio.NewReader(os.Stdin)\n  tasksDone, totalTasks := 7, 12\n  fmt.Fscan(in, &tasksDone, &totalTasks)\n  percent := 0\n  if totalTasks != 0 {\n    percent = int(math.Round(float64(tasksDone) * 100 / float64(totalTasks)))\n  }\n  fmt.Printf(\"Roadmap completion: %d%%\\n\", percent)\n}`,
  HTML: `<!DOCTYPE html>\n<html>\n  <body style="background:#0b1220;color:#e5f0ff;font-family:sans-serif;padding:24px;">\n    <h1>NeuralPath Demo Card</h1>\n    <p>Your roadmap output preview would render here.</p>\n  </body>\n</html>`,
};

const COMPILER_FILE_BY_LANGUAGE = {
  JavaScript: "main.js",
  Python: "main.py",
  Java: "main.java",
  C: "main.c",
  "C++": "main.cpp",
  Go: "main.go",
  HTML: "index.html",
};

const COMPILER_PROXY_URL =
  (typeof process !== "undefined" &&
    process.env &&
    typeof process.env.EXPO_PUBLIC_COMPILER_PROXY_URL === "string" &&
    process.env.EXPO_PUBLIC_COMPILER_PROXY_URL.trim()) ||
  "http://192.168.29.83:3000/api/execute";

const APP_LOGO = require("./assets/app-logo.png");

const SIDEBAR_SECTIONS = [
  {
    title: "Core",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "🏠" },
      { id: "roadmap", label: "Roadmap", icon: "🗺️" },
      { id: "tips", label: "Tips", icon: "💡" },
    ],
  },
  {
    title: "Learn",
    items: [
      { id: "learningPath", label: "Learning Path", icon: "📚" },
      { id: "dailyQuestion", label: "Daily Question", icon: "🗓️" },
      { id: "testSeries", label: "Test Series", icon: "🧪" },
    ],
  },
  {
    title: "Track",
    items: [
      { id: "progressCharts", label: "Progress", icon: "📈" },
      { id: "videoResources", label: "Video Resources", icon: "🎥" },
    ],
  },
  {
    title: "Tools",
    items: [{ id: "codeCompiler", label: "Code Compiler", icon: "</>" }],
  },
];

function userScopedKey(baseKey, userId) {
  return `${baseKey}:${userId}`;
}

function truncateText(text, max = 88) {
  const s = String(text || "");
  return s.length > max ? `${s.slice(0, max - 1).trim()}…` : s;
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pickFromBank(bank, seed) {
  if (!bank.length) return null;
  return bank[seed % bank.length];
}

function getLoginStreak(loginDays) {
  if (!Array.isArray(loginDays) || !loginDays.length) return { total: 0, streak: 0 };
  const set = new Set(loginDays);
  const total = set.size;
  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = getLocalDateKey(cursor);
    if (!set.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { total, streak };
}

const DAILY_QUESTION_BANK = [
  {
    id: "dq-portfolio-proof",
    title: "What proof will you show this week?",
    prompt:
      "Pick one skill you're learning. Write: (1) the user problem, (2) the smallest demo you can ship in 2–4 hours, (3) how you'll measure it works.",
    answer:
      "A strong answer names a user, a concrete demo, and a measurable outcome (latency, accuracy, UX feedback, etc.).",
  },
  {
    id: "dq-interview-story",
    title: "How would you explain your last task?",
    prompt:
      "Describe your last completed roadmap task using STAR: Situation, Task, Action, Result. Keep it under 6 sentences.",
    answer:
      "A strong answer is concise, includes tradeoffs, and ends with a result you can verify (demo, repo, metric).",
  },
  {
    id: "dq-debugging",
    title: "What would you debug first?",
    prompt:
      "Your app's output is wrong. List 3 hypotheses and the first log/experiment you'd run for each to confirm or reject it.",
    answer:
      "A strong answer shows structured thinking: isolate inputs, check assumptions, and validate with minimal experiments.",
  },
  {
    id: "dq-learning-plan",
    title: "What is today's one deliverable?",
    prompt:
      "Write one deliverable you can finish today (a PR, a notebook, a small UI flow, a test). Add the exact definition of done.",
    answer:
      "A strong answer is binary: someone else can say 'done' or 'not done' without guessing.",
  },
];

const TEST_SERIES_BANK = [
  {
    id: "ts-rag",
    question: "Explain RAG in 60 seconds. When does it fail, and how do you mitigate it?",
    answer:
      "Define retrieval + generation, mention grounding, failures (bad chunks, hallucinations, stale data), mitigations (better indexing, evals, citations, fallback).",
  },
  {
    id: "ts-evals",
    question: "How would you evaluate an AI feature before shipping? Name 3 metrics and 2 test sets.",
    answer:
      "Use offline + online evals; metrics like accuracy/faithfulness, latency, cost; test sets like golden prompts and edge-case suite; run A/B if possible.",
  },
  {
    id: "ts-api",
    question: "Design an API for a roadmap generator. What endpoints and payloads do you need?",
    answer: "Auth, profile submit, generate roadmap, save/load, progress update, export; include versioning and error handling.",
  },
  {
    id: "ts-mlops",
    question: "What is model monitoring? List 4 signals you would track in production.",
    answer: "Latency, error rate, drift, quality metrics, user feedback, cost; alerting + dashboards.",
  },
  {
    id: "ts-data",
    question: "You have messy data. What is your cleaning checklist before training?",
    answer: "Schema checks, missing values, outliers, leakage, dedupe, stratified split, normalization, documentation.",
  },
  {
    id: "ts-security",
    question: "Name 3 security risks in AI apps and a mitigation for each.",
    answer: "Prompt injection (sandboxing/allowlists), data leakage (redaction/access control), abuse (rate limits/moderation).",
  },
];

const TEST_SERIES_MCQ_BANK = {
  Easy: [
    {
      id: "mcq-easy-git",
      topic: "Git",
      question: "What does `git commit` do?",
      options: ["Saves a snapshot to local history", "Uploads code to GitHub", "Deletes files", "Runs tests automatically"],
      correctIndex: 0,
      explanation: "Commit records a snapshot locally. Push uploads to a remote.",
    },
    {
      id: "mcq-easy-http",
      topic: "HTTP",
      question: "Which HTTP method is typically used to fetch data?",
      options: ["GET", "PUT", "PATCH", "DELETE"],
      correctIndex: 0,
      explanation: "GET is used for reading/fetching resources.",
    },
    {
      id: "mcq-easy-rag",
      topic: "LLM Apps",
      question: "In RAG, what is the main purpose of retrieval?",
      options: ["Bring relevant context to the model", "Increase GPU speed", "Replace the LLM", "Encrypt prompts"],
      correctIndex: 0,
      explanation: "Retrieval fetches relevant documents/chunks to ground generation.",
    },
    {
      id: "mcq-easy-tests",
      topic: "Testing",
      question: "What is the simplest way to avoid breaking changes?",
      options: ["Write regression tests", "Avoid refactoring forever", "Remove error handling", "Disable logs"],
      correctIndex: 0,
      explanation: "Regression tests catch changes that break expected behavior.",
    },
  ],
  Medium: [
    {
      id: "mcq-med-grounding",
      topic: "LLM Apps",
      question: "Which technique best reduces hallucinations in a knowledge assistant?",
      options: ["Ground answers with cited retrieved context", "Increase temperature", "Remove system instructions", "Use longer prompts only"],
      correctIndex: 0,
      explanation: "Grounding on retrieved context and citing it reduces unsupported claims.",
    },
    {
      id: "mcq-med-golden",
      topic: "Evaluation",
      question: "What is a 'golden set' used for?",
      options: ["Regression testing quality", "Training from scratch", "Encrypting embeddings", "Scaling databases"],
      correctIndex: 0,
      explanation: "A golden set is a fixed test suite to catch regressions.",
    },
    {
      id: "mcq-med-validate",
      topic: "APIs",
      question: "Where must you validate user input for security?",
      options: ["Server-side", "Only in UI", "Only in DB", "Never validate"],
      correctIndex: 0,
      explanation: "Client validation helps UX, but server validation is required.",
    },
    {
      id: "mcq-med-index",
      topic: "Databases",
      question: "What does an index usually optimize?",
      options: ["Read/query performance", "Image rendering", "Battery life", "Video encoding"],
      correctIndex: 0,
      explanation: "Indexes speed up lookups at the cost of storage and write overhead.",
    },
  ],
  Hard: [
    {
      id: "mcq-hard-injection",
      topic: "AI Security",
      question: "Which is the strongest defense against prompt injection for tool-using agents?",
      options: ["Capability allowlists + sandboxing", "Longer user prompts", "Higher temperature", "No system prompt"],
      correctIndex: 0,
      explanation: "Use strict tool allowlists/sandboxing and treat retrieved content as untrusted.",
    },
    {
      id: "mcq-hard-retrieval",
      topic: "RAG",
      question: "Which change most directly improves retrieval quality?",
      options: ["Better chunking + embeddings + reranking", "Higher max tokens", "More UI animations", "Disable caching"],
      correctIndex: 0,
      explanation: "Chunking/embeddings and ranking (rerankers) are key for retrieval quality.",
    },
    {
      id: "mcq-hard-slo",
      topic: "Systems",
      question: "Under sudden load spikes, which metric degrades first most often?",
      options: ["Latency", "Font size", "JSON format", "HTTP method"],
      correctIndex: 0,
      explanation: "Queueing and contention typically hit latency first.",
    },
  ],
};

const YOUTUBE_RECOMMENDATIONS = {
  "LLM Apps": [
    {
      name: "RAG basics + vector databases (YouTube search)",
      url: "https://www.youtube.com/results?search_query=RAG+vector+database+basics",
      reason: "Learn retrieval, chunking, embeddings, and common failure modes.",
    },
    {
      name: "Prompt injection & AI security (YouTube search)",
      url: "https://www.youtube.com/results?search_query=prompt+injection+ai+security",
      reason: "Build safer LLM apps with input constraints and defenses.",
    },
    {
      name: "Evaluation for LLM apps (YouTube search)",
      url: "https://www.youtube.com/results?search_query=LLM+evaluation+best+practices",
      reason: "Ship with confidence using golden sets, rubrics, and regression tests.",
    },
  ],
  "Machine Learning": [
    {
      name: "ML fundamentals: training, validation, overfitting (YouTube search)",
      url: "https://www.youtube.com/results?search_query=machine+learning+training+validation+overfitting",
      reason: "Reinforce core concepts used in every ML project.",
    },
    {
      name: "Feature engineering + leakage (YouTube search)",
      url: "https://www.youtube.com/results?search_query=feature+engineering+data+leakage",
      reason: "Avoid the #1 mistake that makes models look good offline but fail in production.",
    },
  ],
  "Data Science": [
    {
      name: "EDA checklist + storytelling (YouTube search)",
      url: "https://www.youtube.com/results?search_query=EDA+checklist+data+storytelling",
      reason: "Turn raw data into decisions with clear narratives.",
    },
    {
      name: "SQL for analytics (YouTube search)",
      url: "https://www.youtube.com/results?search_query=sql+for+data+analytics+joins+window+functions",
      reason: "Strengthen the querying skills most roles require.",
    },
  ],
  MLOps: [
    {
      name: "Deployment + monitoring (YouTube search)",
      url: "https://www.youtube.com/results?search_query=mlops+deployment+monitoring+model+drift",
      reason: "Learn to ship models reliably and detect drift and regressions.",
    },
    {
      name: "Experiment tracking + reproducibility (YouTube search)",
      url: "https://www.youtube.com/results?search_query=experiment+tracking+mlflow+reproducibility",
      reason: "Build a workflow that produces repeatable results and better iteration speed.",
    },
  ],
  "Computer Vision": [
    {
      name: "CNNs + transfer learning (YouTube search)",
      url: "https://www.youtube.com/results?search_query=computer+vision+cnn+transfer+learning",
      reason: "Quickly build strong baselines using pretrained models.",
    },
  ],
  NLP: [
    {
      name: "Text classification + embeddings (YouTube search)",
      url: "https://www.youtube.com/results?search_query=NLP+text+classification+embeddings",
      reason: "Understand vector representations and common NLP pipelines.",
    },
  ],
  "AI Product Engineering": [
    {
      name: "Product thinking for AI features (YouTube search)",
      url: "https://www.youtube.com/results?search_query=ai+product+thinking+evaluation+ux",
      reason: "Connect UX, evaluation, and iteration to deliver real value.",
    },
  ],
  default: [
    {
      name: "Learn Git/GitHub basics (YouTube search)",
      url: "https://www.youtube.com/results?search_query=git+github+basics+for+beginners",
      reason: "Version control is required for portfolio projects and teamwork.",
    },
    {
      name: "Build projects roadmap (YouTube search)",
      url: "https://www.youtube.com/results?search_query=build+portfolio+projects+software+engineering",
      reason: "Focus on shipping projects with clear proof-of-skill.",
    },
  ],
};

function getVideoRecommendations(roadmap, profile) {
  const key = roadmap?.focusArea || profile?.focusArea || "default";
  const list = YOUTUBE_RECOMMENDATIONS[key] || YOUTUBE_RECOMMENDATIONS.default;
  return list.map((item) => ({ ...item, type: "YouTube" }));
}

function normalizeRoadmap(data) {
  return {
    id: data.id || `roadmap-${Date.now()}`,
    createdAt: data.createdAt || new Date().toISOString(),
    title: data.title || "Custom AI Career Roadmap",
    summary: data.summary || "A tailored roadmap for your AI learning journey.",
    targetRole: data.targetRole || "AI Professional",
    timelineDays: Number(data.timelineDays || 90),
    weeklyHours: Number(data.weeklyHours || 10),
    focusArea: data.focusArea || "AI",
    milestones: Array.isArray(data.milestones)
      ? data.milestones.map((milestone, index) => ({
          id: milestone.id || `phase-${index + 1}`,
          phase: milestone.phase || `Phase ${index + 1}`,
          title: milestone.title || `Milestone ${index + 1}`,
          duration: milestone.duration || "2 weeks",
          objective: milestone.objective || "",
          tasks: Array.isArray(milestone.tasks) ? milestone.tasks : [],
          deliverable: milestone.deliverable || "",
        }))
      : [],
    weeklySystem: Array.isArray(data.weeklySystem) ? data.weeklySystem : [],
    resources: Array.isArray(data.resources) ? data.resources : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    progress: data.progress || {},
  };
}

function getTrackConfig(currentProfile) {
  const targetRole = (currentProfile.targetRole || "").toLowerCase();
  const focusArea = (currentProfile.focusArea || "").toLowerCase();

  if (targetRole.includes("data") || focusArea.includes("data science")) {
    return {
      roleHeadline: "Data-to-decision AI builder",
      foundations: ["Python", "SQL", "EDA", "Statistics"],
      specialization: ["Model training", "Feature engineering", "Evaluation", "Storytelling"],
      projects: [
        "Analytics copilot for CSV data",
        "Forecasting dashboard with explanations",
        "KPI anomaly detector with alerting",
      ],
    };
  }

  if (focusArea.includes("mlops")) {
    return {
      roleHeadline: "Production-minded ML systems engineer",
      foundations: ["Python", "APIs", "Docker", "Git"],
      specialization: ["Pipelines", "Deployment", "Monitoring", "Evaluation"],
      projects: [
        "Model API with deployment workflow",
        "Experiment tracker + metrics dashboard",
        "Monitoring-ready inference service",
      ],
    };
  }

  if (focusArea.includes("computer vision")) {
    return {
      roleHeadline: "Vision product developer",
      foundations: ["Python", "Images", "Data labeling", "APIs"],
      specialization: ["CNNs", "Detection", "Evaluation", "Deployment"],
      projects: [
        "Image classifier with confidence view",
        "Object detection demo",
        "Visual inspection assistant",
      ],
    };
  }

  return {
    roleHeadline: "AI application engineer",
    foundations: ["Python", "APIs", "Prompting", "Git"],
    specialization: ["RAG", "Evaluation", "Deployment", "UX thinking"],
    projects: [
      "AI career coach",
      "Document Q&A assistant",
      "Interview prep generator",
    ],
  };
}

function getHoursLabel(weeklyHours) {
  if (weeklyHours <= 6) return "light";
  if (weeklyHours <= 12) return "steady";
  return "aggressive";
}

function generateDemoRoadmap(currentProfile) {
  const timelineDays = Number(currentProfile.timeline || 90);
  const weeklyHours = Number(currentProfile.hoursPerWeek || 10);
  const focusArea = currentProfile.focusArea || "LLM Apps";
  const targetRole = currentProfile.targetRole || "AI Engineer";
  const track = getTrackConfig(currentProfile);
  const pace = getHoursLabel(weeklyHours);

  return normalizeRoadmap({
    id: `demo-${Date.now()}`,
    createdAt: new Date().toISOString(),
    title: `${targetRole} Career Path`,
    summary: `${currentProfile.name}, this plan turns your ${currentProfile.experienceLevel.toLowerCase()} starting point into a ${track.roleHeadline} path with a ${pace} study rhythm, visible portfolio output, and interview-ready proof of skill.`,
    targetRole,
    timelineDays,
    weeklyHours,
    focusArea,
    milestones: [
      {
        id: "foundations",
        phase: "Stage 1",
        title: "Build core foundations",
        duration: "Weeks 1-2",
        objective: `Build confidence in ${track.foundations.join(", ")} and establish a repeatable build workflow.`,
        tasks: [
          `Refresh the essentials: ${track.foundations.slice(0, 3).join(", ")}.`,
          `Create a daily practice loop with ${weeklyHours} hours/week and a single progress tracker.`,
          "Ship one tiny utility app and document what input, output, and edge cases it supports.",
        ],
        deliverable: "A starter project, a study system, and a reusable dev environment checklist.",
      },
      {
        id: "portfolio-apps",
        phase: "Stage 2",
        title: "Create portfolio proof",
        duration: "Weeks 3-5",
        objective: "Turn theory into visible product work that proves you can build, explain, and iterate.",
        tasks: [
          `Build project one: ${track.projects[0]}.`,
          `Build project two: ${track.projects[1]}.`,
          "For each build, add README notes covering the user problem, architecture, and tradeoffs.",
        ],
        deliverable: "Two portfolio-grade projects with screenshots, demos, and structured README writeups.",
      },
      {
        id: "data-and-eval",
        phase: "Stage 3",
        title: "Specialize and measure quality",
        duration: "Weeks 6-8",
        objective: `Go deeper on ${focusArea} by introducing evaluation, quality checks, and specialization skills.`,
        tasks: [
          `Study the specialization stack: ${track.specialization.join(", ")}.`,
          "Add one measurable quality loop: tests, rubric scoring, or manual evaluation criteria.",
          "Upgrade one existing project with better reliability, clarity, and user-facing feedback.",
        ],
        deliverable: "One upgraded specialty project with measurable improvement and evaluation notes.",
      },
      {
        id: "job-ready",
        phase: "Stage 4",
        title: "Production and deployment layer",
        duration: "Weeks 9-10",
        objective: "Move from nice demo to credible engineering work with deployment, polish, and operational thinking.",
        tasks: [
          "Deploy or package at least one project so someone else can try it.",
          "Add error states, loading states, and success criteria to the best project.",
          "Prepare a short architecture explanation for each major project decision.",
        ],
        deliverable: "A deployed flagship project with production-minded polish and architecture notes.",
      },
      {
        id: "launch",
        phase: "Stage 5",
        title: "Career launch system",
        duration: "Weeks 11-12",
        objective: "Package your work into a clear candidate story and start applying with feedback loops.",
        tasks: [
          "Rewrite your resume around shipped projects, measurable outputs, and technical ownership.",
          "Create a project pitch for each build: problem, approach, stack, tradeoffs, and next steps.",
          "Start a job tracker with applications, follow-ups, interview notes, and improvement tasks.",
        ],
        deliverable: "An application-ready portfolio, resume refresh, and repeatable job search system.",
      },
    ],
    weeklySystem: [
      "Use a 60/30/10 split: 60% building, 30% learning, 10% review and documentation.",
      "Every week must end with one visible output: commit, screenshot, demo clip, or project note.",
      "Keep a learning journal with 3 bullets after each session: what changed, what broke, what improved.",
    ],
    resources: [
      {
        name: "Anthropic API Docs",
        type: "docs",
        url: "https://docs.anthropic.com/",
        reason: "Learn the real request and response patterns for production-style app building.",
      },
      {
        name: "Python Official Tutorial",
        type: "docs",
        url: "https://docs.python.org/3/tutorial/",
        reason: "Solidify Python basics you'll reuse across projects.",
      },
      {
        name: focusArea === "LLM Apps" ? "LangChain Concepts" : "FastAPI",
        type: "tool",
        url: focusArea === "LLM Apps" ? "https://python.langchain.com/docs/introduction/" : "https://fastapi.tiangolo.com/",
        reason: "Useful for turning experiments into clean, structured product features.",
      },
      {
        name: "GitHub",
        type: "tool",
        url: "https://github.com/",
        reason: "Your portfolio needs visible, well-documented project history.",
      },
      {
        name: "Roadmap.sh",
        type: "article",
        url: "https://roadmap.sh/",
        reason: "Helpful for comparing your self-built plan against broader skill expectations.",
      },
    ],
    projects: [
      {
        title: track.projects[0],
        description: `A flagship project in the ${focusArea} track that demonstrates your ability to solve a real user problem.`,
        outcome: "Shows problem framing, interface design, core AI logic, and a documented outcome.",
      },
      {
        title: track.projects[1],
        description: "A second proof project focused on deeper workflows, user feedback, and stronger implementation detail.",
        outcome: "Shows iteration quality, edge-case handling, and a better explanation of tradeoffs.",
      },
      {
        title: track.projects[2],
        description: "A specialization project that makes your chosen path obvious to recruiters and interviewers.",
        outcome: "Creates a stronger niche narrative and gives you a deeper technical case study.",
      },
    ],
  });
}

function prepareRoadmap(roadmap, currentProfile) {
  const progress = { ...(roadmap.progress || {}) };
  const milestones = roadmap.milestones.map((milestone) => {
    const existing = Array.isArray(progress[milestone.id]) ? progress[milestone.id] : [];
    progress[milestone.id] = milestone.tasks.map((_, index) => Boolean(existing[index]));
    return milestone;
  });

  return {
    ...roadmap,
    profile: currentProfile,
    milestones,
    progress,
  };
}

function upsertRoadmap(items, roadmap) {
  return [roadmap, ...items.filter((item) => item.id !== roadmap.id)].slice(0, 8);
}

function getDailyQuestion(roadmap, seed) {
  const picked = pickFromBank(DAILY_QUESTION_BANK, seed) || DAILY_QUESTION_BANK[0];
  if (!roadmap?.milestones?.length) return picked;

  const milestone = roadmap.milestones.find((m) => m?.tasks?.length) || roadmap.milestones[0];
  const taskIndex = Math.max(0, seed % Math.max(1, milestone.tasks.length));
  const task = milestone.tasks[taskIndex] || "Complete one roadmap task";

  return {
    ...picked,
    prompt: `${picked.prompt}\n\nRoadmap context: ${milestone.title} → “${task}”`,
  };
}

function getTestSeries(roadmap, seed, difficulty = "Medium") {
  const count = 6;
  const questions = [];
  const bank = TEST_SERIES_MCQ_BANK[difficulty] || TEST_SERIES_MCQ_BANK.Medium;

  for (let i = 0; i < count; i += 1) {
    const picked = pickFromBank(bank, seed + i * 13);
    if (picked && !questions.find((q) => q.id === picked.id)) questions.push(picked);
  }

  const milestones = Array.isArray(roadmap?.milestones) ? roadmap.milestones : [];
  const milestonePickCount = Math.min(4, milestones.length);
  const offset = milestones.length ? Math.abs(seed) % milestones.length : 0;
  const pickedMilestones = milestonePickCount
    ? [...milestones.slice(offset), ...milestones.slice(0, offset)].slice(0, milestonePickCount)
    : [];

  const milestoneQuestions = pickedMilestones.length
    ? pickedMilestones.map((milestone, index) => {
        const deliverable = truncateText(milestone.deliverable || "A shipped deliverable with demo", 64);
        const objective = truncateText(milestone.objective || "A measurable outcome", 64);
        const bad1 = "Watched videos only";
        const bad2 = "Read notes only";
        const options = [deliverable, objective, bad1, bad2];
        return {
          id: `milestone-${milestone.id}`,
          title: `${milestone.phase} Checkpoint`,
          topic: milestone.title,
          question: `Which option best proves you completed "${milestone.title}"?`,
          options,
          correctIndex: 0,
          explanation: "Completion should be proven by a deliverable you can demo or share, not only consumption.",
          index: index + 1,
        };
      })
    : [];

  const baseQuestions = questions.map((item, index) => ({
    id: item.id,
    title: "Skill Test",
    topic: item.topic,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    index: milestoneQuestions.length + index + 1,
  }));

  return [...milestoneQuestions, ...baseQuestions].slice(0, Math.max(count, milestoneQuestions.length));
}

function getMilestoneProgress(roadmap) {
  if (!roadmap?.milestones?.length) return [];
  return roadmap.milestones.map((milestone) => {
    const done = (roadmap.progress[milestone.id] || []).filter(Boolean).length;
    const total = milestone.tasks.length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    return { id: milestone.id, title: milestone.title, done, total, percent };
  });
}

function getNextTask(roadmap) {
  if (!roadmap?.milestones?.length) return null;
  for (const milestone of roadmap.milestones) {
    const progress = roadmap.progress[milestone.id] || [];
    const nextIndex = progress.findIndex((item) => !item);
    if (nextIndex >= 0) {
      return {
        phase: milestone.phase,
        title: milestone.title,
        task: milestone.tasks[nextIndex],
      };
    }
  }
  return {
    phase: "Complete",
    title: "Roadmap complete",
    task: "All current tasks are done. Refresh the plan or create a more advanced next-step roadmap.",
  };
}

function getCareerPathSteps(roadmap) {
  if (!roadmap?.milestones?.length) return [];
  return roadmap.milestones.map((milestone) => {
    const progress = roadmap.progress[milestone.id] || [];
    const done = progress.filter(Boolean).length;
    const total = milestone.tasks.length;
    let status = "upcoming";
    if (done === total && total > 0) status = "complete";
    else if (done > 0) status = "active";

    return {
      id: milestone.id,
      phase: milestone.phase,
      title: milestone.title,
      duration: milestone.duration,
      status,
      done,
      total,
      deliverable: milestone.deliverable,
    };
  });
}

export default function App() {
  const { width, height } = useWindowDimensions();
  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);
  const [authError, setAuthError] = useState("");

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [currentRoadmap, setCurrentRoadmap] = useState(null);
  const [savedRoadmaps, setSavedRoadmaps] = useState([]);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compilerLanguage, setCompilerLanguage] = useState("JavaScript");
  const [compilerCode, setCompilerCode] = useState(COMPILER_TEMPLATES.JavaScript);
  const [compilerStdin, setCompilerStdin] = useState("");
  const [compilerOutput, setCompilerOutput] = useState("// Run code to see output");
  const [compilerRunning, setCompilerRunning] = useState(false);
  const [compilerViewMode, setCompilerViewMode] = useState("split"); // split | editor | output
  const [compilerFontSize, setCompilerFontSize] = useState(13);
  const [compilerShowInput, setCompilerShowInput] = useState(false);
  const [compilerMaximized, setCompilerMaximized] = useState(false);
  const [dailyAnswers, setDailyAnswers] = useState({});
  const [dailyAnswerDraft, setDailyAnswerDraft] = useState("");
  const [dailyQuestionSeed, setDailyQuestionSeed] = useState(0);
  const [testSeed, setTestSeed] = useState(0);
  const [learningStats, setLearningStats] = useState({ videosOpened: 0 });
  const [progressHistory, setProgressHistory] = useState({});
  const [coachMessages, setCoachMessages] = useState([]);
  const [coachDraft, setCoachDraft] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testTimerMs, setTestTimerMs] = useState(0);
  const [testTimerState, setTestTimerState] = useState("stopped"); // running | paused | stopped
  const testTimerBaseRef = useRef(0);
  const testTimerStartRef = useRef(null);
  const [testDifficulty, setTestDifficulty] = useState("Medium"); // Easy | Medium | Hard
  const [testPhase, setTestPhase] = useState("setup"); // setup | in_progress | finished
  const [testMcqAnswers, setTestMcqAnswers] = useState({});
  const [testReveal, setTestReveal] = useState(false);

  useEffect(() => {
    bootstrap();
  }, []);

  useEffect(() => {
    if (testTimerState !== "running") return;
    if (!testTimerStartRef.current) testTimerStartRef.current = Date.now();

    const handle = setInterval(() => {
      const start = testTimerStartRef.current || Date.now();
      setTestTimerMs(testTimerBaseRef.current + (Date.now() - start));
    }, 250);
    return () => clearInterval(handle);
  }, [testTimerState]);

  useEffect(() => {
    if (!authUser?.id) return;
    const handle = setTimeout(() => {
      saveCompilerPrefs({
        language: compilerLanguage,
        code: compilerCode,
        stdin: compilerStdin,
        viewMode: compilerViewMode,
        fontSize: compilerFontSize,
      });
    }, 400);
    return () => clearTimeout(handle);
  }, [
    authUser?.id,
    compilerLanguage,
    compilerCode,
    compilerStdin,
    compilerViewMode,
    compilerFontSize,
  ]);

  const completion = useMemo(() => {
    if (!currentRoadmap) return { total: 0, done: 0, percent: 0 };
    const total = currentRoadmap.milestones.reduce((sum, milestone) => sum + milestone.tasks.length, 0);
    const done = currentRoadmap.milestones.reduce((sum, milestone) => {
      const progress = currentRoadmap.progress[milestone.id] || [];
      return sum + progress.filter(Boolean).length;
    }, 0);
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
  }, [currentRoadmap]);

  const isDesktop = width >= 1100;
  const isTablet = width >= 760;
  const isNarrowPhone = width < 420;
  const compilerEditorMinHeight = Math.max(220, Math.min(420, Math.round(height * 0.38)));
  const compilerOutputMinHeight = Math.max(180, Math.min(340, Math.round(height * 0.28)));
  const currentDateLabel = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const navItems = SIDEBAR_SECTIONS.flatMap((section) => section.items);
  const activeNavItem = navItems.find((item) => item.id === activeNav) || navItems[0];
  const totalXp = completion.done * 120;
  const nextLevelXp = 1200;
  const levelProgress = Math.min(100, Math.round((totalXp / nextLevelXp) * 100));
  const todayKey = getLocalDateKey();
  const dailySeed = hashString(`${authUser?.id || "guest"}:${todayKey}:${completion.percent}`);
  const dailyQuestion = getDailyQuestion(currentRoadmap, dailyQuestionSeed || dailySeed);
  const testSeries = getTestSeries(currentRoadmap, testSeed || dailySeed, testDifficulty);
  const testAnsweredCount = Object.keys(testMcqAnswers || {}).length;
  const testCorrectCount = testSeries.reduce((sum, item) => {
    const picked = testMcqAnswers?.[item.id];
    return sum + (picked != null && picked === item.correctIndex ? 1 : 0);
  }, 0);
  const testTotalCount = Math.max(1, testSeries.length);
  const testPercent = Math.round((testCorrectCount / testTotalCount) * 100);
  const testIsComplete = testSeries.length > 0 && testAnsweredCount >= testSeries.length;
  const milestoneProgressData = getMilestoneProgress(currentRoadmap);
  const nextTask = getNextTask(currentRoadmap);
  const careerPathSteps = getCareerPathSteps(currentRoadmap);
  const loginMeta = useMemo(() => getLoginStreak(authUser?.loginDays), [authUser?.loginDays]);
  const isRoadmapNav = activeNav === "roadmap";
  const dailyAnswerCount = useMemo(
    () => Object.values(dailyAnswers || {}).filter((entry) => entry?.answer?.trim()).length,
    [dailyAnswers]
  );
  const activityWindow = useMemo(() => {
    const days = [];
    const loginDays = Array.isArray(authUser?.loginDays) ? new Set(authUser.loginDays) : new Set();
    for (let offset = 13; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = getLocalDateKey(date);
      const label = String(date.getDate());
      const tasks = Number(progressHistory?.[key]?.tasksDone || 0);
      const answered = Boolean(dailyAnswers?.[key]?.answer?.trim());
      const loggedIn = loginDays.has(key);
      days.push({ key, label, tasks, answered, loggedIn });
    }
    return days;
  }, [authUser?.loginDays, dailyAnswers, progressHistory]);
  const maxDailyTasks = useMemo(() => Math.max(1, ...activityWindow.map((day) => day.tasks || 0)), [activityWindow]);
  const maxDailyXpChart = useMemo(
    () => Math.max(1, ...activityWindow.map((day) => (day.tasks || 0) * 120)),
    [activityWindow]
  );
  const pageMeta = {
    dashboard: {
      title: "Build Your Career Path 🚀",
      subtitle: "Enter your goal and NeuralPath will generate your personalized roadmap instantly.",
    },
    roadmap: {
      title: "My Roadmap",
      subtitle: "Track milestones, deliverables, and portfolio progress in one place.",
    },
    learningPath: {
      title: "Learning Path",
      subtitle: "See the sequence of milestones, habits, and resources mapped to your plan.",
    },
    dailyQuestion: {
      title: "Daily Question",
      subtitle: "Use one focused prompt each day to sharpen your interview and product thinking.",
    },
    testSeries: {
      title: "Test Series",
      subtitle: "Review milestone checkpoints and practice explaining your work clearly.",
    },
    progressCharts: {
      title: "Progress Charts",
      subtitle: "Watch milestone completion, XP, and project output move together.",
    },
    videoResources: {
      title: "Video Resources",
      subtitle: "Open curated learning links from the roadmap and keep the study flow tight.",
    },
    codeCompiler: {
      title: "Code Compiler",
      subtitle: "Write, run, and iterate on small practice programs inside the dashboard.",
    },
    tips: {
      title: "Tips & Backup",
      subtitle: "Quick tips + export your data to your PC.",
    },
  };

  useEffect(() => {
    if (activeNav !== "testSeries") return;
    if (testPhase !== "in_progress") return;
    if (!testIsComplete) return;
    finalizeTestTimer();
    setTestPhase("finished");
  }, [activeNav, testIsComplete, testPhase]);
  const activeMeta = pageMeta[activeNav] || pageMeta.dashboard;
  const targetRoleChoice = TARGET_ROLES.includes(profile.targetRole) ? profile.targetRole : "Other";
  const compilerFileName = COMPILER_FILE_BY_LANGUAGE[compilerLanguage] || "main.txt";
  const videoRecommendations = useMemo(() => getVideoRecommendations(currentRoadmap, profile), [currentRoadmap, profile]);

  async function loadUsers() {
    const raw = await Storage.getItem(STORAGE_KEYS.users);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async function persistUsers(users) {
    await Storage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }

  async function recordLoginDay(userId) {
    const dateKey = getLocalDateKey();
    const users = await loadUsers();
    const nextUsers = users.map((user) => {
      if (user.id !== userId) return user;
      const loginDays = Array.isArray(user.loginDays) ? user.loginDays : [];
      const nextLoginDays = loginDays.includes(dateKey) ? loginDays : [dateKey, ...loginDays].slice(0, 365);
      return { ...user, loginDays: nextLoginDays, lastLoginAt: new Date().toISOString() };
    });

    await persistUsers(nextUsers);
    return nextUsers.find((user) => user.id === userId) || null;
  }

  async function hydrateUserData(user) {
    const userId = user?.id;
    if (!userId) return;

    const [
      storedProfile,
      storedCurrent,
      storedSaved,
      storedNav,
      storedDaily,
      storedSeed,
      storedStats,
      storedCoach,
      storedHistory,
      storedCompiler,
    ] =
      await Promise.all([
        Storage.getItem(userScopedKey(STORAGE_KEYS.profile, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.currentRoadmap, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.savedRoadmaps, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.activeNav, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.dailyAnswers, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.testSeries, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.learningStats, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.roadmapCoach, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.progressHistory, userId)),
        Storage.getItem(userScopedKey(STORAGE_KEYS.compilerPrefs, userId)),
      ]);

    const nextProfile = storedProfile
      ? JSON.parse(storedProfile)
      : { ...DEFAULT_PROFILE, name: user.name || "" };

    setProfile(nextProfile);
    setCurrentRoadmap(storedCurrent ? JSON.parse(storedCurrent) : null);
    setSavedRoadmaps(storedSaved ? JSON.parse(storedSaved) : []);
    setActiveNav(storedNav || "dashboard");

    const parsedDaily = storedDaily ? JSON.parse(storedDaily) : {};
    setDailyAnswers(parsedDaily && typeof parsedDaily === "object" ? parsedDaily : {});
    setTestSeed(storedSeed ? Number(storedSeed) : 0);
    setLearningStats(storedStats ? JSON.parse(storedStats) : { videosOpened: 0 });
    setProgressHistory(storedHistory ? JSON.parse(storedHistory) : {});
    setCoachMessages(storedCoach ? JSON.parse(storedCoach) : []);

    if (storedCompiler) {
      const parsed = JSON.parse(storedCompiler);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.language === "string") setCompilerLanguage(parsed.language);
        if (typeof parsed.code === "string") setCompilerCode(parsed.code);
        if (typeof parsed.stdin === "string") setCompilerStdin(parsed.stdin);
        if (typeof parsed.viewMode === "string") setCompilerViewMode(parsed.viewMode);
        if (typeof parsed.fontSize === "number") setCompilerFontSize(parsed.fontSize);
      }
    }

    const todayEntry = parsedDaily?.[getLocalDateKey()];
    setDailyAnswerDraft(todayEntry?.answer || "");
    setDailyQuestionSeed(0);
  }

  async function bootstrap() {
    setAuthLoading(true);
    setAuthError("");
    try {
      const sessionUserId = await Storage.getItem(STORAGE_KEYS.session);
      if (!sessionUserId) {
        setAuthUser(null);
        setProfile(DEFAULT_PROFILE);
        setCurrentRoadmap(null);
        setSavedRoadmaps([]);
        setActiveNav("dashboard");
        setDailyAnswers({});
        setTestSeed(0);
        setLearningStats({ videosOpened: 0 });
        setProgressHistory({});
        setCompilerLanguage("JavaScript");
        setCompilerCode(COMPILER_TEMPLATES.JavaScript);
        return;
      }

      const users = await loadUsers();
      const user = users.find((item) => item.id === sessionUserId);
      if (!user) {
        await Storage.removeItem(STORAGE_KEYS.session);
        setAuthUser(null);
        return;
      }

      const updated = (await recordLoginDay(user.id)) || user;
      setAuthUser(updated);
      await hydrateUserData(updated);
    } catch {
      setAuthError("Could not restore your session.");
      setAuthUser(null);
    } finally {
      setAuthLoading(false);
    }
  }

  function updateProfile(key, value) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function persistProfile(nextProfile) {
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.profile, userId), JSON.stringify(nextProfile));
  }

  async function persistSaved(items) {
    setSavedRoadmaps(items);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.savedRoadmaps, userId), JSON.stringify(items));
  }

  async function persistActiveNav(nextNav) {
    setActiveNav(nextNav);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.activeNav, userId), nextNav);
  }

  async function persistCurrent(roadmap) {
    setCurrentRoadmap(roadmap);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.currentRoadmap, userId), JSON.stringify(roadmap));
  }

  async function persistDaily(nextDaily) {
    setDailyAnswers(nextDaily);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.dailyAnswers, userId), JSON.stringify(nextDaily));
  }

  async function persistTestSeed(nextSeed) {
    setTestSeed(nextSeed);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.testSeries, userId), String(nextSeed));
  }

  async function persistLearningStats(nextStats) {
    setLearningStats(nextStats);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.learningStats, userId), JSON.stringify(nextStats));
  }

  async function persistProgressHistory(nextHistory) {
    setProgressHistory(nextHistory);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.progressHistory, userId), JSON.stringify(nextHistory));
  }

  async function saveCompilerPrefs(nextPrefs) {
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.compilerPrefs, userId), JSON.stringify(nextPrefs));
  }

  async function persistCoach(nextMessages) {
    setCoachMessages(nextMessages);
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.roadmapCoach, userId), JSON.stringify(nextMessages));
  }

  function formatTimer(ms) {
    const totalSeconds = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function startTestTimer() {
    if (testTimerState === "running") return;
    testTimerStartRef.current = Date.now();
    setTestTimerState("running");
  }

  function pauseTestTimer() {
    if (testTimerState !== "running") return;
    const start = testTimerStartRef.current || Date.now();
    testTimerBaseRef.current = testTimerBaseRef.current + (Date.now() - start);
    testTimerStartRef.current = null;
    setTestTimerMs(testTimerBaseRef.current);
    setTestTimerState("paused");
  }

  function stopTestTimer() {
    testTimerBaseRef.current = 0;
    testTimerStartRef.current = null;
    setTestTimerMs(0);
    setTestTimerState("stopped");
  }

  function finalizeTestTimer() {
    if (testTimerState === "running") {
      const start = testTimerStartRef.current || Date.now();
      testTimerBaseRef.current = testTimerBaseRef.current + (Date.now() - start);
    }
    testTimerStartRef.current = null;
    setTestTimerMs(testTimerBaseRef.current);
    setTestTimerState("stopped");
  }

  function resetTestAttempt(nextPhase = "setup") {
    setTestMcqAnswers({});
    setTestReveal(false);
    stopTestTimer();
    setTestPhase(nextPhase);
  }

  function startTestAttempt() {
    setTestMcqAnswers({});
    setTestReveal(false);

    testTimerBaseRef.current = 0;
    testTimerStartRef.current = Date.now();
    setTestTimerMs(0);
    setTestTimerState("running");

    setTestPhase("in_progress");
  }

  useEffect(() => {
    // Changing difficulty should reset the current attempt.
    resetTestAttempt("setup");
  }, [testDifficulty]);

  async function refreshTestSeries() {
    const jitter = Math.floor(Math.random() * 1000000);
    await persistTestSeed(Date.now() + jitter);
    resetTestAttempt("setup");
  }

  function refreshDailyQuestion() {
    const jitter = Math.floor(Math.random() * 1000000);
    setDailyQuestionSeed(Date.now() + jitter);
    setDailyAnswerDraft("");
  }

  async function saveDailyAnswer() {
    const dateKey = getLocalDateKey();
    const nextDaily = {
      ...dailyAnswers,
      [dateKey]: {
        questionId: dailyQuestion.id,
        answer: dailyAnswerDraft.trim(),
        savedAt: new Date().toISOString(),
      },
    };
    await persistDaily(nextDaily);
  }

  async function openVideoResource(url) {
    if (!url) return;
    try {
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.open(url, "_blank", "noopener,noreferrer");
        await persistLearningStats({ ...learningStats, videosOpened: (learningStats.videosOpened || 0) + 1 });
        return;
      }
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        setError("Could not open that link on this device.");
        return;
      }
      await Linking.openURL(url);
      await persistLearningStats({ ...learningStats, videosOpened: (learningStats.videosOpened || 0) + 1 });
    } catch {
      setError("Could not open that link.");
    }
  }

  function getRoadmapCoachReply(question) {
    const text = (question || "").trim();
    const lower = text.toLowerCase();
    if (!text) return "Ask me something about your roadmap, tasks, or progress.";

    const offTopicHints = ["joke", "movie", "song", "relationship", "girlfriend", "boyfriend", "crush", "politics", "stocks"];
    if (offTopicHints.some((hint) => lower.includes(hint))) {
      return "I can help only with your roadmap (milestones, tasks, resources, schedule, and progress). Ask a roadmap question.";
    }

    if (!currentRoadmap) {
      return "Generate a roadmap first (Roadmap tab). Then ask me things like: “What should I do next?” or “How do I finish Stage 1 this week?”";
    }

    if (lower.includes("next") || lower.includes("what should i do") || lower.includes("today")) {
      if (!nextTask) return "You’re done with all current tasks. Generate a new roadmap or pick a bigger project deliverable.";
      return [
        `Next best task: ${nextTask.phase} → ${nextTask.title}`,
        `Do now: ${nextTask.task}`,
        "",
        "If you want, tell me your available time today (minutes) and I’ll break it into steps.",
      ].join("\n");
    }

    if (lower.includes("schedule") || lower.includes("plan") || lower.includes("week")) {
      const weekly = currentRoadmap.weeklySystem?.length ? currentRoadmap.weeklySystem.slice(0, 6) : [];
      if (!weekly.length) return "Your roadmap doesn’t have a weekly system yet. Ask me: “Make a weekly plan for 10 hours/week.”";
      return ["Here’s your weekly system:", ...weekly.map((item, index) => `${index + 1}. ${item}`)].join("\n");
    }

    if (lower.includes("resource") || lower.includes("video") || lower.includes("youtube")) {
      const top = videoRecommendations.slice(0, 3);
      return [
        "Recommended YouTube topics for your track:",
        ...top.map((item, index) => `${index + 1}. ${item.name}`),
        "",
        "Open the Video Resources tab to click them.",
      ].join("\n");
    }

    if (lower.includes("progress") || lower.includes("complete") || lower.includes("completion")) {
      return [
        `Completion: ${completion.percent}% (${completion.done}/${completion.total} tasks)`,
        `XP: ${totalXp} (Level: ${levelProgress}%)`,
        "",
        "Tip: finish 1 small task per day for 7 days and you’ll see your streak + charts move fast.",
      ].join("\n");
    }

    return [
      "I can help with roadmap-only questions. Try one of these:",
      "- “What should I do next?”",
      "- “Make a weekly plan for my hours/week.”",
      "- “Suggest 3 YouTube videos for my track.”",
      "- “How do I increase my progress faster?”",
    ].join("\n");
  }

  async function sendCoachMessage() {
    const question = coachDraft.trim();
    if (!question) return;

    const now = new Date().toISOString();
    const nextMessages = [
      ...coachMessages,
      { id: `u-${Date.now()}`, role: "user", text: question, createdAt: now },
    ].slice(-40);

    setCoachDraft("");
    const reply = getRoadmapCoachReply(question);
    const withReply = [
      ...nextMessages,
      { id: `a-${Date.now() + 1}`, role: "assistant", text: reply, createdAt: new Date().toISOString() },
    ].slice(-40);

    await persistCoach(withReply);
  }

  async function login(email, password) {
    setAuthError("");
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setAuthError("Enter email and password.");
      return false;
    }

    const users = await loadUsers();
    const found = users.find((user) => user.email === normalizedEmail && user.password === password);
    if (!found) {
      setAuthError("Invalid email or password.");
      return false;
    }

    await Storage.setItem(STORAGE_KEYS.session, found.id);
    const updated = (await recordLoginDay(found.id)) || found;
    setAuthUser(updated);
    await hydrateUserData(updated);
    return true;
  }

  async function signup(name, email, password) {
    setAuthError("");
    const displayName = (name || "").trim();
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!displayName || !normalizedEmail || !password) {
      setAuthError("Enter name, email, and password.");
      return false;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return false;
    }

    const users = await loadUsers();
    if (users.some((user) => user.email === normalizedEmail)) {
      setAuthError("An account with that email already exists.");
      return false;
    }

    const nextUser = {
      id: `user-${Date.now()}`,
      name: displayName,
      email: normalizedEmail,
      password,
      loginDays: [],
      createdAt: new Date().toISOString(),
    };

    await persistUsers([nextUser, ...users].slice(0, 50));
    await Storage.setItem(STORAGE_KEYS.session, nextUser.id);
    const updated = (await recordLoginDay(nextUser.id)) || nextUser;
    setAuthUser(updated);
    await Storage.setItem(
      userScopedKey(STORAGE_KEYS.profile, updated.id),
      JSON.stringify({ ...DEFAULT_PROFILE, name: displayName })
    );
    await hydrateUserData(updated);
    return true;
  }

  async function logout() {
    await Storage.removeItem(STORAGE_KEYS.session);
    setAuthUser(null);
    setProfile(DEFAULT_PROFILE);
    setCurrentRoadmap(null);
    setSavedRoadmaps([]);
    setActiveNav("dashboard");
    setDailyAnswers({});
    setDailyAnswerDraft("");
    setTestSeed(0);
    setLearningStats({ videosOpened: 0 });
    setCoachMessages([]);
    setCoachDraft("");
  }

  async function generateRoadmap() {
    if (!profile.name.trim() || !profile.targetRole.trim()) {
      setError("Please enter your name and target role.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await persistProfile(profile);
      const roadmap = generateDemoRoadmap(profile);
      const prepared = prepareRoadmap(roadmap, profile);
      await persistCurrent(prepared);
      await persistSaved(upsertRoadmap(savedRoadmaps, prepared));
    } catch (requestError) {
      setError(requestError.message || "Could not generate the roadmap.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleTask(milestoneId, taskIndex) {
    if (!currentRoadmap) return;
    const currentMilestoneProgress = currentRoadmap.progress?.[milestoneId] || [];
    const before = Boolean(currentMilestoneProgress?.[taskIndex]);
    const next = {
      ...currentRoadmap,
      progress: {
        ...currentRoadmap.progress,
        [milestoneId]: currentMilestoneProgress.map((value, index) =>
          index === taskIndex ? !value : value
        ),
      },
    };

    await persistCurrent(next);
    await persistSaved(upsertRoadmap(savedRoadmaps, next));

    const after = Boolean(next.progress?.[milestoneId]?.[taskIndex]);
    const delta = after === before ? 0 : after ? 1 : -1;
    if (delta !== 0) {
      const dateKey = getLocalDateKey();
      const currentDay = progressHistory?.[dateKey] && typeof progressHistory[dateKey] === "object" ? progressHistory[dateKey] : {};
      const currentCount = Number(currentDay.tasksDone || 0);
      const nextCount = Math.max(0, currentCount + delta);
      await persistProgressHistory({ ...progressHistory, [dateKey]: { ...currentDay, tasksDone: nextCount } });
    }
  }

  async function openSavedRoadmap(id) {
    const found = savedRoadmaps.find((item) => item.id === id);
    if (!found) return;
    await persistCurrent(found);
    await persistActiveNav("roadmap");
  }

  async function deleteSavedRoadmap(id) {
    const next = savedRoadmaps.filter((item) => item.id !== id);
    await persistSaved(next);
    if (currentRoadmap?.id === id) {
      setCurrentRoadmap(null);
      await Storage.removeItem(STORAGE_KEYS.currentRoadmap);
    }
  }

  async function resetProgress() {
    if (!currentRoadmap) return;
    const next = prepareRoadmap(
      {
        ...currentRoadmap,
        progress: Object.fromEntries(
          currentRoadmap.milestones.map((milestone) => [milestone.id, milestone.tasks.map(() => false)])
        ),
      },
      currentRoadmap.profile || profile
    );

    await persistCurrent(next);
    await persistSaved(upsertRoadmap(savedRoadmaps, next));
  }

  async function exportRoadmap(format) {
    if (!currentRoadmap) {
      setError("Generate a roadmap first before exporting.");
      return;
    }

    const markdown = [
      `# ${currentRoadmap.title}`,
      "",
      currentRoadmap.summary,
      "",
      `- Target role: ${currentRoadmap.targetRole}`,
      `- Focus area: ${currentRoadmap.focusArea}`,
      `- Timeline: ${currentRoadmap.timelineDays} days`,
      `- Weekly hours: ${currentRoadmap.weeklyHours}`,
      "",
      "## Milestones",
      "",
      ...currentRoadmap.milestones.flatMap((milestone) => [
        `### ${milestone.phase}: ${milestone.title}`,
        "",
        `- Duration: ${milestone.duration}`,
        `- Objective: ${milestone.objective}`,
        `- Deliverable: ${milestone.deliverable}`,
        "",
        ...milestone.tasks.map((task) => `- ${task}`),
        "",
      ]),
    ].join("\n");

    await Share.share({
      title: currentRoadmap.title,
      message: format === "json" ? JSON.stringify(currentRoadmap, null, 2) : markdown,
    });
  }

  async function exportBackup() {
    const payload = {
      app: "NeuralPath",
      version: 1,
      exportedAt: new Date().toISOString(),
      user: authUser ? { id: authUser.id, name: authUser.name, email: authUser.email } : null,
      data: {
        profile,
        currentRoadmap,
        savedRoadmaps,
        activeNav,
        dailyAnswers,
        testSeed,
        learningStats,
        progressHistory,
        compiler: {
          language: compilerLanguage,
          code: compilerCode,
          stdin: compilerStdin,
          viewMode: compilerViewMode,
          fontSize: compilerFontSize,
        },
        coachMessages,
      },
    };

    const json = JSON.stringify(payload, null, 2);
    const fileName = `neuralpath-backup-${getLocalDateKey()}.json`;

    if (Platform.OS === "web" && typeof document !== "undefined") {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return;
    }

    await Share.share({ title: fileName, message: json });
  }

  async function handleNavPress(nextNav) {
    setMobileMenuOpen(false);
    if (nextNav !== "codeCompiler") setCompilerMaximized(false);
    await persistActiveNav(nextNav);
  }

  function loadCompilerTemplate(language) {
    setCompilerLanguage(language);
    setCompilerCode(COMPILER_TEMPLATES[language]);
    setCompilerOutput("// Template loaded. Press Run.");
  }

  async function runCompiler() {
    setCompilerRunning(true);
    setCompilerOutput("// Running...");
    if (isNarrowPhone && compilerViewMode === "editor") setCompilerViewMode("output");
    try {
      if (compilerLanguage === "HTML") {
        setCompilerOutput(
          [
            "HTML preview source loaded.",
            "",
            "Tip: Run `npm run web` to view HTML output in the browser.",
            "",
            compilerCode,
          ].join("\n")
        );
      } else {
        const pistonLanguageByName = {
          Python: "python",
          JavaScript: "javascript",
          Java: "java",
          C: "c",
          "C++": "cpp",
          Go: "go",
        };
        const pistonLanguage = pistonLanguageByName[compilerLanguage];
        if (!pistonLanguage) {
          setCompilerOutput(`Piston runner is not configured for ${compilerLanguage}.`);
          return;
        }

        const payload = {
          language: pistonLanguage,
          version: "*",
          code: compilerCode,
        };

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        let response;
        try {
          response = await fetch(COMPILER_PROXY_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }

        const text = await response.text();
        if (!response.ok) {
          const authHint =
            response.status === 401 || response.status === 403
              ? "\n\nTip: check your backend proxy / Piston config."
              : "";
          setCompilerOutput(
            [
              `Remote compiler error (${response.status}).`,
              "",
              `Endpoint: ${COMPILER_PROXY_URL}`,
              "",
              "Response:",
              text.slice(0, 2500) + authHint,
            ].join("\n")
          );
          return;
        }

        let data;
        try {
          data = JSON.parse(text);
        } catch {
          setCompilerOutput(["Remote compiler returned non-JSON.", "", text.slice(0, 2500)].join("\n"));
          return;
        }

        const stdout = typeof data?.run?.stdout === "string" ? data.run.stdout : "";
        const stderr = typeof data?.run?.stderr === "string" ? data.run.stderr : "";
        const preferredOutput = stdout || stderr || "";
        setCompilerOutput(preferredOutput ? preferredOutput.trimEnd() : "// (no output)");
      }
    } catch (runError) {
      const message = runError?.message ? String(runError.message) : String(runError);
      const stack = runError?.stack ? String(runError.stack) : "";
      const extra =
        message.toLowerCase().includes("abort") || message.toLowerCase().includes("aborted")
          ? "\n\nTip: Remote runner needs internet. If it keeps timing out, retry in a moment."
          : "";
      setCompilerOutput(["Error:", message + extra, stack ? `\nStack:\n${stack}` : ""].join("\n").trim());
    } finally {
      setCompilerRunning(false);
    }
  }

  function renderChoiceRow(label, value, options, onChange) {
    return (
      <View style={styles.fieldBlock}>
        <Text style={styles.label}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionRow}>
          {options.map((option) => (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[styles.optionChip, value === option && styles.optionChipActive]}
            >
              <Text style={[styles.optionChipText, value === option && styles.optionChipTextActive]}>
                {option}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  if (authLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        <View style={[styles.screen, { justifyContent: "center", alignItems: "center" }]}>
          <ActivityIndicator color="#63d2ff" />
          <Text style={[styles.muted, { marginTop: 12 }]}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!authUser) {
    return <AuthScreen onLogin={login} onSignup={signup} error={authError} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.appShell}>
        {isDesktop && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarBrand}>
              <View style={styles.logoImageWrap}>
                <Image source={APP_LOGO} style={styles.logoImage} resizeMode="contain" />
              </View>
              <View>
                <Text style={styles.sidebarBrandTitle}>NeuralPath</Text>
                <Text style={styles.sidebarBrandSub}>AI Career Roadmap</Text>
              </View>
            </View>

              <View style={styles.sidebarSections}>
                {SIDEBAR_SECTIONS.map((section) => (
                  <View key={section.title} style={styles.navSection}>
                    <Text style={styles.navSectionTitle}>{section.title}</Text>
                    {section.items.map((item) => {
                      const active = activeNav === item.id;
                      return (
                        <Pressable
                          key={item.label}
                          onPress={() => handleNavPress(item.id)}
                          style={({ pressed }) => [
                            styles.navItem,
                            pressed && styles.navItemPressed,
                            active && styles.navItemActive,
                          ]}
                        >
                          <Text style={[styles.navIcon, active && styles.navIconActive]}>{item.icon}</Text>
                          <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>

            <View style={styles.sidebarFooter}>
              <View style={styles.levelCard}>
                <Text style={styles.levelEmoji}>🌱</Text>
                <View style={{ flex: 1 }}>
                  <View style={styles.levelRow}>
                    <Text style={styles.levelTitle}>Novice</Text>
                    <Text style={styles.levelTag}>Lv.1</Text>
                  </View>
                  <Text style={styles.levelSub}>{Math.max(0, nextLevelXp - totalXp)} XP to Apprentice</Text>
                  <View style={styles.sidebarProgressTrack}>
                    <View style={[styles.sidebarProgressFill, { width: `${levelProgress}%` }]} />
                  </View>
                </View>
              </View>
              <Text style={styles.sidebarMeta}>Total XP</Text>
              <View style={styles.sidebarProgressTrack}>
                <View style={[styles.sidebarProgressFill, { width: `${levelProgress}%` }]} />
              </View>
              <Text style={styles.sidebarStreak}>{completion.done} tasks completed</Text>
            </View>
          </View>
        )}

        <View style={styles.mainPane}>
          <View style={styles.topbar}>
            <Text style={styles.topbarTitle}>{activeNavItem.label}</Text>
            <View style={styles.topbarRight}>
              {isTablet && (
                <View style={styles.connectedPill}>
                  <View style={styles.connectedDot} />
                  <Text style={styles.connectedText}>Connected</Text>
                </View>
              )}
              {isTablet && (
                <View style={styles.datePill}>
                  <Text style={styles.datePillText}>{currentDateLabel}</Text>
                </View>
              )}
              <View style={styles.profilePill}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>{(authUser.name || "U").slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Text style={styles.profileName}>{authUser.name}</Text>
                  <Text style={styles.profileEmail} numberOfLines={1}>
                    {authUser.email}
                  </Text>
                </View>
              </View>
              <Pressable onPress={logout} style={styles.logoutButton}>
                <Text style={styles.logoutText}>Logout</Text>
              </Pressable>
            </View>
          </View>

          {!isDesktop && (
            <View style={styles.mobileTopBar}>
              <Pressable onPress={() => setMobileMenuOpen(true)} style={styles.mobileMenuButton}>
                <Text style={styles.mobileMenuIcon}>Menu</Text>
              </Pressable>
              <View style={styles.mobileTopBarBrand}>
                <Image source={APP_LOGO} style={styles.mobileTopBarLogo} resizeMode="contain" />
                <View>
                  <Text style={styles.mobileTopBarTitle}>NeuralPath</Text>
                  <Text style={styles.mobileTopBarSub}>AI Career Roadmap</Text>
                </View>
              </View>
              <View style={{ width: 34 }} />
            </View>
          )}

          {!isDesktop && mobileMenuOpen && (
            <View style={styles.mobileDrawerOverlay}>
              <Pressable style={styles.mobileDrawerBackdrop} onPress={() => setMobileMenuOpen(false)} />
              <View style={styles.mobileDrawer}>
                <View style={styles.sidebarBrand}>
                  <View style={styles.logoImageWrap}>
                    <Image source={APP_LOGO} style={styles.logoImage} resizeMode="contain" />
                  </View>
                  <View>
                    <Text style={styles.sidebarBrandTitle}>NeuralPath</Text>
                    <Text style={styles.sidebarBrandSub}>AI Career Roadmap</Text>
                  </View>
                </View>

                <View style={styles.sidebarSections}>
                  {SIDEBAR_SECTIONS.map((section) => (
                    <View key={section.title} style={styles.navSection}>
                      <Text style={styles.navSectionTitle}>{section.title}</Text>
                      {section.items.map((item) => {
                        const active = activeNav === item.id;
                        return (
                          <Pressable
                            key={item.label}
                            onPress={() => handleNavPress(item.id)}
                            style={({ pressed }) => [
                              styles.navItem,
                              pressed && styles.navItemPressed,
                              active && styles.navItemActive,
                            ]}
                          >
                            <Text style={[styles.navIcon, active && styles.navIconActive]}>{item.icon}</Text>
                            <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>

                <View style={styles.sidebarFooter}>
                  <View style={styles.levelCard}>
                    <Text style={styles.levelEmoji}>ðŸŒ±</Text>
                    <View style={{ flex: 1 }}>
                      <View style={styles.levelRow}>
                        <Text style={styles.levelTitle}>Novice</Text>
                        <Text style={styles.levelTag}>Lv.1</Text>
                      </View>
                      <Text style={styles.levelSub}>{Math.max(0, nextLevelXp - totalXp)} XP to Apprentice</Text>
                      <View style={styles.sidebarProgressTrack}>
                        <View style={[styles.sidebarProgressFill, { width: `${levelProgress}%` }]} />
                      </View>
                    </View>
                  </View>
                  <Pressable onPress={logout} style={styles.logoutButton}>
                    <Text style={styles.logoutText}>Logout</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          <ScrollView
            style={styles.screen}
            contentContainerStyle={[
              styles.mainContent,
              activeNav === "codeCompiler" && compilerMaximized && styles.mainContentMaximized,
            ]}
          >
            {!(activeNav === "codeCompiler" && compilerMaximized) && (
              <View style={styles.pageIntro}>
                <Text style={styles.pageTitle}>{activeMeta.title}</Text>
                <Text style={styles.pageSubtitle}>{activeMeta.subtitle}</Text>
              </View>
            )}

            {(activeNav === "dashboard" || activeNav === "roadmap") && (
            <>
            <View style={[styles.heroGrid, isTablet && styles.heroGridDesktop]}>
              <View style={[styles.heroMetricCard, styles.heroMetricPrimary]}>
                <Text style={styles.heroMetricLabel}>Target Role</Text>
                <Text style={styles.heroMetricValue}>{profile.targetRole ? profile.targetRole : "Pick a role"}</Text>
                <Text style={styles.heroMetricSub}>{profile.focusArea} path</Text>
              </View>
              <View style={styles.heroMetricCard}>
                <Text style={styles.heroMetricLabel}>Current Progress</Text>
                <Text style={styles.heroMetricValue}>{completion.percent}%</Text>
                <Text style={styles.heroMetricSub}>{completion.done}/{completion.total} tasks complete</Text>
              </View>
              <View style={styles.heroMetricCard}>
                <Text style={styles.heroMetricLabel}>Weekly Capacity</Text>
                <Text style={styles.heroMetricValue}>{profile.hoursPerWeek} hrs</Text>
                <Text style={styles.heroMetricSub}>sustainable study rhythm</Text>
              </View>
            </View>

            <View style={styles.dashboardCard}>
              {activeNav === "dashboard" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.innerPanel}>
                  <Text style={styles.panelTitle}>Today Focus</Text>
                  <View style={styles.focusCard}>
                    <Text style={styles.kicker}>{nextTask ? nextTask.phase : "Start"}</Text>
                    <Text style={styles.focusTitle}>{nextTask ? nextTask.title : "Create your roadmap"}</Text>
                    <Text style={styles.focusBody}>
                      {nextTask ? nextTask.task : "Fill in your profile and generate a roadmap to see the best next action."}
                    </Text>
                  </View>
                </View>
                <View style={styles.innerPanel}>
                  <Text style={styles.panelTitle}>Career Path Stages</Text>
                  <View style={styles.pathRail}>
                    {careerPathSteps.length ? (
                      careerPathSteps.map((step, index) => (
                        <View key={step.id} style={styles.pathStep}>
                          <View
                            style={[
                              styles.pathDot,
                              step.status === "complete" && styles.pathDotComplete,
                              step.status === "active" && styles.pathDotActive,
                            ]}
                          >
                            <Text style={styles.pathDotText}>{index + 1}</Text>
                          </View>
                          <View style={styles.pathContent}>
                            <Text style={styles.pathTitle}>{step.title}</Text>
                            <Text style={styles.pathMeta}>{step.phase} | {step.duration}</Text>
                            <Text style={styles.pathSub}>{step.done}/{step.total} tasks • {step.deliverable}</Text>
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.muted}>Generate a roadmap to unlock your staged career path.</Text>
                    )}
                  </View>
                </View>
              </View>
              )}

              {isRoadmapNav && (
                <>
                  <View style={[styles.formGrid, isTablet && styles.formGridDesktop]}>
                    <Field label="Name" style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      <TextInput
                        value={profile.name}
                        onChangeText={(value) => updateProfile("name", value)}
                        placeholder="Your name"
                        placeholderTextColor="#53698d"
                        style={styles.input}
                      />
                    </Field>

                    <Field label="Target Role" style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      <View style={styles.roleGrid}>
                        {TARGET_ROLES.map((role) => {
                          const active = targetRoleChoice === role;
                          return (
                            <Pressable
                              key={role}
                              onPress={() => updateProfile("targetRole", role)}
                              style={[styles.roleChip, active && styles.roleChipActive]}
                            >
                              <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>{role}</Text>
                            </Pressable>
                          );
                        })}
                        <Pressable
                          onPress={() => {
                            if (TARGET_ROLES.includes(profile.targetRole)) updateProfile("targetRole", "");
                          }}
                          style={[styles.roleChip, targetRoleChoice === "Other" && styles.roleChipActive]}
                        >
                          <Text
                            style={[
                              styles.roleChipText,
                              targetRoleChoice === "Other" && styles.roleChipTextActive,
                            ]}
                          >
                            Other
                          </Text>
                        </Pressable>
                      </View>
                      {targetRoleChoice === "Other" && (
                        <TextInput
                          value={profile.targetRole}
                          onChangeText={(value) => updateProfile("targetRole", value)}
                          placeholder="Type your target role (e.g. Robotics Engineer)"
                          placeholderTextColor="#53698d"
                          style={[styles.input, { marginTop: 10 }]}
                        />
                      )}
                    </Field>

                    <View style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      {renderChoiceRow("Experience Level", profile.experienceLevel, EXPERIENCE_LEVELS, (value) =>
                        updateProfile("experienceLevel", value)
                      )}
                    </View>

                    <View style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      {renderChoiceRow("Timeline (days)", profile.timeline, TIMELINES, (value) =>
                        updateProfile("timeline", value)
                      )}
                    </View>

                    <View style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      {renderChoiceRow("Primary Track", profile.focusArea, FOCUS_AREAS, (value) =>
                        updateProfile("focusArea", value)
                      )}
                    </View>

                    <View style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      {renderChoiceRow("Primary Language", profile.primaryLanguage, PRIMARY_LANGUAGES, (value) =>
                        updateProfile("primaryLanguage", value)
                      )}
                    </View>

                    <Field label="Hours / Week" style={[styles.gridField, isTablet && styles.gridFieldHalf]}>
                      <TextInput
                        value={profile.hoursPerWeek}
                        onChangeText={(value) => updateProfile("hoursPerWeek", value.replace(/[^0-9]/g, ""))}
                        placeholder="e.g. 10"
                        placeholderTextColor="#53698d"
                        style={styles.input}
                        keyboardType="numeric"
                      />
                    </Field>
                  </View>

                  <Field label="Current Skills (optional)">
                    <TextInput
                      value={profile.background}
                      onChangeText={(value) => updateProfile("background", value)}
                      placeholder="e.g. I know basic HTML/CSS + beginner Python..."
                      placeholderTextColor="#53698d"
                      style={[styles.input, styles.textarea, styles.largeTextarea]}
                      multiline
                    />
                  </Field>

                  <Field label="Career Goals">
                    <TextInput
                      value={profile.goals}
                      onChangeText={(value) => updateProfile("goals", value)}
                      placeholder="What outcome do you want in 30/60/90 days?"
                      placeholderTextColor="#53698d"
                      style={[styles.input, styles.textarea]}
                      multiline
                    />
                  </Field>

                  <Field label="Constraints (optional)">
                    <TextInput
                      value={profile.constraints}
                      onChangeText={(value) => updateProfile("constraints", value)}
                      placeholder="Budget, schedule, preferred learning style..."
                      placeholderTextColor="#53698d"
                      style={[styles.input, styles.textarea]}
                      multiline
                    />
                  </Field>

                  {!!error && (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <View style={styles.buttonRow}>
                    <ActionButton
                      title={loading ? "Generating..." : "Generate Roadmap"}
                      onPress={generateRoadmap}
                      primary
                      disabled={loading}
                    />
                    <ActionButton title="Load Sample" onPress={() => setProfile(SAMPLE_PROFILE)} />
                  </View>

                  {loading && (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color="#63d2ff" />
                      <Text style={styles.loadingText}>Generating roadmap...</Text>
                    </View>
                  )}
                </>
              )}
            </View>

            {isRoadmapNav ? (
            <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Saved Roadmaps</Text>
                <View style={styles.buttonRow}>
                  <ActionButton
                    title={Platform.OS === "web" ? "Download Backup" : "Share Backup"}
                    onPress={exportBackup}
                    primary
                  />
                </View>
                {!savedRoadmaps.length ? (
                  <Text style={styles.muted}>No saved roadmap yet. Generate one to keep it here.</Text>
                ) : (
                  savedRoadmaps.map((item) => {
                    const total = item.milestones.reduce((sum, milestone) => sum + milestone.tasks.length, 0);
                    const done = item.milestones.reduce((sum, milestone) => {
                      const progress = item.progress[milestone.id] || [];
                      return sum + progress.filter(Boolean).length;
                    }, 0);
                    const percent = total ? Math.round((done / total) * 100) : 0;

                    return (
                      <View key={item.id} style={styles.savedCard}>
                        <View style={styles.savedHeader}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.savedTitle}>{item.title}</Text>
                            <Text style={styles.savedMeta}>{item.targetRole} | {item.focusArea}</Text>
                          </View>
                          <View style={styles.percentPill}>
                            <Text style={styles.percentPillText}>{percent}%</Text>
                          </View>
                        </View>
                        <View style={styles.inlineActions}>
                          <MiniButton title="Open" onPress={() => openSavedRoadmap(item.id)} />
                          <MiniButton title="Delete" onPress={() => deleteSavedRoadmap(item.id)} danger />
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              {!currentRoadmap ? (
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Roadmap Preview</Text>
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>Your roadmap will appear here.</Text>
                    <Text style={styles.muted}>
                      Generate a plan to see milestones, projects, resources, progress tracking, and exports.
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.panelCard}>
                  <View style={styles.sectionRow}>
                    <Text style={styles.panelTitle}>Current Roadmap</Text>
                    <Text style={styles.percentText}>{completion.percent}% complete</Text>
                  </View>

                  <Text style={styles.roadmapTitle}>{currentRoadmap.title}</Text>
                  <Text style={styles.sectionSubtitle}>{currentRoadmap.summary}</Text>

	                  <View style={styles.chipWrap}>
	                    <InfoChip label={currentRoadmap.targetRole} />
	                    <InfoChip label={currentRoadmap.focusArea} />
	                    <InfoChip label={`Lang: ${(currentRoadmap.profile?.primaryLanguage || profile.primaryLanguage || "N/A")}`} />
	                    <InfoChip label={`${currentRoadmap.timelineDays} day plan`} />
	                    <InfoChip label={`${currentRoadmap.weeklyHours} hrs/week`} />
	                    {!!(currentRoadmap.profile?.goals || profile.goals) && <InfoChip label="Goals saved" />}
	                  </View>

                  <View style={styles.statsRow}>
                    <StatCard label="Milestones" value={String(currentRoadmap.milestones.length)} />
                    <StatCard label="Projects" value={String(currentRoadmap.projects.length)} />
                    <StatCard label="Completion" value={`${completion.percent}%`} />
                  </View>

                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${completion.percent}%` }]} />
                  </View>

                  <View style={styles.buttonRow}>
                    <ActionButton title="Share JSON" onPress={() => exportRoadmap("json")} />
                    <ActionButton title="Share Markdown" onPress={() => exportRoadmap("md")} />
                    <ActionButton title="Reset Progress" onPress={resetProgress} danger />
                  </View>

                  {currentRoadmap.milestones.map((milestone, milestoneIndex) => (
                    <View key={milestone.id} style={styles.milestoneCard}>
                      <View style={styles.milestoneTop}>
                        <View style={styles.phaseBadge}>
                          <Text style={styles.phaseBadgeText}>{milestoneIndex + 1}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.kicker}>{milestone.phase} | {milestone.duration}</Text>
                          <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                          <Text style={styles.muted}>{milestone.objective}</Text>
                        </View>
                      </View>

                      <View style={styles.taskList}>
                        {milestone.tasks.map((task, taskIndex) => {
                          const checked = currentRoadmap.progress[milestone.id]?.[taskIndex];
                          return (
                            <Pressable
                              key={`${milestone.id}-${taskIndex}`}
                              onPress={() => toggleTask(milestone.id, taskIndex)}
                              style={styles.taskRow}
                            >
                              <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                                {checked ? <Text style={styles.checkboxTick}>+</Text> : null}
                              </View>
                              <Text style={[styles.taskText, checked && styles.taskTextDone]}>{task}</Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <View style={styles.deliverableBox}>
                        <Text style={styles.deliverableLabel}>Deliverable</Text>
                        <Text style={styles.muted}>{milestone.deliverable}</Text>
                      </View>
                    </View>
                  ))}

                  <View style={[styles.lowerGrid, isTablet && styles.resourcesGridDesktop]}>
                    <View style={styles.innerPanel}>
                      <Text style={styles.panelTitle}>Weekly System</Text>
                      {currentRoadmap.weeklySystem.map((item, index) => (
                        <View key={`${item}-${index}`} style={styles.listCard}>
                          <Text style={styles.listIndex}>{index + 1}</Text>
                          <Text style={styles.listText}>{item}</Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.innerPanel}>
                      <Text style={styles.panelTitle}>Resources</Text>
                      {currentRoadmap.resources.map((resource, index) => (
                        <Pressable
                          key={`${resource.name}-${index}`}
                          onPress={() => resource.url && openVideoResource(resource.url)}
                          style={styles.resourceCard}
                        >
                          <Text style={styles.kicker}>{resource.type || "resource"}</Text>
                          <Text style={styles.resourceTitle}>{resource.name}</Text>
                          <Text style={styles.muted}>{resource.reason}</Text>
                          {!!resource.url && <Text style={styles.linkText}>{resource.url}</Text>}
                        </Pressable>
                      ))}
                    </View>
                  </View>

                  <View style={styles.innerPanel}>
                    <Text style={styles.panelTitle}>Portfolio Projects</Text>
                    {currentRoadmap.projects.map((project, index) => (
                      <View key={`${project.title}-${index}`} style={styles.projectCard}>
                        <Text style={styles.projectTitle}>{project.title}</Text>
                        <Text style={styles.muted}>{project.description}</Text>
                        <View style={styles.deliverableBox}>
                          <Text style={styles.deliverableLabel}>Outcome</Text>
                          <Text style={styles.muted}>{project.outcome}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
            ) : (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Learning Summary</Text>
                  <View style={styles.statsRow}>
                    <StatCard label="Login Days" value={String(loginMeta.total)} />
                    <StatCard label="Streak" value={`${loginMeta.streak}d`} />
                    <StatCard label="Videos Opened" value={String(learningStats.videosOpened || 0)} />
                  </View>
                  <View style={styles.statsRow}>
                    <StatCard label="Daily Answers" value={String(dailyAnswerCount)} />
                    <StatCard label="Tasks Done" value={String(completion.done)} />
                    <StatCard label="Total XP" value={String(totalXp)} />
                  </View>
                  <View style={styles.buttonRow}>
                    <ActionButton title="Go to Roadmap" primary onPress={() => handleNavPress("roadmap")} />
                    <ActionButton title="View Progress" onPress={() => handleNavPress("progressCharts")} />
                  </View>
                </View>
              </View>
            )}
            </>
            )}

            {activeNav === "roadmap" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Roadmap AI Coach</Text>
                  <Text style={styles.muted}>
                    This assistant answers only roadmap-related questions (tasks, schedule, resources, and progress).
                  </Text>
                  <View style={styles.coachChat}>
                    {!coachMessages.length ? (
                      <View style={styles.emptyState}>
                        <Text style={styles.emptyTitle}>Ask your first roadmap question.</Text>
                        <Text style={styles.muted}>Try: “What should I do next?”</Text>
                      </View>
                    ) : (
                      coachMessages.map((msg) => (
                        <View
                          key={msg.id}
                          style={[
                            styles.coachBubble,
                            msg.role === "user" ? styles.coachBubbleUser : styles.coachBubbleAssistant,
                          ]}
                        >
                          <Text style={styles.coachBubbleRole}>{msg.role === "user" ? "You" : "Coach"}</Text>
                          <Text style={styles.coachBubbleText}>{msg.text}</Text>
                        </View>
                      ))
                    )}
                  </View>
                  <View style={styles.coachComposer}>
                    <TextInput
                      value={coachDraft}
                      onChangeText={setCoachDraft}
                      placeholder="Ask about your roadmap..."
                      placeholderTextColor="#53698d"
                      style={[styles.input, { flex: 1, marginBottom: 0 }]}
                      multiline
                    />
                    <Pressable onPress={sendCoachMessage} style={styles.coachSend}>
                      <Text style={styles.coachSendText}>Send</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
            {activeNav === "learningPath" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Milestones</Text>
                  {!currentRoadmap ? (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyTitle}>Generate a roadmap first.</Text>
                    </View>
                  ) : (
                    currentRoadmap.milestones.map((milestone, index) => (
                      <View key={milestone.id} style={styles.milestoneCard}>
                        <Text style={styles.kicker}>{milestone.phase} | {milestone.duration}</Text>
                        <Text style={styles.milestoneTitle}>{index + 1}. {milestone.title}</Text>
                        <Text style={styles.muted}>{milestone.objective}</Text>
                        <Text style={styles.pathSub}>
                          {(currentRoadmap.progress[milestone.id] || []).filter(Boolean).length}/{milestone.tasks.length} tasks complete
                        </Text>
                        {milestone.tasks.slice(0, 3).map((task, taskIndex) => {
                          const checked = currentRoadmap.progress[milestone.id]?.[taskIndex];
                          return (
                            <Pressable
                              key={`${milestone.id}-${taskIndex}`}
                              onPress={() => toggleTask(milestone.id, taskIndex)}
                              style={styles.taskRow}
                            >
                              <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                                {checked ? <Text style={styles.checkboxTick}>+</Text> : null}
                              </View>
                              <Text style={[styles.taskText, checked && styles.taskTextDone]}>{task}</Text>
                            </Pressable>
                          );
                        })}

                        <View style={styles.learnGuideCard}>
                          <Text style={styles.learnGuideTitle}>How To Learn This</Text>
                          <Text style={styles.muted}>
                            Theory: {truncateText(milestone.objective || "Understand the core idea, then implement it once.", 140)}
                          </Text>
                          <View style={{ marginTop: 10, gap: 8 }}>
                            <View style={styles.listCard}>
                              <Text style={styles.listIndex}>1</Text>
                              <Text style={styles.listText}>
                                Read/skim: definitions + common failure modes. Write 5 bullet notes.
                              </Text>
                            </View>
                            <View style={styles.listCard}>
                              <Text style={styles.listIndex}>2</Text>
                              <Text style={styles.listText}>
                                Build: implement a tiny version of the deliverable (even a CLI or minimal UI).
                              </Text>
                            </View>
                            <View style={styles.listCard}>
                              <Text style={styles.listIndex}>3</Text>
                              <Text style={styles.listText}>
                                Test yourself: do the Test Series at {testDifficulty} and explain your approach out loud.
                              </Text>
                            </View>
                          </View>

                          <View style={{ marginTop: 12 }} />
                          <Text style={styles.learnGuideTitle}>Best Videos</Text>
                          {(videoRecommendations || []).slice(0, 2).map((rec, recIndex) => (
                            <Pressable
                              key={`${milestone.id}-rec-${recIndex}`}
                              onPress={() => rec.url && openVideoResource(rec.url)}
                              style={styles.resourceCard}
                            >
                              <Text style={styles.kicker}>{rec.type || "video"}</Text>
                              <Text style={styles.resourceTitle}>{rec.name}</Text>
                              <Text style={styles.muted}>{rec.reason}</Text>
                              {!!rec.url && <Text style={styles.linkText}>{rec.url}</Text>}
                            </Pressable>
                          ))}
                          <Text style={styles.compilerFootnote}>
                            If nothing matches perfectly, open Video Resources and search using this milestone title.
                          </Text>

                          <View style={styles.buttonRow}>
                            <ActionButton title="Open Test Series" onPress={() => handleNavPress("testSeries")} />
                            <ActionButton title="Open Compiler" primary onPress={() => handleNavPress("codeCompiler")} />
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </View>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Study System & Resources</Text>
                  {!currentRoadmap ? (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyTitle}>No learning path yet.</Text>
                    </View>
                  ) : (
                    <>
                      {currentRoadmap.weeklySystem.map((item, index) => (
                        <View key={`${item}-${index}`} style={styles.listCard}>
                          <Text style={styles.listIndex}>{index + 1}</Text>
                          <Text style={styles.listText}>{item}</Text>
                        </View>
                      ))}
                      {currentRoadmap.resources.map((resource, index) => (
                        <Pressable
                          key={`${resource.name}-${index}`}
                          onPress={() => resource.url && openVideoResource(resource.url)}
                          style={styles.resourceCard}
                        >
                          <Text style={styles.kicker}>{resource.type || "resource"}</Text>
                          <Text style={styles.resourceTitle}>{resource.name}</Text>
                          <Text style={styles.muted}>{resource.reason}</Text>
                          {!!resource.url && <Text style={styles.linkText}>{resource.url}</Text>}
                        </Pressable>
                      ))}
                    </>
                  )}
                </View>
              </View>
            )}

            {activeNav === "dailyQuestion" && (
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>{dailyQuestion.title}</Text>
                <View style={styles.questionCard}>
                  <Text style={styles.questionPrompt}>{dailyQuestion.prompt}</Text>
                </View>
                <Field label="Your Answer">
                  <TextInput
                    value={dailyAnswerDraft}
                    onChangeText={setDailyAnswerDraft}
                    placeholder="Write your answer here..."
                    placeholderTextColor="#53698d"
                    style={[styles.input, styles.textarea, { minHeight: 120 }]}
                    multiline
                  />
                </Field>
                <View style={styles.buttonRow}>
                  <ActionButton title="Save Answer" primary onPress={saveDailyAnswer} />
                  <ActionButton title="New Question" onPress={refreshDailyQuestion} />
                </View>
                {!!dailyAnswers?.[todayKey]?.savedAt && (
                  <Text style={styles.muted}>Saved for {todayKey}</Text>
                )}
                <View style={styles.deliverableBox}>
                  <Text style={styles.deliverableLabel}>What a strong answer includes</Text>
                  <Text style={styles.muted}>{dailyQuestion.answer}</Text>
                </View>
              </View>
            )}

            {activeNav === "testSeries" && (
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Test Series</Text>

                {testPhase === "setup" ? (
                  <>
                    <Text style={styles.muted}>Pick a difficulty level, then press Start to begin the test.</Text>
                    <View style={styles.buttonRow}>
                      {["Easy", "Medium", "Hard"].map((level) => (
                        <Pressable
                          key={level}
                          onPress={() => setTestDifficulty(level)}
                          style={[styles.compilerToolPill, testDifficulty === level && styles.compilerToolPillActive]}
                        >
                          <Text
                            style={[
                              styles.compilerToolPillText,
                              testDifficulty === level && styles.compilerToolPillTextActive,
                            ]}
                          >
                            {level}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    <View style={styles.buttonRow}>
                      <ActionButton title="Start Test" primary onPress={startTestAttempt} />
                      <ActionButton title="New Test Set" onPress={refreshTestSeries} />
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.testMetaRow}>
                      <View style={styles.testMetaPill}>
                        <Text style={styles.testMetaText}>Difficulty: {testDifficulty}</Text>
                      </View>
                      <View style={styles.testMetaPill}>
                        <Text style={styles.testMetaText}>
                          Score: {testCorrectCount}/{testTotalCount} ({testPercent}%)
                        </Text>
                      </View>
                      <View style={styles.testMetaPill}>
                        <Text style={styles.testMetaText}>Answered: {testAnsweredCount}/{testTotalCount}</Text>
                      </View>
                      <View style={styles.testMetaPill}>
                        <Text style={styles.testMetaText}>Time: {formatTimer(testTimerMs)}</Text>
                      </View>
                    </View>

                    {testPhase === "finished" && (
                      <View style={styles.testResultBox}>
                        <Text style={styles.deliverableLabel}>Result</Text>
                        <Text style={styles.muted}>
                          You finished the test. Score: {testCorrectCount}/{testTotalCount} ({testPercent}%) in{" "}
                          {formatTimer(testTimerMs)}.
                        </Text>
                      </View>
                    )}

                    {testPhase === "in_progress" ? (
                      <View style={styles.testTimerCard}>
                        <View style={styles.sectionRow}>
                          <Text style={styles.testTimerTitle}>Timer</Text>
                          <View style={styles.testTimerStatePill}>
                            <Text style={styles.testTimerStateText}>
                              {testTimerState === "running"
                                ? "Running"
                                : testTimerState === "paused"
                                  ? "Paused"
                                  : "Stopped"}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.testTimerValue}>{formatTimer(testTimerMs)}</Text>
                        <View style={styles.buttonRow}>
                          <ActionButton
                            title={testTimerState === "running" ? "Pause" : "Start"}
                            primary
                            onPress={testTimerState === "running" ? pauseTestTimer : startTestTimer}
                          />
                          <ActionButton title="Stop" danger onPress={stopTestTimer} />
                        </View>
                      </View>
                    ) : (
                      <View style={styles.buttonRow}>
                        <Pressable
                          onPress={() => setTestReveal((prev) => !prev)}
                          style={[styles.compilerToolPill, testReveal && styles.compilerToolPillActiveAlt]}
                        >
                          <Text style={[styles.compilerToolPillText, testReveal && styles.compilerToolPillTextActive]}>
                            {testReveal ? "Hide Answers" : "Show Answers"}
                          </Text>
                        </Pressable>
                        <ActionButton title="Try Again" primary onPress={startTestAttempt} />
                        <ActionButton title="Change Level" onPress={() => resetTestAttempt("setup")} />
                      </View>
                    )}

                    <View style={styles.buttonRow}>
                      <ActionButton title="New Test Set" primary onPress={refreshTestSeries} />
                    </View>

                    {testSeries.map((item, index) => (
                      <View key={`${item.title}-${index}`} style={styles.testCard}>
                        <Text style={styles.kicker}>Test {item.index || index + 1}</Text>
                        <Text style={styles.milestoneTitle}>{item.title}</Text>
                        {!!item.topic && <Text style={styles.testTopic}>{String(item.topic)}</Text>}
                        <Text style={styles.questionPrompt}>{item.question}</Text>
                        <View style={styles.mcqList}>
                          {(item.options || []).map((opt, optIndex) => {
                            const picked = testMcqAnswers?.[item.id];
                            const selected = picked === optIndex;
                            const correct = testReveal && optIndex === item.correctIndex;
                            const wrong = testReveal && selected && picked !== item.correctIndex;
                            const locked = testPhase !== "in_progress";
                            return (
                              <Pressable
                                key={`${item.id}-opt-${optIndex}`}
                                onPress={() => {
                                  if (locked) return;
                                  setTestMcqAnswers((prev) => ({ ...(prev || {}), [item.id]: optIndex }));
                                }}
                                style={[
                                  styles.mcqOption,
                                  selected && styles.mcqOptionSelected,
                                  correct && styles.mcqOptionCorrect,
                                  wrong && styles.mcqOptionWrong,
                                  locked && styles.mcqOptionLocked,
                                ]}
                              >
                                <Text style={styles.mcqOptionKey}>{String.fromCharCode(65 + optIndex)}</Text>
                                <Text style={styles.mcqOptionText}>{String(opt)}</Text>
                              </Pressable>
                            );
                          })}
                        </View>
                        {testReveal && (
                          <View style={styles.deliverableBox}>
                            <Text style={styles.deliverableLabel}>Explanation</Text>
                            <Text style={styles.muted}>{item.explanation || "Review the concept and retry."}</Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </>
                )}
              </View>
            )}

            {activeNav === "progressCharts" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Overview</Text>
                  <View style={styles.statsRow}>
                    <StatCard label="Completed Tasks" value={String(completion.done)} />
                    <StatCard label="Total XP" value={String(totalXp)} />
                    <StatCard label="Level Progress" value={`${levelProgress}%`} />
                    <StatCard label="Login Days" value={String(loginMeta.total)} />
                  </View>
                </View>

                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>XP Trend (14 days)</Text>
                  <Text style={styles.muted}>A quick view of your XP earned per day (tasks x 120).</Text>
                  <View style={styles.chartRow}>
                    {activityWindow.map((day, index) => {
                      const xp = (day.tasks || 0) * 120;
                      const height = xp ? Math.max(2, Math.round((xp / maxDailyXpChart) * 90)) : 2;
                      return (
                        <View key={`xp-${day.key}`} style={styles.chartCol}>
                          <View style={styles.chartBarTrack}>
                            <View style={[styles.chartBarFillAlt, { height, opacity: xp ? 1 : 0.25 }]} />
                          </View>
                          <Text style={[styles.chartLabel, index % 2 === 0 ? null : styles.chartLabelMuted]}>
                            {day.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Completion Breakdown</Text>
                  <Text style={styles.muted}>Completed vs remaining tasks across your roadmap.</Text>
                  <View style={styles.pieRow}>
                    <DonutChart percent={completion.percent} label="Done" />
                    <View style={{ flex: 1, gap: 10 }}>
                      <View style={styles.completionLegendItem}>
                        <View style={[styles.completionLegendDot, styles.completionLegendDotDone]} />
                        <Text style={styles.legendText}>Done: {completion.done}</Text>
                      </View>
                      <View style={styles.completionLegendItem}>
                        <View style={[styles.completionLegendDot, styles.completionLegendDotLeft]} />
                        <Text style={styles.legendText}>Left: {Math.max(0, completion.total - completion.done)}</Text>
                      </View>
                      <View style={styles.completionBarTrack}>
                        <View style={[styles.completionBarDone, { width: `${completion.percent}%` }]} />
                      </View>
                      <Text style={styles.muted}>
                        Keep the streak alive: small wins daily beats long breaks.
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>14-Day Activity</Text>
                  <Text style={styles.muted}>Bars = tasks completed per day. Dots = login + daily answer.</Text>
                  <View style={styles.chartRow}>
                    {activityWindow.map((day, index) => {
                      const height = day.tasks ? Math.max(2, Math.round((day.tasks / maxDailyTasks) * 90)) : 2;
                      return (
                        <View key={day.key} style={styles.chartCol}>
                          <View style={styles.chartBarTrack}>
                            <View style={[styles.chartBarFill, { height, opacity: day.tasks ? 1 : 0.25 }]} />
                          </View>
                          <View style={styles.chartDots}>
                            <View style={[styles.chartDot, day.loggedIn && styles.chartDotOn]} />
                            <View style={[styles.chartDotAlt, day.answered && styles.chartDotAltOn]} />
                          </View>
                          <Text style={[styles.chartLabel, index % 2 === 0 ? null : styles.chartLabelMuted]}>
                            {day.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                  <View style={styles.legendRow}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, styles.legendDotLogin]} />
                      <Text style={styles.legendText}>Login</Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, styles.legendDotAnswer]} />
                      <Text style={styles.legendText}>Daily Answer</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Milestone Progress</Text>
                  {!milestoneProgressData.length ? (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyTitle}>No progress yet.</Text>
                    </View>
                  ) : (
                    milestoneProgressData.map((item) => (
                      <View key={item.id} style={styles.progressCard}>
                        <View style={styles.sectionRow}>
                          <Text style={styles.savedTitle}>{item.title}</Text>
                          <Text style={styles.percentText}>{item.done}/{item.total}</Text>
                        </View>
                        <View style={styles.progressTrack}>
                          <View style={[styles.progressFill, { width: `${item.percent}%` }]} />
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {activeNav === "tips" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Quick Tips</Text>
                  <View style={{ gap: 10 }}>
                    <View style={styles.tipCard}>
                      <Text style={styles.kicker}>Roadmap</Text>
                      <Text style={styles.muted}>
                        Don’t try to finish everything. Pick 1 milestone and ship the deliverable fast, then improve.
                      </Text>
                    </View>
                    <View style={styles.tipCard}>
                      <Text style={styles.kicker}>Compiler</Text>
                      <Text style={styles.muted}>
                        JavaScript runs offline. C/Python/Java/C++/Go need internet (remote runner). Use stdin if your code reads input.
                      </Text>
                    </View>
                    <View style={styles.tipCard}>
                      <Text style={styles.kicker}>Tests</Text>
                      <Text style={styles.muted}>
                        Start the timer and answer out loud. Focus on: context, decisions, tradeoffs, and what you would do next.
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>Backup</Text>
                  <Text style={styles.muted}>
                    Export your full data (profile, roadmaps, progress, answers) to your PC as a JSON file.
                  </Text>
                  <View style={styles.buttonRow}>
                    <ActionButton title={Platform.OS === "web" ? "Download Backup" : "Share Backup"} primary onPress={exportBackup} />
                  </View>
                  <Text style={styles.compilerFootnote}>
                    Tip: Keep this file safe. You can re-import later once we add an Import button.
                  </Text>
                </View>
              </View>
            )}

            {activeNav === "videoResources" && (
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Resource Library</Text>
                <Text style={styles.muted}>Recommended YouTube videos for your current track</Text>
                <View style={{ marginTop: 10, gap: 10 }}>
                  {videoRecommendations.map((resource, index) => (
                    <Pressable
                      key={`rec-${resource.name}-${index}`}
                      onPress={() => resource.url && openVideoResource(resource.url)}
                      style={styles.resourceCard}
                    >
                      <Text style={styles.kicker}>{resource.type || "video"}</Text>
                      <Text style={styles.resourceTitle}>{resource.name}</Text>
                      <Text style={styles.muted}>{resource.reason}</Text>
                      {!!resource.url && <Text style={styles.linkText}>{resource.url}</Text>}
                    </Pressable>
                  ))}
                </View>

                <View style={{ marginTop: 16 }} />
                {!currentRoadmap?.resources?.length ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>No resources yet.</Text>
                  </View>
                ) : (
                  currentRoadmap.resources.map((resource, index) => (
                    <Pressable
                      key={`${resource.name}-${index}`}
                      onPress={() => resource.url && openVideoResource(resource.url)}
                      style={styles.resourceCard}
                    >
                      <Text style={styles.kicker}>{resource.type || "resource"}</Text>
                      <Text style={styles.resourceTitle}>{resource.name}</Text>
                      <Text style={styles.muted}>{resource.reason}</Text>
                      {!!resource.url && <Text style={styles.linkText}>{resource.url}</Text>}
                    </Pressable>
                  ))
                )}
              </View>
            )}

            {activeNav === "codeCompiler" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View
                  style={[
                    styles.panelCard,
                    compilerMaximized && styles.compilerPanelMaximized,
                    compilerMaximized && { minHeight: Math.max(560, height - 150) },
                  ]}
                >
                  <View style={[styles.compilerToolbar, isNarrowPhone && styles.compilerToolbarNarrow]}>
                    <View style={styles.compilerToolbarLeft}>
                      <View style={styles.compilerBrandRow}>
                        <Image source={APP_LOGO} style={styles.compilerLogo} resizeMode="contain" />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.panelTitle}>Code Compiler</Text>
                          <Text style={styles.muted}>
                            {compilerFileName} - {compilerLanguage}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={[styles.compilerToolbarRight, isNarrowPhone && styles.compilerToolbarRightNarrow]}>
                      <ActionButton
                        title={compilerRunning ? "Running..." : "Run"}
                        onPress={runCompiler}
                        primary
                        disabled={compilerRunning}
                      />
                      <ActionButton title="Clear" onPress={() => setCompilerOutput("")} />
                    </View>
                  </View>

                  <View style={styles.compilerSubToolbar}>
                    <Pressable
                      onPress={() => setCompilerViewMode("split")}
                      style={[styles.compilerToolPill, compilerViewMode === "split" && styles.compilerToolPillActive]}
                    >
                      <Text
                        style={[
                          styles.compilerToolPillText,
                          compilerViewMode === "split" && styles.compilerToolPillTextActive,
                        ]}
                      >
                        Split
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setCompilerViewMode("editor")}
                      style={[styles.compilerToolPill, compilerViewMode === "editor" && styles.compilerToolPillActive]}
                    >
                      <Text
                        style={[
                          styles.compilerToolPillText,
                          compilerViewMode === "editor" && styles.compilerToolPillTextActive,
                        ]}
                      >
                        Editor
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setCompilerViewMode("output")}
                      style={[styles.compilerToolPill, compilerViewMode === "output" && styles.compilerToolPillActive]}
                    >
                      <Text
                        style={[
                          styles.compilerToolPillText,
                          compilerViewMode === "output" && styles.compilerToolPillTextActive,
                        ]}
                      >
                        Output
                      </Text>
                    </Pressable>

                    <View style={{ flex: 1 }} />

                    <Pressable
                      onPress={() => setCompilerShowInput((prev) => !prev)}
                      style={[styles.compilerToolPill, compilerShowInput && styles.compilerToolPillActiveAlt]}
                    >
                      <Text
                        style={[styles.compilerToolPillText, compilerShowInput && styles.compilerToolPillTextActive]}
                      >
                        Input
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setCompilerFontSize((prev) => Math.max(11, Number(prev || 13) - 1))}
                      style={styles.compilerToolPill}
                    >
                      <Text style={styles.compilerToolPillText}>A-</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setCompilerFontSize((prev) => Math.min(18, Number(prev || 13) + 1))}
                      style={styles.compilerToolPill}
                    >
                      <Text style={styles.compilerToolPillText}>A+</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setCompilerMaximized((prev) => !prev)}
                      style={[styles.compilerToolPill, compilerMaximized && styles.compilerToolPillActive]}
                    >
                      <Text
                        style={[
                          styles.compilerToolPillText,
                          compilerMaximized && styles.compilerToolPillTextActive,
                        ]}
                      >
                        {compilerMaximized ? "Collapse" : "Expand"}
                      </Text>
                    </Pressable>
                  </View>

                  {compilerShowInput && (
                    <View style={styles.compilerInputCard}>
                      <Text style={styles.compilerInputLabel}>stdin (optional)</Text>
                      <TextInput
                        value={compilerStdin}
                        onChangeText={setCompilerStdin}
                        multiline
                        autoCapitalize="none"
                        autoCorrect={false}
                        style={[styles.compilerInput, { fontSize: compilerFontSize, lineHeight: Math.round(compilerFontSize * 1.6) }]}
                        placeholder="Type input that your program reads from stdin..."
                        placeholderTextColor="#526583"
                      />
                    </View>
                  )}

                  <View style={[styles.compilerWorkspace, isDesktop && styles.compilerWorkspaceDesktop]}>
                    <View style={[styles.compilerLangRail, isDesktop && styles.compilerLangRailDesktop]}>
                      <ScrollView
                        horizontal={!isDesktop}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.compilerLangRailContent}
                      >
                        {Object.keys(COMPILER_TEMPLATES).map((language) => {
                          const active = compilerLanguage === language;
                          return (
                            <Pressable
                              key={language}
                              onPress={() => loadCompilerTemplate(language)}
                              style={[styles.compilerLangItem, active && styles.compilerLangItemActive]}
                            >
                              <Text style={[styles.compilerLangText, active && styles.compilerLangTextActive]}>
                                {language}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>

                    {compilerViewMode !== "output" && (
                      <View style={[styles.compilerPane, styles.compilerEditorPane]}>
                        <View style={styles.editorHeader}>
                          <Text style={styles.editorTitle}>Editor</Text>
                          <Text style={styles.editorMeta}>{compilerFileName}</Text>
                        </View>
                        <TextInput
                          value={compilerCode}
                          onChangeText={setCompilerCode}
                          multiline
                          autoCapitalize="none"
                          autoCorrect={false}
                          style={[
                            styles.editorInput,
                            {
                              minHeight: compilerEditorMinHeight,
                              fontSize: compilerFontSize,
                              lineHeight: Math.round(compilerFontSize * 1.6),
                            },
                          ]}
                          placeholder="Write your code here..."
                          placeholderTextColor="#526583"
                        />
                      </View>
                    )}

                    {compilerViewMode !== "editor" && (
                      <View style={[styles.compilerPane, styles.compilerOutputPane]}>
                        <View style={styles.editorHeader}>
                          <Text style={styles.editorTitle}>Output</Text>
                          <Text style={styles.editorMeta}>stdout / stderr</Text>
                        </View>
                        <ScrollView style={[styles.outputScroll, { minHeight: compilerOutputMinHeight }]}>
                          <Text
                            style={[
                              styles.consoleText,
                              { fontSize: compilerFontSize, lineHeight: Math.round(compilerFontSize * 1.6) },
                            ]}
                          >
                            {compilerOutput || "// Output will appear here."}
                          </Text>
                        </ScrollView>
                      </View>
                    )}
                  </View>

                  <Text style={styles.compilerFootnote}>
                    Runs via self-hosted Piston. Requires internet + your server running Piston.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

function AuthScreen({ onLogin, onSignup, error }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        await onSignup(name, email, password);
      } else {
        await onLogin(email, password);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.authContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.authCard}>
          <Image source={APP_LOGO} style={styles.authLogo} resizeMode="contain" />
          <Text style={styles.authBrand}>NeuralPath</Text>
          <Text style={styles.authTitle}>{mode === "signup" ? "Create account" : "Welcome back"}</Text>

          <View style={styles.authToggleRow}>
            <Pressable
              onPress={() => setMode("login")}
              style={[styles.authToggle, mode === "login" && styles.authToggleActive]}
            >
              <Text style={[styles.authToggleText, mode === "login" && styles.authToggleTextActive]}>Login</Text>
            </Pressable>
            <Pressable
              onPress={() => setMode("signup")}
              style={[styles.authToggle, mode === "signup" && styles.authToggleActive]}
            >
              <Text style={[styles.authToggleText, mode === "signup" && styles.authToggleTextActive]}>Sign up</Text>
            </Pressable>
          </View>

          {mode === "signup" && (
            <Field label="Name">
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="#53698d"
                style={styles.input}
              />
            </Field>
          )}

          <Field label="Email">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@email.com"
              placeholderTextColor="#53698d"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </Field>

          <Field label="Password">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#53698d"
              style={styles.input}
              secureTextEntry
              autoCapitalize="none"
            />
          </Field>

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <ActionButton
              title={busy ? "Please wait..." : mode === "signup" ? "Create account" : "Login"}
              onPress={submit}
              primary
              disabled={busy}
            />
          </View>

          <Text style={styles.authFootnote}>
            Your account is stored locally on this device (AsyncStorage). For production, connect a real backend.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, children, style }) {
  return (
    <View style={[styles.fieldBlock, style]}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function ActionButton({ title, onPress, primary, danger, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        primary && styles.buttonPrimary,
        danger && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          primary && styles.buttonTextPrimary,
          danger && styles.buttonTextDanger,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function DonutChart({ percent, size = 132, stroke = 16, color = "#63d2ff", trackColor = "#0c1424", label }) {
  const p = Math.max(0, Math.min(100, Math.round(Number(percent || 0))));
  const rightDeg = p <= 50 ? (p / 50) * 180 : 180;
  const leftDeg = p > 50 ? ((p - 50) / 50) * 180 : 0;
  const inner = Math.max(10, size - stroke * 2);

  return (
    <View style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: trackColor }} />

      <View style={{ position: "absolute", right: 0, top: 0, width: size / 2, height: size, overflow: "hidden" }}>
        <View
          style={{
            position: "absolute",
            left: -size / 2,
            top: 0,
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            transform: [{ rotateZ: `${rightDeg}deg` }],
          }}
        />
      </View>

      <View style={{ position: "absolute", left: 0, top: 0, width: size / 2, height: size, overflow: "hidden" }}>
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            opacity: p > 50 ? 1 : 0,
            transform: [{ rotateZ: `${leftDeg}deg` }],
          }}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: stroke,
          top: stroke,
          width: inner,
          height: inner,
          borderRadius: inner / 2,
          backgroundColor: "#0b1220",
          borderWidth: 1,
          borderColor: "#18294d",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 10,
        }}
      >
        <Text style={{ color: "#eef4ff", fontSize: 22, fontWeight: "900" }}>{p}%</Text>
        {!!label && <Text style={{ color: "#6f86ae", fontSize: 11, fontWeight: "800" }}>{label}</Text>}
      </View>
    </View>
  );
}

function MiniButton({ title, onPress, danger }) {
  return (
    <Pressable onPress={onPress} style={[styles.miniButton, danger && styles.miniButtonDanger]}>
      <Text style={[styles.miniButtonText, danger && styles.miniButtonTextDanger]}>{title}</Text>
    </Pressable>
  );
}

function InfoChip({ label }) {
  return (
    <View style={styles.infoChip}>
      <Text style={styles.infoChipText}>{label}</Text>
    </View>
  );
}

function StatCard({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
	  safeArea: { flex: 1, backgroundColor: "#050914" },
	  authContainer: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 22 },
	  authCard: {
	    width: "100%",
	    maxWidth: 520,
	    backgroundColor: "#09101f",
	    borderRadius: 18,
	    padding: 18,
	    borderWidth: 1,
	    borderColor: "#13203a",
	    gap: 12,
	  },
	  authLogo: {
	    width: 74,
	    height: 74,
	    borderRadius: 18,
	    backgroundColor: "#0b1323",
	    borderWidth: 1,
	    borderColor: "#1a2948",
	    alignSelf: "center",
	  },
	  authBrand: { color: "#d7e4ff", fontSize: 18, fontWeight: "800" },
	  authTitle: { color: "#a9bddf", fontSize: 13, fontWeight: "700" },
	  authToggleRow: { flexDirection: "row", gap: 10 },
	  authToggle: {
	    flex: 1,
	    paddingVertical: 10,
	    borderRadius: 999,
	    backgroundColor: "#0b1323",
	    borderWidth: 1,
	    borderColor: "#1a2948",
	    alignItems: "center",
	  },
	  authToggleActive: { backgroundColor: "#122447", borderColor: "#2a4f93" },
	  authToggleText: { color: "#a9bddf", fontSize: 12, fontWeight: "800" },
	  authToggleTextActive: { color: "#eaf1ff" },
	  authFootnote: { color: "#53698d", fontSize: 11, lineHeight: 16 },
	  appShell: { flex: 1, flexDirection: "row", backgroundColor: "#050914" },
  sidebar: {
    width: 216,
    backgroundColor: "#09101f",
    borderRightWidth: 1,
    borderRightColor: "#13203a",
    paddingTop: 14,
    paddingHorizontal: 10,
    paddingBottom: 14,
  },
  sidebarBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 6,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#12203a",
  },
  logoImageWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2948",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoImage: { width: 30, height: 30 },
  logoOrbWrap: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  logoOrb: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#2e7df6",
    shadowColor: "#2e7df6",
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  logoOrbSmall: {
    width: 7,
    height: 7,
    borderRadius: 4,
    right: 1,
    top: 3,
    backgroundColor: "#60a5ff",
  },
  sidebarBrandTitle: { color: "#66a4ff", fontSize: 24, fontWeight: "700" },
  sidebarBrandSub: {
    color: "#4e5f85",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.7,
    marginTop: 2,
  },
  sidebarSections: { flex: 1, paddingTop: 18 },
  navSection: { marginBottom: 18 },
  navSectionTitle: {
    color: "#324363",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 3,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#101c33",
  },
  navItemPressed: { opacity: 0.85 },
  navItemActive: {
    backgroundColor: "#122240",
    borderWidth: 1,
    borderColor: "#1a3770",
  },
  navIcon: { color: "#4d5e81", width: 18, textAlign: "center", fontSize: 12 },
  navIconActive: { color: "#58a2ff" },
  navLabel: { color: "#617298", fontSize: 13, fontWeight: "600" },
  navLabelActive: { color: "#61a8ff" },
  sidebarFooter: {
    borderTopWidth: 1,
    borderTopColor: "#12203a",
    paddingTop: 14,
    gap: 8,
  },
  levelCard: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#10203c",
    borderWidth: 1,
    borderColor: "#224171",
  },
  levelEmoji: { fontSize: 22 },
  levelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  levelTitle: { color: "#72a7ff", fontWeight: "700" },
  levelTag: {
    color: "#7aa7f5",
    fontSize: 10,
    backgroundColor: "#1b3360",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  levelSub: { color: "#56698f", fontSize: 10, marginTop: 2 },
  sidebarMeta: { color: "#4f6489", fontSize: 11, marginTop: 8 },
  sidebarProgressTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "#0a1528",
    overflow: "hidden",
  },
  sidebarProgressFill: {
    width: "28%",
    height: "100%",
    backgroundColor: "#447ee9",
  },
  sidebarStreak: { color: "#f6b245", fontSize: 11, fontWeight: "700", marginTop: 4 },
  mainPane: { flex: 1 },
  topbar: {
    height: 52,
    borderBottomWidth: 1,
    borderBottomColor: "#13203a",
    backgroundColor: "#060d18",
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topbarTitle: { color: "#d7e4ff", fontSize: 15, fontWeight: "700" },
  topbarRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  connectedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#0b1d1d",
    borderWidth: 1,
    borderColor: "#173e3d",
  },
  connectedDot: { width: 6, height: 6, borderRadius: 999, backgroundColor: "#13d4a0" },
  connectedText: { color: "#6ce9be", fontSize: 11, fontWeight: "600" },
  datePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2948",
  },
  datePillText: { color: "#7688ab", fontSize: 11, fontWeight: "600" },
  profilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2948",
  },
	  avatarCircle: {
	    width: 24,
	    height: 24,
	    borderRadius: 999,
	    alignItems: "center",
	    justifyContent: "center",
	    backgroundColor: "#447ee9",
	  },
	  avatarText: { color: "#ffffff", fontSize: 10, fontWeight: "800" },
	  profileName: { color: "#d7e4ff", fontSize: 12, fontWeight: "700" },
	  profileEmail: { color: "#7688ab", fontSize: 10, fontWeight: "600" },
	  logoutButton: {
	    paddingHorizontal: 10,
	    paddingVertical: 8,
	    borderRadius: 999,
	    backgroundColor: "#0b1323",
	    borderWidth: 1,
	    borderColor: "#1a2948",
	  },
	  logoutText: { color: "#ff8a8a", fontSize: 11, fontWeight: "700" },
    mobileTopBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: "#13203a",
      backgroundColor: "#050914",
    },
    mobileMenuButton: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: "#0b1323",
      borderWidth: 1,
      borderColor: "#1a2948",
      alignItems: "center",
      justifyContent: "center",
    },
    mobileMenuIcon: { color: "#d7e4ff", fontSize: 12, fontWeight: "900" },
    mobileTopBarBrand: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
    mobileTopBarLogo: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: "#0b1323",
      borderWidth: 1,
      borderColor: "#1a2948",
    },
    mobileTopBarTitle: { color: "#66a4ff", fontSize: 18, fontWeight: "800" },
    mobileTopBarSub: {
      color: "#4e5f85",
      fontSize: 9,
      textTransform: "uppercase",
      letterSpacing: 1.6,
      marginTop: 1,
    },
    mobileDrawerOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 50,
      elevation: 50,
      flexDirection: "row",
    },
    mobileDrawerBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
    mobileDrawer: {
      width: 260,
      backgroundColor: "#09101f",
      borderRightWidth: 1,
      borderRightColor: "#13203a",
      paddingTop: 14,
      paddingHorizontal: 10,
      paddingBottom: 14,
    },
  screen: { flex: 1 },
  mainContent: { padding: 22, gap: 18 },
  mainContentMaximized: { padding: 12, gap: 12 },
  pageIntro: { gap: 4 },
  heroGrid: { gap: 14 },
  heroGridDesktop: { flexDirection: "row" },
  heroMetricCard: {
    flex: 1,
    minWidth: 0,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#0b1325",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 6,
  },
  heroMetricPrimary: {
    backgroundColor: "#102243",
    borderColor: "#2857a4",
  },
  heroMetricLabel: {
    color: "#7a92bd",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontWeight: "700",
  },
  heroMetricValue: {
    color: "#f3f7ff",
    fontSize: 24,
    fontWeight: "800",
  },
  heroMetricSub: {
    color: "#8ea4c8",
    fontSize: 12,
  },
  pageTitle: {
    color: "#f2f5ff",
    fontSize: 20,
    fontWeight: "800",
  },
  pageSubtitle: { color: "#58719b", fontSize: 13, lineHeight: 20 },
  dashboardCard: {
    backgroundColor: "#0a1020",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#153067",
    padding: 18,
    gap: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },
  formGrid: { gap: 14 },
  formGridDesktop: { flexDirection: "row", flexWrap: "wrap" },
  gridField: { width: "100%" },
  gridFieldHalf: { width: "49%" },
  panelCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#0a1020",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#13274f",
    padding: 18,
    gap: 14,
  },
  compilerPanelMaximized: { padding: 14, gap: 12 },
  lowerGrid: { gap: 18 },
  lowerGridDesktop: { flexDirection: "row", alignItems: "flex-start" },
  resourcesGridDesktop: { flexDirection: "row", alignItems: "flex-start" },
  innerPanel: { gap: 12, flex: 1 },
  focusCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#101a30",
    borderWidth: 1,
    borderColor: "#1b3158",
    gap: 8,
  },
  focusTitle: {
    color: "#f0f5ff",
    fontSize: 18,
    fontWeight: "700",
  },
  focusBody: {
    color: "#a4b7d5",
    lineHeight: 21,
    fontSize: 13,
  },
  pathRail: {
    gap: 12,
  },
  pathStep: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#0f182c",
    borderWidth: 1,
    borderColor: "#18294d",
  },
  pathDot: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#14213a",
    borderWidth: 1,
    borderColor: "#29436b",
    marginTop: 2,
  },
  pathDotActive: {
    backgroundColor: "#183767",
    borderColor: "#4b86e8",
  },
  pathDotComplete: {
    backgroundColor: "#123a2c",
    borderColor: "#2e9d71",
  },
  pathDotText: {
    color: "#edf4ff",
    fontSize: 12,
    fontWeight: "800",
  },
  pathContent: {
    flex: 1,
    gap: 4,
  },
  pathTitle: {
    color: "#eef4ff",
    fontWeight: "700",
    fontSize: 14,
  },
  pathMeta: {
    color: "#7a92bd",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  pathSub: {
    color: "#99aed0",
    fontSize: 12,
    lineHeight: 18,
  },
  sectionTitle: { color: "#edf4ff", fontSize: 18, fontWeight: "700" },
  panelTitle: { color: "#edf4ff", fontSize: 17, fontWeight: "700" },
  sectionSubtitle: { color: "#7e92b7", lineHeight: 21, fontSize: 13 },
  fieldBlock: { gap: 8 },
  label: { color: "#6d84ae", fontSize: 12, fontWeight: "700" },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
    color: "#edf4ff",
  },
  textarea: { minHeight: 96, textAlignVertical: "top" },
  largeTextarea: { minHeight: 82 },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  optionRow: { gap: 8, paddingVertical: 2 },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  optionChipActive: {
    backgroundColor: "#152c54",
    borderColor: "#2a5cab",
  },
  optionChipText: { color: "#8da4ca", fontWeight: "600", fontSize: 12 },
  optionChipTextActive: { color: "#edf4ff" },
  roleGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  roleChipActive: { backgroundColor: "#152c54", borderColor: "#2a5cab" },
  roleChipText: { color: "#8da4ca", fontWeight: "700", fontSize: 11 },
  roleChipTextActive: { color: "#edf4ff" },
  errorBox: {
    borderRadius: 10,
    padding: 14,
    backgroundColor: "rgba(255,139,139,0.09)",
    borderWidth: 1,
    borderColor: "#633042",
  },
  errorText: { color: "#ffaaaa" },
  buttonRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  button: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  buttonPrimary: { backgroundColor: "#5ba2ff", borderColor: "#5ba2ff" },
  buttonDanger: {
    backgroundColor: "rgba(255,139,139,0.12)",
    borderColor: "#633042",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#edf4ff", fontWeight: "700" },
  buttonTextPrimary: { color: "#08101c" },
  buttonTextDanger: { color: "#ffb3b3" },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  loadingText: { color: "#63d2ff" },
  muted: { color: "#7e92b7", lineHeight: 20, fontSize: 13 },
  savedCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 12,
  },
  savedHeader: { flexDirection: "row", gap: 12, alignItems: "center" },
  savedTitle: { color: "#edf4ff", fontWeight: "700", fontSize: 15 },
  savedMeta: { color: "#7186ac", marginTop: 2, fontSize: 12 },
  progressCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 10,
  },
  chartRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 12,
    paddingHorizontal: 2,
    gap: 6,
  },
  chartCol: { width: 16, alignItems: "center", gap: 6 },
  chartBarTrack: {
    width: 12,
    height: 96,
    borderRadius: 999,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#18294d",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  chartBarFill: { width: "100%", borderRadius: 999, backgroundColor: "#63d2ff" },
  chartBarFillAlt: { width: "100%", borderRadius: 999, backgroundColor: "#ffba5a" },
  chartDots: { flexDirection: "row", gap: 4 },
  chartDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(99,210,255,0.14)",
    borderWidth: 1,
    borderColor: "#1f3a67",
  },
  chartDotOn: { backgroundColor: "#63d2ff", borderColor: "#63d2ff" },
  chartDotAlt: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255,186,90,0.12)",
    borderWidth: 1,
    borderColor: "#5c3a16",
  },
  chartDotAltOn: { backgroundColor: "#ffba5a", borderColor: "#ffba5a" },
  chartLabel: { color: "#6f86ae", fontSize: 9 },
  chartLabelMuted: { opacity: 0.35 },
  completionBarTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#18294d",
    overflow: "hidden",
    marginTop: 10,
  },
  completionBarDone: { height: "100%", backgroundColor: "#63d2ff" },
  completionLegend: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 10 },
  completionLegendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  completionLegendDot: { width: 8, height: 8, borderRadius: 4 },
  completionLegendDotDone: { backgroundColor: "#63d2ff" },
  completionLegendDotLeft: { backgroundColor: "#243552" },
  pieRow: { flexDirection: "row", alignItems: "center", gap: 14, flexWrap: "wrap" },
  testTimerCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 10,
  },
  testTimerTitle: { color: "#eaf1ff", fontWeight: "800" },
  testTimerValue: { color: "#eef4ff", fontSize: 34, fontWeight: "900" },
  testTimerStatePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  testTimerStateText: { color: "#a9bddf", fontWeight: "800", fontSize: 11 },
  tipCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 6,
  },
  learnGuideCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 10,
  },
  learnGuideTitle: { color: "#eaf1ff", fontSize: 13, fontWeight: "900" },
  testMetaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  testMetaPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  testMetaText: { color: "#a9bddf", fontWeight: "800", fontSize: 12 },
  testTopic: { color: "#7e92b7", fontSize: 12, fontWeight: "700", marginTop: 6 },
  mcqList: { gap: 10, marginTop: 12 },
  mcqOption: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  mcqOptionSelected: { backgroundColor: "#102243", borderColor: "#2857a4" },
  mcqOptionCorrect: { backgroundColor: "rgba(99,210,255,0.12)", borderColor: "#2b6bb3" },
  mcqOptionWrong: { backgroundColor: "rgba(255,139,139,0.12)", borderColor: "#633042" },
  mcqOptionLocked: { opacity: 0.72 },
  mcqOptionKey: {
    width: 24,
    height: 24,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2948",
    alignItems: "center",
    justifyContent: "center",
    color: "#d7e4ff",
    fontWeight: "900",
    fontSize: 12,
    textAlign: "center",
    paddingTop: 3,
  },
  mcqOptionText: { flex: 1, color: "#dbe8fb", lineHeight: 20, fontSize: 13, fontWeight: "600" },
  testResultBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(99,210,255,0.06)",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendDotLogin: { backgroundColor: "#63d2ff" },
  legendDotAnswer: { backgroundColor: "#ffba5a" },
  legendText: { color: "#6f86ae", fontSize: 11, fontWeight: "700" },
  questionCard: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
  },
  questionPrompt: {
    color: "#dbe8fb",
    fontSize: 15,
    lineHeight: 24,
  },
  compilerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  compilerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(91,162,255,0.14)",
    borderWidth: 1,
    borderColor: "#2a5cab",
  },
  compilerBadgeText: {
    color: "#9bc0ff",
    fontSize: 11,
    fontWeight: "700",
  },
  compilerTabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  compilerTab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  compilerTabActive: {
    backgroundColor: "#17315d",
    borderColor: "#4b86e8",
  },
  compilerTabText: {
    color: "#90a8d1",
    fontWeight: "700",
    fontSize: 12,
  },
  compilerTabTextActive: {
    color: "#eef4ff",
  },
  compilerToolbar: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  compilerToolbarNarrow: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  compilerToolbarLeft: { flex: 1 },
  compilerToolbarRight: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  compilerToolbarRightNarrow: { flexDirection: "column", alignItems: "stretch" },
  compilerSubToolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  compilerToolPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  compilerToolPillActive: { backgroundColor: "#17315d", borderColor: "#4b86e8" },
  compilerToolPillActiveAlt: { backgroundColor: "#102243", borderColor: "#2857a4" },
  compilerToolPillText: { color: "#a9bddf", fontWeight: "800", fontSize: 12 },
  compilerToolPillTextActive: { color: "#eef4ff" },
  compilerInputCard: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    overflow: "hidden",
  },
  compilerInputLabel: {
    color: "#7a92bd",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontWeight: "800",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#18294d",
  },
  compilerInput: {
    minHeight: 90,
    padding: 14,
    color: "#d9e6fb",
    textAlignVertical: "top",
    fontFamily: "monospace",
  },
  compilerBrandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  compilerLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2948",
  },
  compilerWorkspace: { marginTop: 12, gap: 12 },
  compilerWorkspaceDesktop: { flexDirection: "row", alignItems: "stretch" },
  compilerLangRail: {
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    padding: 10,
  },
  compilerLangRailDesktop: { width: 138 },
  compilerLangRailContent: { gap: 8 },
  compilerLangItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  compilerLangItemActive: { backgroundColor: "#17315d", borderColor: "#4b86e8" },
  compilerLangText: { color: "#90a8d1", fontWeight: "800", fontSize: 12 },
  compilerLangTextActive: { color: "#eef4ff" },
  compilerPane: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    overflow: "hidden",
  },
  compilerEditorPane: { flex: 1.2 },
  compilerOutputPane: { flex: 1 },
  outputScroll: { flex: 1, padding: 14, minHeight: 320 },
  compilerFootnote: { color: "#53698d", fontSize: 11, lineHeight: 16, marginTop: 10 },
  editorCard: {
    borderRadius: 14,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#18294d",
    overflow: "hidden",
  },
  editorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#18294d",
  },
  editorTitle: {
    color: "#eaf1ff",
    fontWeight: "700",
  },
  editorMeta: {
    color: "#6f86ae",
    fontSize: 12,
  },
  editorInput: {
    flex: 1,
    minHeight: 320,
    padding: 16,
    color: "#d9e6fb",
    fontSize: 13,
    lineHeight: 21,
    fontFamily: "monospace",
    textAlignVertical: "top",
  },
	  consoleText: {
	    color: "#d8f2ff",
	    lineHeight: 21,
	    fontSize: 13,
	    fontFamily: "monospace",
	  },
	  coachChat: { marginTop: 12, gap: 10, maxHeight: 360 },
	  coachBubble: {
	    padding: 12,
	    borderRadius: 14,
	    borderWidth: 1,
	    gap: 6,
	  },
	  coachBubbleUser: { backgroundColor: "#0b1323", borderColor: "#1a2948", alignSelf: "flex-end" },
	  coachBubbleAssistant: { backgroundColor: "#09101f", borderColor: "#13203a", alignSelf: "flex-start" },
	  coachBubbleRole: { color: "#6fa9ff", fontSize: 11, fontWeight: "800" },
	  coachBubbleText: { color: "#d7e4ff", fontSize: 13, lineHeight: 20 },
	  coachComposer: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
	  coachSend: {
	    paddingHorizontal: 14,
	    paddingVertical: 12,
	    borderRadius: 12,
	    backgroundColor: "#447ee9",
	    borderWidth: 1,
	    borderColor: "#2a4f93",
	  },
	  coachSendText: { color: "#ffffff", fontSize: 12, fontWeight: "800" },
	  testCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 10,
  },
  inlineActions: { flexDirection: "row", gap: 8 },
  miniButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#0c1424",
  },
  miniButtonDanger: { backgroundColor: "rgba(255,139,139,0.12)" },
  miniButtonText: { color: "#edf4ff", fontWeight: "600" },
  miniButtonTextDanger: { color: "#ffb3b3" },
  percentPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(91,162,255,0.14)",
  },
  percentPillText: { color: "#93bdff", fontWeight: "700" },
  emptyState: {
    padding: 24,
    borderRadius: 14,
    backgroundColor: "#0e1628",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#1d2a48",
    gap: 10,
  },
  emptyTitle: { color: "#edf4ff", fontSize: 22, fontWeight: "700" },
  kicker: {
    color: "#6081b2",
    textTransform: "uppercase",
    letterSpacing: 1,
    fontSize: 11,
    fontWeight: "700",
  },
  roadmapTitle: { color: "#edf4ff", fontSize: 26, lineHeight: 32, fontWeight: "800" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  infoChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  infoChipText: { color: "#d9e8ff", fontWeight: "600", fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  statCard: {
    flex: 1,
    minWidth: 100,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
  },
  statValue: { color: "#edf4ff", fontSize: 24, fontWeight: "800" },
  statLabel: { color: "#7e92b7", marginTop: 4, fontSize: 12 },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
  },
  percentText: { color: "#8eb6ff", fontWeight: "700", fontSize: 12 },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "#11192d",
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#5ba2ff" },
  milestoneCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 14,
  },
  milestoneTop: { flexDirection: "row", gap: 12 },
  phaseBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#152c54",
  },
  phaseBadgeText: { color: "#89b6ff", fontWeight: "800" },
  milestoneTitle: { color: "#edf4ff", fontSize: 18, fontWeight: "700", marginBottom: 4 },
  taskList: { gap: 10 },
  taskRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#496286",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxChecked: { backgroundColor: "#5ba2ff", borderColor: "#5ba2ff" },
  checkboxTick: { color: "#07101d", fontWeight: "900" },
  taskText: { flex: 1, color: "#dbe8fb", lineHeight: 20, fontSize: 13 },
  taskTextDone: { textDecorationLine: "line-through", color: "#6a7e9f" },
  deliverableBox: { padding: 12, borderRadius: 12, backgroundColor: "#0b1323" },
  deliverableLabel: { color: "#bcd7f7", fontWeight: "700", marginBottom: 6 },
  listCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
  },
  listIndex: { color: "#63d2ff", fontWeight: "800", width: 18 },
  listText: { flex: 1, color: "#dbe8fb", lineHeight: 20, fontSize: 13 },
  resourceCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 6,
  },
  resourceTitle: { color: "#edf4ff", fontSize: 16, fontWeight: "700" },
  linkText: { color: "#63d2ff", marginTop: 4 },
  projectCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#18294d",
    gap: 10,
  },
  projectTitle: { color: "#edf4ff", fontSize: 17, fontWeight: "700" },
});
