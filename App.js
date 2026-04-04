import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  LayoutAnimation,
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
  NativeModules,
  UIManager,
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
  resumePack: "neuralpath_resume_pack",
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
  "DSA & Interview Prep",
  "MLOps",
  "Computer Vision",
  "NLP",
  "AI Product Engineering",
];

const DSA_ROLE_KEYWORDS = [
  "developer",
  "software engineer",
  "backend",
  "frontend",
  "full-stack",
  "full stack",
  "mobile app",
  "sde",
];

const DSA_GOAL_KEYWORDS = [
  "dsa",
  "data structure",
  "algorithm",
  "algorithms",
  "leetcode",
  "coding interview",
  "problem solving",
  "competitive programming",
  "interview prep",
];

const DSA_PATTERN_LADDER = [
  "Arrays & Strings",
  "Hash Map / Set",
  "Two Pointers",
  "Sliding Window",
  "Stack / Queue",
  "Linked List",
  "Binary Search",
  "Trees / BST",
  "Graphs",
  "Dynamic Programming",
];

const DSA_WEEKLY_SYSTEM = [
  "Day 1-2: Learn one pattern and solve 3 easy + 1 medium problem.",
  "Day 3-4: Solve 2 medium problems with dry-run + complexity analysis.",
  "Day 5: Timed round (45-60 min) + post-analysis of mistakes.",
  "Day 6: Revision using error log and flashcards of patterns.",
  "Day 7: Mock interview explanation practice (intuition -> code -> complexity).",
];

const DSA_THEORY_MODULES = [
  {
    title: "Big-O Basics",
    concept: "Measure time and space growth with input size n (O(1), O(log n), O(n), O(n log n), O(n^2)).",
    focus: "Always explain time + space in interviews.",
  },
  {
    title: "Arrays & Strings",
    concept: "Understand indexing, traversal, prefix sums, and in-place updates.",
    focus: "Watch edge cases: empty array, single element, duplicates.",
  },
  {
    title: "Hashing",
    concept: "Use hash map/set for constant-time lookup and frequency counting.",
    focus: "Great for 'find pair', counting, and dedup problems.",
  },
  {
    title: "Two Pointers & Sliding Window",
    concept: "Shrink/expand ranges to optimize brute-force nested loops.",
    focus: "Use when array/string has ordered or contiguous constraints.",
  },
  {
    title: "Stack, Queue, Linked List",
    concept: "Stack for LIFO patterns, queue for BFS/order flow, linked list for pointer operations.",
    focus: "Master pointer movement and null checks carefully.",
  },
  {
    title: "Trees & Recursion",
    concept: "Recursive structure: base case + recursive relation + traversal order (pre/in/post/BFS).",
    focus: "Track recursion depth and subtree return values.",
  },
  {
    title: "Graphs",
    concept: "Model nodes/edges and solve with BFS/DFS, visited sets, and adjacency lists.",
    focus: "Check connected components, shortest path basics, cycle detection.",
  },
  {
    title: "Binary Search",
    concept: "Search monotonic spaces by halving range each step.",
    focus: "Careful with low/high updates and off-by-one boundaries.",
  },
  {
    title: "Dynamic Programming",
    concept: "Break problem into overlapping subproblems with memoization/tabulation.",
    focus: "Define state, transition, base cases before coding.",
  },
  {
    title: "Greedy Strategy",
    concept: "Pick local best choice when proof of optimality exists.",
    focus: "If greedy proof is unclear, compare against DP/backtracking.",
  },
];

function profileNeedsDsaTraining(currentProfile = {}) {
  const focus = String(currentProfile?.focusArea || "").toLowerCase();
  const role = String(currentProfile?.targetRole || "").toLowerCase();
  const goals = String(currentProfile?.goals || "").toLowerCase();

  if (focus.includes("dsa")) return true;
  if (DSA_GOAL_KEYWORDS.some((keyword) => goals.includes(keyword))) return true;
  return DSA_ROLE_KEYWORDS.some((keyword) => role.includes(keyword));
}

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

function detectCompilerHost() {
  const envHost =
    typeof process !== "undefined" &&
    process.env &&
    typeof process.env.EXPO_PUBLIC_COMPILER_HOST === "string"
      ? process.env.EXPO_PUBLIC_COMPILER_HOST.trim()
      : "";
  if (envHost) return envHost;

  if (typeof window !== "undefined" && window?.location?.hostname) {
    return window.location.hostname;
  }

  const scriptURL = NativeModules?.SourceCode?.scriptURL;
  if (typeof scriptURL === "string" && scriptURL.trim()) {
    try {
      const parsed = new URL(scriptURL);
      if (parsed.hostname) return parsed.hostname;
    } catch {
      const fallbackMatch = scriptURL.match(/https?:\/\/([^/:]+)/i);
      if (fallbackMatch?.[1]) return fallbackMatch[1];
    }
  }

  return "localhost";
}

const defaultCompilerHost = detectCompilerHost();

const COMPILER_PROXY_URL =
  (typeof process !== "undefined" &&
    process.env &&
    typeof process.env.EXPO_PUBLIC_COMPILER_PROXY_URL === "string" &&
    process.env.EXPO_PUBLIC_COMPILER_PROXY_URL.trim()) ||
  `http://${defaultCompilerHost}:3000/api/execute`;

const COMPILER_PROXY_HEALTH_URL = `http://${defaultCompilerHost}:3000/health`;

const COMPILER_PROXY_CANDIDATES = Array.from(
  new Set([
    COMPILER_PROXY_URL,
    `http://${defaultCompilerHost}:3000/api/execute`,
    `http://${defaultCompilerHost}:5050/api/execute`,
    Platform.OS === "android" ? "http://10.0.2.2:3000/api/execute" : "",
    Platform.OS === "android" ? "http://10.0.2.2:5050/api/execute" : "",
    "http://localhost:3000/api/execute",
    "http://127.0.0.1:3000/api/execute",
    "http://localhost:5050/api/execute",
    "http://127.0.0.1:5050/api/execute",
  ].filter(Boolean))
);

const APP_LOGO = require("./assets/app-logo.png");
const BACKGROUND_IMAGE = require("./background.png");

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
      { id: "dsaLearning", label: "DSA Learning", icon: "🧠" },
      { id: "dailyQuestion", label: "Daily Question", icon: "🗓️" },
      { id: "testSeries", label: "Test Series", icon: "🧪" },
    ],
  },
  {
    title: "Track",
    items: [
      { id: "jobs", label: "Jobs", icon: "💼" },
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

function createSeededRandom(seed) {
  let state = Math.abs(Number(seed) || 1) % 2147483647;
  if (state === 0) state = 1;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function shuffleOptionsWithSeed(options, seed) {
  const list = Array.isArray(options) ? options.slice() : [];
  const random = createSeededRandom(seed);
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
  return list;
}

function randomizeMcqOptions(item, seed) {
  if (!item || !Array.isArray(item.options)) return item;
  const currentCorrectIndex = Number(item.correctIndex);
  if (!Number.isInteger(currentCorrectIndex) || currentCorrectIndex < 0 || currentCorrectIndex >= item.options.length) {
    return item;
  }

  const indexedOptions = item.options.map((option, originalIndex) => ({ option, originalIndex }));
  const shuffled = shuffleOptionsWithSeed(indexedOptions, seed);
  const nextCorrectIndex = shuffled.findIndex((entry) => entry.originalIndex === currentCorrectIndex);
  if (nextCorrectIndex < 0) return item;

  return {
    ...item,
    options: shuffled.map((entry) => entry.option),
    correctIndex: nextCorrectIndex,
  };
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
  {
    id: "dq-tradeoff",
    title: "What tradeoff are you making?",
    prompt:
      "You can optimize only one today: speed, quality, or cost. Which one and why? Add one risk and your mitigation.",
    answer:
      "A strong answer names one priority, one clear risk, and one mitigation action.",
  },
  {
    id: "dq-prioritization",
    title: "What will you do first?",
    prompt:
      "You have 3 tasks and only 90 minutes. Rank them and justify the order using impact and urgency.",
    answer:
      "A strong answer prioritizes by impact-first logic and explains why low-impact tasks are delayed.",
  },
  {
    id: "dq-quality",
    title: "How will you test this quickly?",
    prompt:
      "List 3 test cases for today's work: happy path, edge case, and failure case. Include expected output.",
    answer:
      "A strong answer includes realistic input-output checks and at least one failure mode.",
  },
  {
    id: "dq-communication",
    title: "How would you explain your work?",
    prompt:
      "Write a 4-line status update for your manager/recruiter: what you built, what changed, what is blocked, what is next.",
    answer:
      "A strong answer is clear, measurable, and avoids vague wording.",
  },
  {
    id: "dq-project-scope",
    title: "What can you ship by tonight?",
    prompt:
      "Shrink your project to the smallest production-like version you can demo today. Define exact scope boundaries.",
    answer:
      "A strong answer says what is in scope and out of scope with one usable end-to-end flow.",
  },
  {
    id: "dq-reflection",
    title: "What did you learn yesterday?",
    prompt:
      "Name one mistake from yesterday, what caused it, and one concrete change to avoid it today.",
    answer:
      "A strong answer includes root cause and behavior change, not just a generic lesson.",
  },
];

const DAILY_DSA_QUESTION_BANK = [
  {
    id: "dq-dsa-complexity",
    title: "Complexity check",
    prompt:
      "Pick one problem you solved recently. State time and space complexity of your approach and one better alternative.",
    answer:
      "A strong answer includes Big-O and explains tradeoff between current and improved approach.",
  },
  {
    id: "dq-dsa-pattern",
    title: "Pattern recognition",
    prompt:
      "Classify today's coding problem into one pattern (two pointers, sliding window, stack, graph, DP, etc.) and explain why.",
    answer:
      "A strong answer maps constraints to pattern choice with reasoning.",
  },
  {
    id: "dq-dsa-edge-cases",
    title: "Edge cases first",
    prompt:
      "List 5 edge cases for your target problem before coding. Include empty input, duplicates, and max constraints.",
    answer:
      "A strong answer anticipates constraints and catches corner cases early.",
  },
  {
    id: "dq-dsa-dryrun",
    title: "Dry run discipline",
    prompt:
      "Dry-run your algorithm on a small example and show each state update step by step.",
    answer:
      "A strong answer proves correctness by tracing variable changes clearly.",
  },
  {
    id: "dq-dsa-optimization",
    title: "Can you optimize further?",
    prompt:
      "Your brute-force works. Describe the optimized version and what data structure enables the speedup.",
    answer:
      "A strong answer compares brute-force vs optimized and names the enabling data structure.",
  },
  {
    id: "dq-dsa-interview",
    title: "Interview explanation",
    prompt:
      "Explain your solution in interview format: intuition, approach, complexity, and failure case in under 2 minutes.",
    answer:
      "A strong answer is structured, concise, and includes complexity plus edge-case behavior.",
  },
];

const DAILY_ANSWER_RUBRIC = {
  "dq-portfolio-proof": {
    groups: [
      ["user", "customer", "persona", "audience", "target user", "problem"],
      ["demo", "prototype", "mvp", "feature", "build", "ship"],
      ["measure", "metric", "latency", "accuracy", "feedback", "success", "kpi"],
    ],
    label: "Include: user/problem + smallest demo + how you'll measure success.",
  },
  "dq-interview-story": {
    groups: [
      ["situation", "context"],
      ["task", "goal"],
      ["action", "did", "built", "implemented"],
      ["result", "outcome", "impact", "shipped", "measured"],
    ],
    label: "Use STAR: situation + task + action + result.",
  },
  "dq-debugging": {
    groups: [
      ["hypothesis", "hypotheses", "guess", "suspect"],
      ["log", "trace", "experiment", "test", "reproduce"],
      ["confirm", "reject", "validate", "prove", "disprove"],
    ],
    label: "List hypotheses + first check for each (log/experiment) + how it confirms/rejects.",
  },
  "dq-learning-plan": {
    groups: [
      ["deliverable", "pr", "pull request", "demo", "test", "notebook", "feature"],
      ["done", "definition of done", "criteria", "acceptance", "complete"],
    ],
    label: "Name one deliverable + exact definition of done.",
  },
};

function normalizeDailyEntry(entry) {
  if (!entry || typeof entry !== "object") {
    return { questionIds: [], items: {} };
  }

  if (entry.items && typeof entry.items === "object" && !Array.isArray(entry.items)) {
    const questionIds = Array.isArray(entry.questionIds) ? entry.questionIds.filter(Boolean) : Object.keys(entry.items);
    return { questionIds, items: entry.items };
  }

  if (typeof entry.questionId === "string") {
    const questionId = entry.questionId;
    return {
      questionIds: [questionId],
      items: {
        [questionId]: {
          answer: typeof entry.answer === "string" ? entry.answer : "",
          isCorrect: typeof entry.isCorrect === "boolean" ? entry.isCorrect : false,
          score: Number(entry.score || 0),
          total: Number(entry.total || 0),
          missingLabels: Array.isArray(entry.missingLabels) ? entry.missingLabels : [],
          savedAt: entry.savedAt || "",
        },
      },
    };
  }

  return { questionIds: [], items: {} };
}

function getAnsweredCountFromDailyEntry(entry) {
  const normalized = normalizeDailyEntry(entry);
  return Object.values(normalized.items || {}).filter((item) => String(item?.answer || "").trim()).length;
}

function getDraftMapFromDailyEntry(entry) {
  const normalized = normalizeDailyEntry(entry);
  const drafts = {};
  Object.entries(normalized.items || {}).forEach(([questionId, item]) => {
    if (typeof questionId !== "string") return;
    drafts[questionId] = typeof item?.answer === "string" ? item.answer : "";
  });
  return drafts;
}

function normalizeTextForMatch(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function evaluateDailyAnswer(questionId, answerText) {
  const rubric = DAILY_ANSWER_RUBRIC[questionId];
  if (!rubric?.groups?.length) {
    return { isCorrect: Boolean(answerText?.trim()), score: 0, total: 0, missingLabels: [] };
  }

  const normalized = normalizeTextForMatch(answerText);
  if (!normalized) {
    return { isCorrect: false, score: 0, total: rubric.groups.length, missingLabels: [rubric.label] };
  }

  const hit = rubric.groups.map((group) => group.some((keyword) => normalized.includes(normalizeTextForMatch(keyword))));
  const score = hit.filter(Boolean).length;
  const total = rubric.groups.length;
  const isCorrect = score === total;
  const missingLabels = isCorrect ? [] : [rubric.label];
  return { isCorrect, score, total, missingLabels };
}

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
  "DSA & Interview Prep": [
    {
      name: "DSA interview patterns (YouTube search)",
      url: "https://www.youtube.com/results?search_query=dsa+interview+patterns+for+placements",
      reason: "Learn repeatable problem-solving patterns used in coding interviews.",
    },
    {
      name: "LeetCode roadmap by topic (YouTube search)",
      url: "https://www.youtube.com/results?search_query=leetcode+roadmap+arrays+dp+graph",
      reason: "Build daily progression across core data structures and algorithms.",
    },
    {
      name: "Time complexity + optimization practice (YouTube search)",
      url: "https://www.youtube.com/results?search_query=time+complexity+optimization+coding+interview",
      reason: "Improve from brute-force to optimal approaches with clear tradeoffs.",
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

function toYouTubeSearchUrl(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(String(query || "").trim())}`;
}

function resolveVideoFocusKey(targetRoleText, focusAreaText, goalsText = "") {
  const targetLower = String(targetRoleText || "").toLowerCase();
  const focusLower = String(focusAreaText || "").toLowerCase();
  const goalsLower = String(goalsText || "").toLowerCase();

  if (targetLower.includes("mlops") || targetLower.includes("devops") || focusLower.includes("mlops")) return "MLOps";
  if (targetLower.includes("data scientist") || targetLower.includes("data analyst") || focusLower.includes("data science")) {
    return "Data Science";
  }
  if (
    focusLower.includes("dsa") ||
    DSA_GOAL_KEYWORDS.some((keyword) => goalsLower.includes(keyword)) ||
    targetLower.includes("developer") ||
    targetLower.includes("software engineer")
  ) {
    return "DSA & Interview Prep";
  }
  if (targetLower.includes("computer vision") || focusLower.includes("computer vision")) return "Computer Vision";
  if (targetLower.includes("nlp") || targetLower.includes("prompt engineer") || focusLower === "nlp") return "NLP";
  if (targetLower.includes("product manager") || targetLower.includes("product designer") || focusLower.includes("product")) {
    return "AI Product Engineering";
  }
  if (focusLower.includes("machine learning")) return "Machine Learning";
  if (focusLower.includes("llm")) return "LLM Apps";
  return focusAreaText || "default";
}

function getRoadmapSpecificVideoRecommendations(roadmap, targetRole, focusArea) {
  if (!roadmap) return [];

  const roadmapTitle = String(roadmap.title || "").trim();
  const scope = [targetRole, focusArea].filter(Boolean).join(" ").trim();
  const searches = [];

  const addSearch = (name, query, reason) => {
    const cleanQuery = String(query || "").trim();
    if (!cleanQuery) return;
    searches.push({
      name,
      url: toYouTubeSearchUrl(cleanQuery),
      reason,
    });
  };

  if (scope) {
    addSearch(
      `${scope} full career path (YouTube search)`,
      `${scope} complete career roadmap`,
      "Get an end-to-end walkthrough of the full path before diving into milestones."
    );
  }

  if (roadmapTitle) {
    addSearch(
      `${roadmapTitle} walkthrough (YouTube search)`,
      `${roadmapTitle} tutorial roadmap`,
      "Use roadmap-title searches to find videos aligned with this exact track."
    );
  }

  (Array.isArray(roadmap.milestones) ? roadmap.milestones : []).forEach((milestone) => {
    const milestoneTitle = String(milestone?.title || "").trim();
    if (!milestoneTitle) return;
    const milestoneScope = [targetRole, milestoneTitle].filter(Boolean).join(" ").trim();
    addSearch(
      `${milestoneTitle} roadmap videos (YouTube search)`,
      `${milestoneScope} project tutorial`,
      `Deep-dive videos for the "${milestoneTitle}" stage of your path.`
    );
  });

  (Array.isArray(roadmap.projects) ? roadmap.projects : []).forEach((project) => {
    const projectTitle = String(project?.title || "").trim();
    if (!projectTitle) return;
    const projectScope = [targetRole, projectTitle].filter(Boolean).join(" ").trim();
    addSearch(
      `${projectTitle} build guide (YouTube search)`,
      `${projectScope} full project build`,
      "Project build videos help convert milestones into portfolio-ready outputs."
    );
  });

  return searches;
}

function getVideoRecommendations(roadmap, profile) {
  const targetRole = (roadmap?.targetRole || roadmap?.profile?.targetRole || profile?.targetRole || "").trim();
  if (!targetRole) return [];

  const focusArea = (roadmap?.focusArea || roadmap?.profile?.focusArea || profile?.focusArea || "").trim();
  const goals = (roadmap?.profile?.goals || profile?.goals || "").trim();
  const focusKey = resolveVideoFocusKey(targetRole, focusArea, goals);
  const focusList = YOUTUBE_RECOMMENDATIONS[focusKey] || YOUTUBE_RECOMMENDATIONS.default;
  const roadmapSpecific = getRoadmapSpecificVideoRecommendations(roadmap, targetRole, focusArea);

  const roleSpecific = [
    {
      name: `${targetRole} roadmap projects (YouTube search)`,
      url: toYouTubeSearchUrl(`${targetRole} roadmap portfolio projects`),
      reason: `Find role-specific project ideas and execution plans for ${targetRole}.`,
    },
    {
      name: `${targetRole} interview prep (YouTube search)`,
      url: toYouTubeSearchUrl(`${targetRole} interview questions and answers`),
      reason: `Prepare for the most common interview patterns in ${targetRole}.`,
    },
    {
      name: `${targetRole} day-in-the-life + skills (YouTube search)`,
      url: toYouTubeSearchUrl(`${targetRole} day in the life required skills`),
      reason: `Understand real job expectations and which skills matter first.`,
    },
  ];

  const merged = [...roleSpecific, ...roadmapSpecific, ...focusList];
  const seen = new Set();
  const unique = merged.filter((item) => {
    const key = `${item.name}::${item.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return unique.map((item) => ({ ...item, type: "YouTube" }));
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
  const needsDsa = profileNeedsDsaTraining(currentProfile);

  if (focusArea.includes("dsa") || needsDsa) {
    return {
      roleHeadline: "DSA-focused interview-ready engineer",
      foundations: ["Arrays", "Strings", "Hash Maps", "Complexity Analysis"],
      specialization: ["Two pointers", "Sliding window", "Trees/Graphs", "Dynamic Programming"],
      projects: [
        "LeetCode pattern tracker dashboard",
        "Algorithm visualizer with complexity comparison",
        "Mock interview simulator with timed coding rounds",
      ],
    };
  }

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

const RESUME_SKILL_PATTERNS = [
  { name: "Python", pattern: /\bpython\b/i },
  { name: "JavaScript", pattern: /\bjavascript\b|\bnode\.?js\b/i },
  { name: "TypeScript", pattern: /\btypescript\b|\bts\b/i },
  { name: "React", pattern: /\breact\b/i },
  { name: "React Native", pattern: /\breact native\b/i },
  { name: "SQL", pattern: /\bsql\b|\bpostgres\b|\bmysql\b/i },
  { name: "MongoDB", pattern: /\bmongodb\b|\bmongo\b/i },
  { name: "Docker", pattern: /\bdocker\b/i },
  { name: "Kubernetes", pattern: /\bkubernetes\b|\bk8s\b/i },
  { name: "AWS", pattern: /\baws\b|\bamazon web services\b/i },
  { name: "GCP", pattern: /\bgcp\b|\bgoogle cloud\b/i },
  { name: "Azure", pattern: /\bazure\b/i },
  { name: "TensorFlow", pattern: /\btensorflow\b/i },
  { name: "PyTorch", pattern: /\bpytorch\b/i },
  { name: "Scikit-learn", pattern: /\bscikit\b|\bsklearn\b/i },
  { name: "FastAPI", pattern: /\bfastapi\b/i },
  { name: "NLP", pattern: /\bnlp\b|\bnatural language\b/i },
  { name: "Computer Vision", pattern: /\bcomputer vision\b|\bopencv\b/i },
  { name: "MLOps", pattern: /\bmlops\b|\bml ops\b/i },
  { name: "LLM", pattern: /\bllm\b|\blarge language model\b|\brag\b|\bprompt\b/i },
  { name: "Git", pattern: /\bgit\b|\bgithub\b/i },
  { name: "CI/CD", pattern: /\bci\/cd\b|\bcontinuous integration\b/i },
];

const RESUME_ROLE_PATTERNS = [
  { role: "AI Engineer", pattern: /\bai engineer\b|\bllm\b|\brag\b|\bgenai\b/i },
  {
    role: "Machine Learning Engineer",
    pattern: /\bmachine learning\b|\bml engineer\b|\btensorflow\b|\bpytorch\b|\bmodel training\b/i,
  },
  { role: "Data Scientist", pattern: /\bdata scientist\b|\bstatistics\b|\bexperiment\b|\bhypothesis\b/i },
  { role: "Data Analyst", pattern: /\bdata analyst\b|\bdashboard\b|\bbi\b|\bsql\b/i },
  { role: "MLOps Engineer", pattern: /\bmlops\b|\bmodel deployment\b|\bmonitoring\b|\bkubernetes\b/i },
  { role: "NLP Engineer", pattern: /\bnlp\b|\btransformers\b|\btext classification\b/i },
  { role: "Computer Vision Engineer", pattern: /\bcomputer vision\b|\bopencv\b|\bobject detection\b/i },
  { role: "Backend Developer", pattern: /\bbackend\b|\bapi\b|\bmicroservice\b|\bexpress\b|\bfastapi\b/i },
  { role: "Full-Stack Developer", pattern: /\bfull[\s-]?stack\b|\bfrontend\b|\bbackend\b|\breact\b/i },
];

const RESUME_FOCUS_PATTERNS = [
  { focus: "LLM Apps", pattern: /\bllm\b|\brag\b|\bprompt\b|\bgenerative ai\b/i },
  { focus: "Machine Learning", pattern: /\bmachine learning\b|\bmodel training\b|\bsupervised\b/i },
  { focus: "Data Science", pattern: /\bdata science\b|\bstatistics\b|\bpython\b.*\bpandas\b/i },
  { focus: "MLOps", pattern: /\bmlops\b|\bmodel deployment\b|\bmonitoring\b|\bkubernetes\b/i },
  { focus: "Computer Vision", pattern: /\bcomputer vision\b|\bopencv\b|\bimage\b|\bobject detection\b/i },
  { focus: "NLP", pattern: /\bnlp\b|\bnatural language\b|\btransformers\b/i },
  { focus: "AI Product Engineering", pattern: /\bproduct\b|\buser\b|\bux\b|\bapi\b/i },
];

const DEFAULT_JOB_PREFERENCES = {
  country: "Any",
  state: "",
};

const JOB_COUNTRY_OPTIONS = [
  "Any",
  "India",
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "Singapore",
  "Australia",
  "United Arab Emirates",
];

const JOB_STATE_SUGGESTIONS = {
  India: ["Maharashtra", "Karnataka", "Telangana", "Delhi", "Tamil Nadu", "Gujarat", "Remote"],
  "United States": ["California", "New York", "Texas", "Washington", "Massachusetts", "Remote"],
  Canada: ["Ontario", "British Columbia", "Quebec", "Alberta", "Remote"],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland", "Remote"],
  Germany: ["Berlin", "Bavaria", "Hamburg", "Hesse", "Remote"],
  Singapore: ["Singapore", "Remote"],
  Australia: ["New South Wales", "Victoria", "Queensland", "Western Australia", "Remote"],
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Remote"],
};

const COMPANY_CONTACT_DIRECTORY = {
  Any: [
    {
      name: "NVIDIA",
      domain: "nvidia.com",
      website: "https://www.nvidia.com",
      careersUrl: "https://www.nvidia.com/en-us/about-nvidia/careers/",
      contactPageUrl: "https://www.nvidia.com/en-us/about-nvidia/contact-us/",
      tags: ["ai", "mlops", "data"],
    },
    {
      name: "IBM",
      domain: "ibm.com",
      website: "https://www.ibm.com",
      careersUrl: "https://www.ibm.com/careers",
      contactPageUrl: "https://www.ibm.com/contact",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "Oracle",
      domain: "oracle.com",
      website: "https://www.oracle.com",
      careersUrl: "https://www.oracle.com/careers/",
      contactPageUrl: "https://www.oracle.com/corporate/contact/",
      tags: ["data", "product", "mlops"],
    },
    {
      name: "Salesforce",
      domain: "salesforce.com",
      website: "https://www.salesforce.com",
      careersUrl: "https://careers.salesforce.com/en/jobs/",
      contactPageUrl: "https://www.salesforce.com/company/contact-us/",
      tags: ["ai", "product", "data"],
    },
  ],
  India: [
    {
      name: "TCS",
      domain: "tcs.com",
      website: "https://www.tcs.com",
      careersUrl: "https://www.tcs.com/careers",
      contactPageUrl: "https://www.tcs.com/contact-us",
      tags: ["ai", "data", "mlops", "product"],
    },
    {
      name: "Infosys",
      domain: "infosys.com",
      website: "https://www.infosys.com",
      careersUrl: "https://www.infosys.com/careers/",
      contactPageUrl: "https://www.infosys.com/contact/",
      tags: ["ai", "data", "mlops", "product"],
    },
    {
      name: "Wipro",
      domain: "wipro.com",
      website: "https://www.wipro.com",
      careersUrl: "https://careers.wipro.com/careers-home/",
      contactPageUrl: "https://www.wipro.com/contact-wipro/",
      tags: ["ai", "data", "mlops", "product"],
    },
    {
      name: "HCLTech",
      domain: "hcltech.com",
      website: "https://www.hcltech.com",
      careersUrl: "https://www.hcltech.com/careers",
      contactPageUrl: "https://www.hcltech.com/contact-us",
      tags: ["ai", "data", "mlops"],
    },
    {
      name: "Fractal",
      domain: "fractal.ai",
      website: "https://fractal.ai",
      careersUrl: "https://fractal.ai/careers/",
      contactPageUrl: "https://fractal.ai/contact-us/",
      tags: ["ai", "data"],
    },
  ],
  "United States": [
    {
      name: "Google",
      domain: "google.com",
      website: "https://about.google",
      careersUrl: "https://www.google.com/about/careers/applications/jobs/results/",
      contactPageUrl: "https://about.google/contact-google/",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "Microsoft",
      domain: "microsoft.com",
      website: "https://www.microsoft.com",
      careersUrl: "https://jobs.careers.microsoft.com/global/en/search",
      contactPageUrl: "https://support.microsoft.com/contactus",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "Amazon",
      domain: "amazon.com",
      website: "https://www.amazon.com",
      careersUrl: "https://www.amazon.jobs",
      contactPageUrl: "https://www.amazon.com/gp/help/customer/contact-us",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "Meta",
      domain: "meta.com",
      website: "https://www.meta.com",
      careersUrl: "https://www.metacareers.com/jobs",
      contactPageUrl: "https://about.meta.com/contact/",
      tags: ["ai", "product", "data"],
    },
    {
      name: "OpenAI",
      domain: "openai.com",
      website: "https://openai.com",
      careersUrl: "https://openai.com/careers/",
      contactPageUrl: "https://help.openai.com/",
      tags: ["ai", "product"],
    },
  ],
  Canada: [
    {
      name: "Shopify",
      domain: "shopify.com",
      website: "https://www.shopify.com",
      careersUrl: "https://www.shopify.com/careers",
      contactPageUrl: "https://www.shopify.com/contact",
      tags: ["ai", "data", "product"],
    },
    {
      name: "Cohere",
      domain: "cohere.com",
      website: "https://cohere.com",
      careersUrl: "https://cohere.com/careers",
      contactPageUrl: "https://cohere.com/contact",
      tags: ["ai", "nlp", "product"],
    },
    {
      name: "RBC",
      domain: "rbc.com",
      website: "https://www.rbc.com",
      careersUrl: "https://jobs.rbc.com/ca/en",
      contactPageUrl: "https://www.rbc.com/contact-us.html",
      tags: ["data", "product", "mlops"],
    },
    {
      name: "TD Bank",
      domain: "td.com",
      website: "https://www.td.com",
      careersUrl: "https://jobs.td.com/en-CA/",
      contactPageUrl: "https://www.td.com/ca/en/personal-banking/contact-us",
      tags: ["data", "product", "mlops"],
    },
  ],
  "United Kingdom": [
    {
      name: "Google DeepMind",
      domain: "deepmind.com",
      website: "https://deepmind.google",
      careersUrl: "https://deepmind.google/about/careers/",
      contactPageUrl: "https://deepmind.google/contact/",
      tags: ["ai", "nlp", "computer vision"],
    },
    {
      name: "Revolut",
      domain: "revolut.com",
      website: "https://www.revolut.com",
      careersUrl: "https://www.revolut.com/careers/",
      contactPageUrl: "https://www.revolut.com/contact-us/",
      tags: ["data", "product", "mlops"],
    },
    {
      name: "Barclays",
      domain: "barclays.com",
      website: "https://home.barclays",
      careersUrl: "https://search.jobs.barclays/",
      contactPageUrl: "https://home.barclays/contact-us/",
      tags: ["data", "mlops", "product"],
    },
    {
      name: "Arm",
      domain: "arm.com",
      website: "https://www.arm.com",
      careersUrl: "https://careers.arm.com",
      contactPageUrl: "https://www.arm.com/company/contact-us",
      tags: ["ai", "mlops", "computer vision"],
    },
  ],
  Germany: [
    {
      name: "SAP",
      domain: "sap.com",
      website: "https://www.sap.com",
      careersUrl: "https://jobs.sap.com",
      contactPageUrl: "https://www.sap.com/about/company/contact.html",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "Siemens",
      domain: "siemens.com",
      website: "https://www.siemens.com",
      careersUrl: "https://jobs.siemens.com",
      contactPageUrl: "https://www.siemens.com/global/en/general/contact.html",
      tags: ["ai", "data", "mlops", "computer vision"],
    },
    {
      name: "Bosch",
      domain: "bosch.com",
      website: "https://www.bosch.com",
      careersUrl: "https://www.bosch.com/careers/",
      contactPageUrl: "https://www.bosch.com/contact/",
      tags: ["ai", "data", "computer vision", "mlops"],
    },
    {
      name: "Celonis",
      domain: "celonis.com",
      website: "https://www.celonis.com",
      careersUrl: "https://www.celonis.com/careers/",
      contactPageUrl: "https://www.celonis.com/contact/",
      tags: ["data", "product", "ai"],
    },
  ],
  Singapore: [
    {
      name: "Grab",
      domain: "grab.com",
      website: "https://www.grab.com",
      careersUrl: "https://www.grab.careers/",
      contactPageUrl: "https://www.grab.com/sg/contact/",
      tags: ["ai", "data", "product"],
    },
    {
      name: "Sea",
      domain: "sea.com",
      website: "https://www.sea.com",
      careersUrl: "https://www.sea.com/careers",
      contactPageUrl: "https://www.sea.com/contact",
      tags: ["ai", "data", "mlops", "product"],
    },
    {
      name: "GovTech Singapore",
      domain: "tech.gov.sg",
      website: "https://www.tech.gov.sg",
      careersUrl: "https://www.tech.gov.sg/careers",
      contactPageUrl: "https://www.tech.gov.sg/contact-us/",
      tags: ["ai", "data", "product", "mlops"],
    },
    {
      name: "DBS",
      domain: "dbs.com",
      website: "https://www.dbs.com",
      careersUrl: "https://www.dbs.com/careers/",
      contactPageUrl: "https://www.dbs.com/contact/default.page",
      tags: ["data", "product", "mlops"],
    },
  ],
  Australia: [
    {
      name: "Atlassian",
      domain: "atlassian.com",
      website: "https://www.atlassian.com",
      careersUrl: "https://www.atlassian.com/company/careers",
      contactPageUrl: "https://www.atlassian.com/company/contact",
      tags: ["ai", "product", "mlops"],
    },
    {
      name: "Canva",
      domain: "canva.com",
      website: "https://www.canva.com",
      careersUrl: "https://www.canva.com/careers/",
      contactPageUrl: "https://www.canva.com/help/contact-us/",
      tags: ["ai", "product", "data", "computer vision"],
    },
    {
      name: "Telstra",
      domain: "telstra.com.au",
      website: "https://www.telstra.com.au",
      careersUrl: "https://careers.telstra.com/",
      contactPageUrl: "https://www.telstra.com.au/contact-us",
      tags: ["data", "mlops", "product"],
    },
    {
      name: "WiseTech Global",
      domain: "wisetechglobal.com",
      website: "https://www.wisetechglobal.com",
      careersUrl: "https://www.wisetechglobal.com/careers/",
      contactPageUrl: "https://www.wisetechglobal.com/contact-us/",
      tags: ["ai", "data", "mlops", "product"],
    },
  ],
  "United Arab Emirates": [
    {
      name: "G42",
      domain: "g42.ai",
      website: "https://www.g42.ai",
      careersUrl: "https://www.g42.ai/careers",
      contactPageUrl: "https://www.g42.ai/contact",
      tags: ["ai", "data", "mlops"],
    },
    {
      name: "Careem",
      domain: "careem.com",
      website: "https://www.careem.com",
      careersUrl: "https://www.careem.com/en-AE/careers/",
      contactPageUrl: "https://www.careem.com/en-AE/contact/",
      tags: ["ai", "data", "product"],
    },
    {
      name: "Emirates Group",
      domain: "emirates.com",
      website: "https://www.emirates.com",
      careersUrl: "https://www.emiratesgroupcareers.com",
      contactPageUrl: "https://www.emirates.com/ae/english/help/contact-emirates/",
      tags: ["data", "mlops", "product"],
    },
    {
      name: "e&",
      domain: "eand.com",
      website: "https://www.eand.com",
      careersUrl: "https://www.eand.com/en/careers.html",
      contactPageUrl: "https://www.eand.com/en/contact-us.html",
      tags: ["ai", "data", "mlops", "product"],
    },
  ],
};

const JOB_SUGGESTION_LIBRARY = [
  {
    id: "job-ai-engineer",
    title: "AI Engineer",
    searchKeywords: "AI Engineer Generative AI LLM",
    focusAreas: ["LLM Apps", "Machine Learning", "AI Product Engineering"],
    skillTags: ["Python", "LLM", "FastAPI", "Docker", "Git"],
    minYears: 0,
  },
  {
    id: "job-ml-engineer",
    title: "Machine Learning Engineer",
    searchKeywords: "Machine Learning Engineer PyTorch TensorFlow",
    focusAreas: ["Machine Learning", "MLOps"],
    skillTags: ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "Docker"],
    minYears: 1,
  },
  {
    id: "job-data-scientist",
    title: "Data Scientist",
    searchKeywords: "Data Scientist Python SQL",
    focusAreas: ["Data Science", "Machine Learning"],
    skillTags: ["Python", "SQL", "Scikit-learn", "Git"],
    minYears: 0,
  },
  {
    id: "job-mlops-engineer",
    title: "MLOps Engineer",
    searchKeywords: "MLOps Engineer Kubernetes Docker",
    focusAreas: ["MLOps", "Machine Learning"],
    skillTags: ["Docker", "Kubernetes", "AWS", "CI/CD", "Python"],
    minYears: 1,
  },
  {
    id: "job-nlp-engineer",
    title: "NLP Engineer",
    searchKeywords: "NLP Engineer Transformers LLM",
    focusAreas: ["NLP", "LLM Apps"],
    skillTags: ["Python", "NLP", "LLM", "PyTorch"],
    minYears: 1,
  },
  {
    id: "job-computer-vision-engineer",
    title: "Computer Vision Engineer",
    searchKeywords: "Computer Vision Engineer OpenCV",
    focusAreas: ["Computer Vision", "Machine Learning"],
    skillTags: ["Python", "Computer Vision", "PyTorch", "TensorFlow"],
    minYears: 1,
  },
  {
    id: "job-full-stack-ai-developer",
    title: "Full-Stack AI Developer",
    searchKeywords: "Full Stack AI Developer React Node",
    focusAreas: ["AI Product Engineering", "LLM Apps"],
    skillTags: ["JavaScript", "React", "Node.js", "LLM", "SQL"],
    minYears: 0,
  },
  {
    id: "job-genai-engineer",
    title: "Generative AI Engineer",
    searchKeywords: "Generative AI Engineer LangChain RAG",
    focusAreas: ["LLM Apps", "AI Product Engineering", "NLP"],
    skillTags: ["Python", "LLM", "NLP", "FastAPI", "Docker"],
    minYears: 0,
  },
  {
    id: "job-data-engineer",
    title: "Data Engineer",
    searchKeywords: "Data Engineer Python SQL ETL",
    focusAreas: ["Data Science", "MLOps"],
    skillTags: ["Python", "SQL", "AWS", "Docker", "Git"],
    minYears: 1,
  },
  {
    id: "job-ai-product-manager",
    title: "AI Product Manager",
    searchKeywords: "AI Product Manager Generative AI",
    focusAreas: ["AI Product Engineering", "LLM Apps"],
    skillTags: ["LLM", "Python", "SQL", "Git"],
    minYears: 1,
  },
  {
    id: "job-prompt-engineer",
    title: "Prompt Engineer",
    searchKeywords: "Prompt Engineer LLM RAG",
    focusAreas: ["LLM Apps", "NLP"],
    skillTags: ["LLM", "NLP", "Python", "Git"],
    minYears: 0,
  },
  {
    id: "job-ai-solutions-architect",
    title: "AI Solutions Architect",
    searchKeywords: "AI Solutions Architect Cloud MLOps",
    focusAreas: ["MLOps", "AI Product Engineering", "Machine Learning"],
    skillTags: ["AWS", "Docker", "Kubernetes", "Python", "CI/CD"],
    minYears: 2,
  },
  {
    id: "job-applied-ai-scientist",
    title: "Applied AI Scientist",
    searchKeywords: "Applied AI Scientist Machine Learning",
    focusAreas: ["Machine Learning", "Data Science", "LLM Apps"],
    skillTags: ["Python", "PyTorch", "TensorFlow", "Scikit-learn", "LLM"],
    minYears: 1,
  },
  {
    id: "job-analytics-engineer",
    title: "Analytics Engineer",
    searchKeywords: "Analytics Engineer SQL Python",
    focusAreas: ["Data Science", "AI Product Engineering"],
    skillTags: ["SQL", "Python", "Git", "Docker"],
    minYears: 0,
  },
  {
    id: "job-ml-research-intern",
    title: "Machine Learning Research Intern",
    searchKeywords: "Machine Learning Research Intern AI",
    focusAreas: ["Machine Learning", "NLP", "Computer Vision"],
    skillTags: ["Python", "PyTorch", "TensorFlow", "Git"],
    minYears: 0,
  },
];

function normalizeJobPreferences(preferences = {}) {
  const rawCountry = String(preferences?.country ?? DEFAULT_JOB_PREFERENCES.country).trim();
  const state = String(preferences?.state ?? DEFAULT_JOB_PREFERENCES.state)
    .replace(/\s+/g, " ")
    .trim();
  const country = rawCountry || DEFAULT_JOB_PREFERENCES.country;
  return { country, state };
}

function getJobLocationLabel(preferences = {}, includeAnyCountry = false) {
  const normalized = normalizeJobPreferences(preferences);
  const parts = [];
  if (normalized.state) parts.push(normalized.state);
  if (normalized.country && (includeAnyCountry || normalized.country !== "Any")) parts.push(normalized.country);
  return parts.join(", ");
}

function inferCompanyTagsForJob(jobTitle) {
  const lower = String(jobTitle || "").toLowerCase();
  const tags = ["ai"];
  if (/\bdata|analytics|scientist|analyst\b/.test(lower)) tags.push("data");
  if (/\bmlops|architect|devops|platform\b/.test(lower)) tags.push("mlops");
  if (/\bproduct|full-stack|full stack|backend|frontend|manager\b/.test(lower)) tags.push("product");
  if (/\bnlp|language\b/.test(lower)) tags.push("nlp");
  if (/\bvision|image\b/.test(lower)) tags.push("computer vision");
  return Array.from(new Set(tags));
}

function buildEmailRoute(company) {
  if (company?.contactEmail) return company.contactEmail;
  if (company?.domain) return `Use careers form (common format: firstname.lastname@${company.domain}, verify first)`;
  return "Use official careers/contact page.";
}

function buildPhoneRoute(company) {
  if (company?.contactPhone) return company.contactPhone;
  return "Use official contact page for local office/recruitment number.";
}

function getCompanyContactLeads(jobTitle, preferences = DEFAULT_JOB_PREFERENCES, limit = 3) {
  const normalized = normalizeJobPreferences(preferences);
  const roleTags = inferCompanyTagsForJob(jobTitle);
  const localized = COMPANY_CONTACT_DIRECTORY[normalized.country] || [];
  const global = COMPANY_CONTACT_DIRECTORY.Any || [];
  const combined = [...localized, ...global];

  const ranked = combined
    .map((company) => {
      const tags = Array.isArray(company?.tags) ? company.tags.map((tag) => String(tag || "").toLowerCase()) : [];
      const tagScore = roleTags.reduce((sum, tag) => sum + (tags.includes(String(tag || "").toLowerCase()) ? 3 : 0), 0);
      const countryBoost = normalized.country !== "Any" && localized.includes(company) ? 4 : 0;
      return { company, score: tagScore + countryBoost };
    })
    .sort((a, b) => b.score - a.score || String(a.company?.name || "").localeCompare(String(b.company?.name || "")));

  const picked = [];
  const seen = new Set();
  for (const entry of ranked) {
    const nameKey = String(entry.company?.name || "").toLowerCase();
    if (!nameKey || seen.has(nameKey)) continue;
    seen.add(nameKey);
    picked.push({
      name: entry.company.name,
      website: entry.company.website,
      careersUrl: entry.company.careersUrl,
      contactPageUrl: entry.company.contactPageUrl,
      emailRoute: buildEmailRoute(entry.company),
      phoneRoute: buildPhoneRoute(entry.company),
      linkedinSearchUrl: toLinkedInJobSearchUrl(`${jobTitle} ${entry.company.name}`, preferences),
    });
    if (picked.length >= limit) break;
  }
  return picked;
}

function normalizeResumeText(text) {
  return String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

const MIN_RESUME_TEXT_LENGTH = 30;

let tesseractLoadPromise = null;

function ensureTesseractOnWeb() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Image OCR is available on web mode."));
  }
  if (window.Tesseract?.recognize) return Promise.resolve(window.Tesseract);
  if (tesseractLoadPromise) return tesseractLoadPromise;

  tesseractLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-tesseract-web="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Tesseract));
      existing.addEventListener("error", () => reject(new Error("Could not load OCR engine.")));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.async = true;
    script.dataset.tesseractWeb = "1";
    script.onload = () => {
      if (window.Tesseract?.recognize) resolve(window.Tesseract);
      else reject(new Error("OCR engine loaded but not initialized."));
    };
    script.onerror = () => reject(new Error("Could not download OCR engine. Check your internet and retry."));
    document.head.appendChild(script);
  });

  return tesseractLoadPromise;
}

async function extractImageTextWithWebOcr(file) {
  const Tesseract = await ensureTesseractOnWeb();
  const result = await Tesseract.recognize(file, "eng");
  return String(result?.data?.text || "")
    .replace(/\s+/g, " ")
    .trim();
}

function pickResumeFileFromWeb() {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(null);
      return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".png,.jpg,.jpeg,.webp,.bmp,image/*";

    let settled = false;
    let focusTimer = null;

    const onWindowFocus = () => {
      // Some browsers do not emit change/cancel when user closes picker without selecting a file.
      focusTimer = setTimeout(() => {
        finish(input.files?.[0] || null);
      }, 260);
    };

    const finish = (file) => {
      if (settled) return;
      settled = true;
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", onWindowFocus);
      }
      if (focusTimer) clearTimeout(focusTimer);
      input.onchange = null;
      input.oncancel = null;
      resolve(file || null);
    };

    input.onchange = () => finish(input.files?.[0] || null);
    input.oncancel = () => finish(null);
    if (typeof window !== "undefined") {
      window.addEventListener("focus", onWindowFocus, { once: true });
    }
    input.click();
  });
}

async function extractResumeTextFromFileOnWeb(file) {
  const fileName = String(file?.name || "").toLowerCase();
  const type = String(file?.type || "").toLowerCase();
  const isImage =
    type.startsWith("image/") || /\.(png|jpe?g|webp|bmp|gif)$/i.test(fileName);

  if (isImage) {
    return extractImageTextWithWebOcr(file);
  }

  throw new Error("Unsupported file type. Please choose a resume image (PNG/JPG/WebP).");
}

function extractResumeHighlights(text, maxItems = 4) {
  const lines = String(text || "")
    .split(/\n+/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
  const actionRegex = /\b(built|developed|designed|implemented|deployed|improved|optimized|led|created|delivered|launched|achieved)\b/i;
  const preferred = lines.filter((line) => actionRegex.test(line));
  const source = preferred.length ? preferred : lines;
  return source.slice(0, maxItems).map((line) => truncateText(line, 110));
}

function extractResumeYearsExperience(text) {
  const matches = [...String(text || "").toLowerCase().matchAll(/(\d{1,2})\s*\+?\s*(?:years?|yrs?)/g)];
  if (!matches.length) return 0;
  return matches.reduce((max, match) => Math.max(max, Number(match[1]) || 0), 0);
}

function extractResumeContactInfo(text) {
  const source = String(text || "");
  const emailMatch = source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const email = emailMatch ? String(emailMatch[0]).trim() : "";

  const phoneCandidates = source.match(/(?:\+?\d[\d\s().-]{8,}\d)/g) || [];
  const normalizedPhones = phoneCandidates
    .map((candidate) => String(candidate || "").trim())
    .filter((candidate) => {
      const digits = candidate.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    })
    .map((candidate) => candidate.replace(/\s+/g, " "));

  return {
    email,
    phone: normalizedPhones[0] || "",
  };
}

function detectResumeSkills(text) {
  const normalized = String(text || "");
  return RESUME_SKILL_PATTERNS.filter((entry) => entry.pattern.test(normalized)).map((entry) => entry.name);
}

function inferResumeRole(text, currentProfile) {
  const source = String(text || "");
  let best = { role: "", score: 0 };
  RESUME_ROLE_PATTERNS.forEach((entry) => {
    const score = entry.pattern.test(source) ? 1 : 0;
    if (score > best.score) best = { role: entry.role, score };
  });
  if (best.role) return best.role;
  return currentProfile?.targetRole?.trim() || "AI Engineer";
}

function inferResumeFocusArea(text, currentProfile) {
  const source = String(text || "");
  let best = { focus: "", score: 0 };
  RESUME_FOCUS_PATTERNS.forEach((entry) => {
    const score = entry.pattern.test(source) ? 1 : 0;
    if (score > best.score) best = { focus: entry.focus, score };
  });
  if (best.focus) return best.focus;
  return currentProfile?.focusArea || "LLM Apps";
}

function inferResumeLanguage(skills, currentProfile) {
  const ordered = ["Python", "JavaScript", "TypeScript", "Java", "C++", "Go", "SQL"];
  const found = ordered.find((language) => skills.includes(language));
  return found || currentProfile?.primaryLanguage || "Python";
}

function inferResumeExperienceLevel(years, text, currentLevel) {
  const lower = String(text || "").toLowerCase();
  if (years >= 5) return "Advanced";
  if (years >= 2) return "Intermediate";
  if (/\b(career transition|switching careers|bootcamp|non-tech)\b/i.test(lower)) return "Career Switcher";
  if (/\b(intern|fresher|entry level|student)\b/i.test(lower)) return "Beginner";
  return currentLevel || "Beginner";
}

function getResumeDefaultsByLevel(level) {
  if (level === "Advanced") return { timeline: "60", hoursPerWeek: "8" };
  if (level === "Intermediate") return { timeline: "90", hoursPerWeek: "10" };
  return { timeline: "180", hoursPerWeek: "12" };
}

function buildResumeInsights(resumeText, currentProfile) {
  const normalized = normalizeResumeText(resumeText);
  const words = normalized ? normalized.split(/\s+/).filter(Boolean).length : 0;
  const yearsExperience = extractResumeYearsExperience(normalized);
  const contact = extractResumeContactInfo(normalized);
  const skills = detectResumeSkills(normalized);
  const highlights = extractResumeHighlights(normalized, 4);
  const inferredRole = inferResumeRole(normalized, currentProfile);
  const inferredFocusArea = inferResumeFocusArea(normalized, currentProfile);
  const inferredLanguage = inferResumeLanguage(skills, currentProfile);
  const inferredExperienceLevel = inferResumeExperienceLevel(
    yearsExperience,
    normalized,
    currentProfile?.experienceLevel
  );
  const defaults = getResumeDefaultsByLevel(inferredExperienceLevel);
  const expectedTrack = getTrackConfig({ ...currentProfile, targetRole: inferredRole, focusArea: inferredFocusArea });
  const expectedSkills = Array.from(new Set([...(expectedTrack.foundations || []), ...(expectedTrack.specialization || [])]));
  const lowerResume = normalized.toLowerCase();
  const gaps = expectedSkills
    .filter((skill) => !lowerResume.includes(String(skill || "").toLowerCase()))
    .slice(0, 5);
  const strengths = skills.slice(0, 7);
  const confidence = Math.max(
    35,
    Math.min(98, 35 + strengths.length * 7 + highlights.length * 6 + Math.min(20, yearsExperience * 3))
  );
  const summary = [
    `Resume indicates a ${inferredExperienceLevel.toLowerCase()} profile targeting ${inferredRole}.`,
    strengths.length ? `Detected strengths: ${strengths.slice(0, 4).join(", ")}.` : "Detected strengths are limited; add more concrete project details.",
    gaps.length ? `Top gaps to close next: ${gaps.slice(0, 3).join(", ")}.` : "Core skill coverage looks strong for this track.",
  ].join(" ");

  return {
    sourceSignature: hashString(normalized || "empty"),
    analyzedAt: new Date().toISOString(),
    words,
    yearsExperience,
    confidence,
    inferredRole,
    inferredFocusArea,
    inferredLanguage,
    inferredExperienceLevel,
    recommendedTimeline: defaults.timeline,
    recommendedHoursPerWeek: defaults.hoursPerWeek,
    email: contact.email,
    phone: contact.phone,
    strengths,
    highlights,
    gaps,
    summary,
  };
}

function toLinkedInJobSearchUrl(query, preferences = DEFAULT_JOB_PREFERENCES) {
  const location = getJobLocationLabel(preferences);
  const locationParam = location ? `&location=${encodeURIComponent(location)}` : "";
  return `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query || "AI Engineer")}${locationParam}`;
}

function toIndeedJobSearchUrl(query, preferences = DEFAULT_JOB_PREFERENCES) {
  const location = getJobLocationLabel(preferences);
  const locationParam = location ? `&l=${encodeURIComponent(location)}` : "";
  return `https://www.indeed.com/jobs?q=${encodeURIComponent(query || "AI Engineer")}${locationParam}`;
}

function getResumeJobSuggestions(resumeInsights, currentProfile, jobPreferences = DEFAULT_JOB_PREFERENCES) {
  if (!resumeInsights) return [];

  const normalizedPrefs = normalizeJobPreferences(jobPreferences);
  const locationLabel = getJobLocationLabel(normalizedPrefs);
  const locationBadge = locationLabel || "Any location";
  const resumeSkills = new Set((resumeInsights.strengths || []).map((skill) => String(skill || "").toLowerCase()));
  const focus = String(resumeInsights.inferredFocusArea || currentProfile?.focusArea || "").toLowerCase();
  const role = String(resumeInsights.inferredRole || currentProfile?.targetRole || "").toLowerCase();
  const years = Number(resumeInsights.yearsExperience || 0);

  const scored = JOB_SUGGESTION_LIBRARY.map((job) => {
    const matches = job.skillTags.filter((skill) => resumeSkills.has(String(skill || "").toLowerCase()));
    const focusMatch = job.focusAreas.some((item) => String(item || "").toLowerCase() === focus);
    const roleMatch = role.includes(job.title.toLowerCase().split(" ")[0]);
    const experienceFit = years >= job.minYears;
    const matchScore = Math.max(
      40,
      Math.min(
        99,
        42 + matches.length * 10 + (focusMatch ? 14 : 0) + (roleMatch ? 8 : 0) + (experienceFit ? 6 : -6)
      )
    );
    const missing = job.skillTags.filter((skill) => !resumeSkills.has(String(skill || "").toLowerCase())).slice(0, 3);
    const companies = getCompanyContactLeads(job.title, normalizedPrefs, 3);

    return {
      id: job.id,
      title: job.title,
      match: matchScore,
      why: matches.length
        ? `Matched skills: ${matches.slice(0, 4).join(", ")}`
        : "Role fit is inferred from your overall profile and focus area.",
      gap: missing.length ? `Build evidence for: ${missing.join(", ")}` : "You already cover most core signals for this role.",
      location: locationBadge,
      searchUrl: toLinkedInJobSearchUrl(job.searchKeywords, normalizedPrefs),
      indeedUrl: toIndeedJobSearchUrl(job.searchKeywords, normalizedPrefs),
      companies,
      contactPlan: [
        `Apply through official careers page for ${job.title} openings.`,
        "Message recruiter or hiring manager on LinkedIn with a portfolio-based intro.",
        "Follow up in 5-7 days with project proof and role-specific resume bullet points.",
      ],
    };
  });

  return scored
    .sort((a, b) => b.match - a.match || a.title.localeCompare(b.title))
    .slice(0, Math.min(10, JOB_SUGGESTION_LIBRARY.length));
}

function applyResumeInsightsToProfile(currentProfile, resumeInsights) {
  if (!resumeInsights) return currentProfile;
  const next = { ...currentProfile };

  const roleLooksDefault = !next.targetRole || next.targetRole === DEFAULT_PROFILE.targetRole;
  const focusLooksDefault = !next.focusArea || next.focusArea === DEFAULT_PROFILE.focusArea;
  const languageLooksDefault = !next.primaryLanguage || next.primaryLanguage === DEFAULT_PROFILE.primaryLanguage;
  const timelineLooksDefault = !next.timeline || next.timeline === DEFAULT_PROFILE.timeline;
  const hoursLooksDefault = !next.hoursPerWeek || next.hoursPerWeek === DEFAULT_PROFILE.hoursPerWeek;

  if (roleLooksDefault) next.targetRole = resumeInsights.inferredRole;
  if (focusLooksDefault) next.focusArea = resumeInsights.inferredFocusArea;
  if (languageLooksDefault) next.primaryLanguage = resumeInsights.inferredLanguage;
  if (timelineLooksDefault) next.timeline = resumeInsights.recommendedTimeline;
  if (hoursLooksDefault) next.hoursPerWeek = resumeInsights.recommendedHoursPerWeek;
  next.experienceLevel = resumeInsights.inferredExperienceLevel || next.experienceLevel;

  if (!String(next.background || "").trim() && resumeInsights.strengths?.length) {
    next.background = `Resume strengths: ${resumeInsights.strengths.slice(0, 6).join(", ")}.`;
  }

  if (!String(next.goals || "").trim()) {
    next.goals = `Become interview-ready for ${next.targetRole} roles with portfolio proof and measurable project outcomes.`;
  }

  return next;
}

function enhanceRoadmapWithResume(roadmap, resumeInsights, jobSuggestions = []) {
  if (!roadmap || !resumeInsights) return roadmap;

  const strengthsLine = resumeInsights.strengths?.length
    ? `Leverage your existing strengths early: ${resumeInsights.strengths.slice(0, 4).join(", ")}.`
    : "Map your previous work to this roadmap so each milestone has evidence from your resume.";
  const gapLine = resumeInsights.gaps?.length
    ? `Close these gaps as priority: ${resumeInsights.gaps.slice(0, 3).join(", ")}.`
    : "You have strong coverage; focus on deeper project quality and measurable outcomes.";
  const targetJobLine = jobSuggestions.length
    ? `Apply to these target roles after milestone 3: ${jobSuggestions.slice(0, 3).map((job) => job.title).join(", ")}.`
    : "Add at least 5 role-specific applications after your first two portfolio projects are polished.";

  const milestones = (roadmap.milestones || []).map((milestone) => {
    if (milestone.id === "foundations") {
      return {
        ...milestone,
        tasks: [strengthsLine, gapLine, ...(milestone.tasks || [])].slice(0, 6),
      };
    }
    if (milestone.id === "launch") {
      return {
        ...milestone,
        tasks: [...(milestone.tasks || []), targetJobLine].slice(0, 6),
      };
    }
    return milestone;
  });

  const resumeResources = jobSuggestions.slice(0, 3).map((job) => ({
    name: `${job.title} roles (LinkedIn search)`,
    type: "jobs",
    url: job.searchUrl,
    reason: `Use this search to benchmark required skills and tune your resume bullets.`,
  }));

  return {
    ...roadmap,
    summary: `${roadmap.summary} Resume signal: ${resumeInsights.summary}`,
    milestones,
    resources: [...resumeResources, ...(roadmap.resources || [])].slice(0, 10),
    resumeInsights,
    suggestedJobs: jobSuggestions,
  };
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

function getRoadmapTaskContextPool(roadmap) {
  if (!Array.isArray(roadmap?.milestones)) return [];
  const pool = [];
  roadmap.milestones.forEach((milestone) => {
    const milestoneTitle = String(milestone?.title || "Roadmap task");
    const tasks = Array.isArray(milestone?.tasks) ? milestone.tasks : [];
    if (!tasks.length) {
      pool.push(`${milestoneTitle} -> Complete one concrete deliverable`);
      return;
    }
    tasks.slice(0, 3).forEach((task) => {
      pool.push(`${milestoneTitle} -> "${String(task || "").trim()}"`);
    });
  });
  return pool;
}

function getDailyQuestionSet(roadmap, currentProfile, seed, count = 10) {
  const requestedCount = Math.max(1, Number(count) || 1);
  const includeDsa = profileNeedsDsaTraining(currentProfile);
  const basePool = includeDsa
    ? [...DAILY_DSA_QUESTION_BANK, ...DAILY_QUESTION_BANK]
    : [...DAILY_QUESTION_BANK];

  if (!basePool.length) return [];

  const normalizedSeed = Math.abs(Number(seed) || 0);
  const offset = normalizedSeed % basePool.length;
  const rotated = [...basePool.slice(offset), ...basePool.slice(0, offset)];
  const selected = rotated.slice(0, Math.min(requestedCount, rotated.length));
  const contextPool = getRoadmapTaskContextPool(roadmap);

  return selected.map((question, index) => {
    const context = contextPool.length ? contextPool[(normalizedSeed + index) % contextPool.length] : "";
    return {
      ...question,
      prompt: context ? `${question.prompt}\n\nRoadmap context: ${context}` : question.prompt,
    };
  });
}

function getDailyQuestion(roadmap, seed, currentProfile) {
  const list = getDailyQuestionSet(roadmap, currentProfile, seed, 1);
  return list[0] || DAILY_QUESTION_BANK[0];
}

function getTestSeries(roadmap, seed, difficulty = "Medium") {
  const count = 6;
  const questions = [];
  const bank = TEST_SERIES_MCQ_BANK[difficulty] || TEST_SERIES_MCQ_BANK.Medium;
  const normalizedSeed = Number(seed) || 0;

  for (let i = 0; i < count; i += 1) {
    const picked = pickFromBank(bank, normalizedSeed + i * 13);
    if (picked && !questions.find((q) => q.id === picked.id)) questions.push(picked);
  }

  const milestones = Array.isArray(roadmap?.milestones) ? roadmap.milestones : [];
  const milestonePickCount = Math.min(4, milestones.length);
  const offset = milestones.length ? Math.abs(normalizedSeed) % milestones.length : 0;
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
        const baseItem = {
          id: `milestone-${milestone.id}`,
          title: `${milestone.phase} Checkpoint`,
          topic: milestone.title,
          question: `Which option best proves you completed "${milestone.title}"?`,
          options,
          correctIndex: 0,
          explanation: "Completion should be proven by a deliverable you can demo or share, not only consumption.",
          index: index + 1,
        };
        return randomizeMcqOptions(baseItem, normalizedSeed + hashString(baseItem.id));
      })
    : [];

  const baseQuestions = questions.map((item, index) => {
    const baseItem = {
      id: item.id,
      title: "Skill Test",
      topic: item.topic,
      question: item.question,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      index: milestoneQuestions.length + index + 1,
    };
    return randomizeMcqOptions(baseItem, normalizedSeed + hashString(baseItem.id));
  });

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

function getTheoryNotesForMilestone(milestone, profile) {
  const title = String(milestone?.title || "this milestone");
  const focus = String(profile?.focusArea || "").toLowerCase();

  if (focus.includes("llm")) {
    return [
      `Core idea: explain "${title}" in 3 bullets (what it is, when to use it, when it fails).`,
      "Key concepts: tokens, context window, prompt structure, and grounding vs hallucination.",
      "Safety checklist: input validation, prompt-injection awareness, and data privacy boundaries.",
      "Retention: make 5 flashcards (Q/A) and review tomorrow.",
    ];
  }

  if (focus.includes("data")) {
    return [
      `Core idea: explain "${title}" in 3 bullets (goal, inputs, outputs).`,
      "Key concepts: data types, distributions, leakage, and train/validation/test splits.",
      "Quality checklist: missing values, outliers, and a simple baseline metric.",
      "Retention: make 5 flashcards (Q/A) and review tomorrow.",
    ];
  }

  return [
    `Core idea: explain "${title}" in 3 bullets (what, why, how).`,
    "Key concepts: definitions, inputs/outputs, and common failure modes.",
    "Quality checklist: what 'done' looks like and how you'd verify it works.",
    "Retention: make 5 flashcards (Q/A) and review tomorrow.",
  ];
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildLearningNotesHtml(roadmap, profile, videoRecommendations) {
  const safeProfile = profile || {};
  const safeRoadmap = roadmap || {};
  const track = getTrackConfig(safeProfile);
  const dateLabel = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const role = safeProfile.targetRole || safeRoadmap.targetRole || "Career Track";
  const focus = safeProfile.focusArea || safeRoadmap.focusArea || "AI";
  const language = safeProfile.primaryLanguage || "N/A";
  const hours = safeProfile.hoursPerWeek || safeRoadmap.weeklyHours || "10";
  const timeline = safeProfile.timeline || safeRoadmap.timelineDays || "90";

  const weekly = Array.isArray(safeRoadmap.weeklySystem) ? safeRoadmap.weeklySystem : [];
  const resources = Array.isArray(safeRoadmap.resources) ? safeRoadmap.resources : [];
  const milestones = Array.isArray(safeRoadmap.milestones) ? safeRoadmap.milestones : [];
  const videos = Array.isArray(videoRecommendations) ? videoRecommendations : [];

  const milestoneHtml = milestones
    .map((m, idx) => {
      const notes = getTheoryNotesForMilestone(m, safeProfile);
      const tasks = Array.isArray(m.tasks) ? m.tasks.slice(0, 6) : [];
      return `
        <section class="card">
          <div class="kicker">Stage ${idx + 1} • ${escapeHtml(m.phase || "")} • ${escapeHtml(m.duration || "")}</div>
          <h2>${escapeHtml(m.title || `Milestone ${idx + 1}`)}</h2>
          <p class="muted">${escapeHtml(m.objective || "")}</p>

          ${tasks.length ? `<h3>Top Tasks</h3><ul>${tasks.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}

          <h3>Theory Notes (easy steps)</h3>
          <ol>
            ${notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}
          </ol>

          ${m.deliverable ? `<div class="deliverable"><div class="label">Deliverable</div><div>${escapeHtml(m.deliverable)}</div></div>` : ""}
        </section>
      `;
    })
    .join("\n");

  const weeklyHtml = weekly.length ? `<ol>${weekly.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ol>` : "<p class=\"muted\">No weekly system saved yet.</p>";

  const resourcesHtml = resources.length
    ? `<ul>${resources
        .slice(0, 10)
        .map((r) => {
          const url = r.url ? String(r.url) : "";
          return `<li><b>${escapeHtml(r.name || "Resource")}</b> — ${escapeHtml(r.reason || "")} ${
            url ? `(<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>)` : ""
          }</li>`;
        })
        .join("")}</ul>`
    : "<p class=\"muted\">No resources saved yet.</p>";

  const videosHtml = videos.length
    ? `<ul>${videos
        .slice(0, 8)
        .map((v) => `<li><b>${escapeHtml(v.name || "Video")}</b> — ${escapeHtml(v.reason || "")} (<a href="${escapeHtml(v.url)}">${escapeHtml(v.url)}</a>)</li>`)
        .join("")}</ul>`
    : "<p class=\"muted\">Select a target role to unlock recommended videos.</p>";

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(role)} Learning Notes</title>
    <style>
      body { font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 0; padding: 24px; background: #0b1220; color: #eaf1ff; }
      .header { display:flex; justify-content:space-between; gap:16px; align-items:flex-start; margin-bottom: 18px; }
      .title { font-size: 24px; font-weight: 900; margin: 0; }
      .sub { color:#9bb0d6; margin-top: 6px; line-height: 1.4; }
      .meta { text-align:right; color:#9bb0d6; font-size: 12px; }
      .pillrow { margin-top: 10px; display:flex; flex-wrap:wrap; gap:8px; }
      .pill { display:inline-block; border:1px solid #1a2d57; background:#0f182c; padding:6px 10px; border-radius:999px; font-size: 12px; color:#cfe0ff; }
      .grid { display:grid; grid-template-columns: 1fr; gap: 14px; }
      .card { border:1px solid #16294d; background: rgba(15,24,44,0.82); border-radius: 14px; padding: 16px; }
      h2 { margin: 8px 0 6px; font-size: 18px; }
      h3 { margin: 14px 0 8px; font-size: 13px; color:#bcd7f7; text-transform: uppercase; letter-spacing: 0.08em; }
      ul, ol { margin: 8px 0 0 18px; padding: 0; }
      li { margin: 6px 0; line-height: 1.5; color:#dbe8fb; }
      .muted { color:#9bb0d6; }
      .kicker { color:#77a7ff; font-weight:800; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
      .deliverable { margin-top: 12px; padding: 12px; border-radius: 12px; background: rgba(11,19,35,0.9); border:1px dashed #1d2a48; }
      .label { font-weight: 900; color:#bcd7f7; margin-bottom: 6px; }
      .twocol { display:grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      @media print { body { background: #ffffff; color:#0b1220; } .card { background:#ffffff; } a { color:#0b4aa6; } }
      @media (max-width: 860px) { .twocol { grid-template-columns: 1fr; } .meta { text-align:left; } .header { flex-direction:column; } }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <h1 class="title">${escapeHtml(role)} — Learning Notes</h1>
        <div class="sub">Easy-to-follow notes + milestone checklist tailored to your target. Print to PDF to save.</div>
        <div class="pillrow">
          <span class="pill">Focus: ${escapeHtml(focus)}</span>
          <span class="pill">Language: ${escapeHtml(language)}</span>
          <span class="pill">Timeline: ${escapeHtml(timeline)} days</span>
          <span class="pill">Hours/week: ${escapeHtml(hours)}</span>
        </div>
      </div>
      <div class="meta">
        <div>${escapeHtml(dateLabel)}</div>
        <div>${escapeHtml(safeProfile.name || "")}</div>
      </div>
    </div>

    <div class="grid">
      <section class="card">
        <div class="kicker">Track Plan</div>
        <h2>${escapeHtml(track.roleHeadline || "Your track")}</h2>
        <div class="twocol">
          <div>
            <h3>Foundations</h3>
            <ul>${(track.foundations || []).map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
          </div>
          <div>
            <h3>Specialization</h3>
            <ul>${(track.specialization || []).map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
          </div>
        </div>
        <h3>Portfolio Ideas</h3>
        <ul>${(track.projects || []).map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
      </section>

      <section class="card">
        <div class="kicker">Weekly System</div>
        ${weeklyHtml}
      </section>

      <section class="card">
        <div class="kicker">Best Videos</div>
        ${videosHtml}
      </section>

      <section class="card">
        <div class="kicker">Resources</div>
        ${resourcesHtml}
      </section>

      ${milestoneHtml}
    </div>
  </body>
</html>
  `.trim();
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
  const [dailyAnswerDrafts, setDailyAnswerDrafts] = useState({});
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
  const [resumeText, setResumeText] = useState("");
  const [resumeInsights, setResumeInsights] = useState(null);
  const [resumeJobs, setResumeJobs] = useState([]);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeBusyAction, setResumeBusyAction] = useState("");
  const [resumeSource, setResumeSource] = useState("");
  const [jobCountry, setJobCountry] = useState(DEFAULT_JOB_PREFERENCES.country);
  const [jobState, setJobState] = useState(DEFAULT_JOB_PREFERENCES.state);

  function smoothLayout() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }

  useEffect(() => {
    bootstrap();
  }, []);

  useEffect(() => {
    if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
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
  const dailyQuestions = getDailyQuestionSet(currentRoadmap, profile, dailyQuestionSeed || dailySeed, 10);
  const testSeries = getTestSeries(currentRoadmap, testSeed || dailySeed, testDifficulty);
  const testAnsweredCount = Object.keys(testMcqAnswers || {}).length;
  const testCorrectCount = testSeries.reduce((sum, item) => {
    const picked = testMcqAnswers?.[item.id];
    return sum + (picked != null && picked === item.correctIndex ? 1 : 0);
  }, 0);
  const testTotalCount = Math.max(1, testSeries.length);
  const testPercent = Math.round((testCorrectCount / testTotalCount) * 100);
  const testIsComplete = testSeries.length > 0 && testAnsweredCount >= testSeries.length;
  const testReview = useMemo(() => {
    const wrong = [];
    const missed = [];
    for (const item of testSeries) {
      const picked = testMcqAnswers?.[item.id];
      if (picked == null) {
        missed.push(item);
        continue;
      }
      if (picked !== item.correctIndex) wrong.push(item);
    }
    const topics = Array.from(new Set([...wrong, ...missed].map((q) => String(q.topic || "General")))).slice(0, 6);
    return { wrong, missed, topics };
  }, [testSeries, testMcqAnswers]);
  const milestoneProgressData = getMilestoneProgress(currentRoadmap);
  const nextTask = getNextTask(currentRoadmap);
  const careerPathSteps = getCareerPathSteps(currentRoadmap);
  const loginMeta = useMemo(() => getLoginStreak(authUser?.loginDays), [authUser?.loginDays]);
  const isRoadmapNav = activeNav === "roadmap";
  const isJobsNav = activeNav === "jobs";
  const isDsaLearningNav = activeNav === "dsaLearning";
  const dsaProfileSnapshot = useMemo(
    () => ({ ...profile, focusArea: "DSA & Interview Prep" }),
    [profile]
  );
  const dsaTrack = useMemo(() => getTrackConfig(dsaProfileSnapshot), [dsaProfileSnapshot]);
  const dsaVideoResources = YOUTUBE_RECOMMENDATIONS["DSA & Interview Prep"] || [];
  const dsaNeedsSignal = profileNeedsDsaTraining(profile);
  const todayDailyEntry = normalizeDailyEntry(dailyAnswers?.[todayKey]);
  const answeredTodayCount = getAnsweredCountFromDailyEntry(todayDailyEntry);
  const dailyAnswerCount = useMemo(
    () => Object.values(dailyAnswers || {}).reduce((sum, entry) => sum + getAnsweredCountFromDailyEntry(entry), 0),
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
      const answered = getAnsweredCountFromDailyEntry(dailyAnswers?.[key]) > 0;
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
      subtitle: "Track milestones, deliverables, portfolio progress, and project outcomes in one place.",
    },
    jobs: {
      title: "Jobs Hub",
      subtitle: "Analyze resume, shortlist jobs, and organize company contact routes from one dedicated workspace.",
    },
    learningPath: {
      title: "Learning Path",
      subtitle: "See the sequence of milestones, habits, and resources mapped to your plan.",
    },
    dsaLearning: {
      title: "DSA Learning",
      subtitle: "Practice data structures and algorithms with a dedicated interview-focused plan.",
    },
    dailyQuestion: {
      title: "Daily Question",
      subtitle: "Practice 10 focused questions daily, personalized to your goals, roadmap, and interview needs.",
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
    setTestReveal(true);
    setTestPhase("finished");
  }, [activeNav, testIsComplete, testPhase]);
  const activeMeta = pageMeta[activeNav] || pageMeta.dashboard;
  const targetRoleChoice = TARGET_ROLES.includes(profile.targetRole) ? profile.targetRole : "Other";
  const compilerFileName = COMPILER_FILE_BY_LANGUAGE[compilerLanguage] || "main.txt";
  const videoRecommendations = useMemo(() => getVideoRecommendations(currentRoadmap, profile), [currentRoadmap, profile]);
  const activeVideoRole = (currentRoadmap?.targetRole || currentRoadmap?.profile?.targetRole || profile.targetRole || "").trim();
  const preferredJobLocation = getJobLocationLabel({ country: jobCountry, state: jobState }) || "Any location";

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
      storedResumePack,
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
        Storage.getItem(userScopedKey(STORAGE_KEYS.resumePack, userId)),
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

    if (storedResumePack) {
      const parsedResume = JSON.parse(storedResumePack);
      if (parsedResume && typeof parsedResume === "object") {
        const parsedPrefs = normalizeJobPreferences(parsedResume.jobPrefs);
        setResumeText(typeof parsedResume.text === "string" ? parsedResume.text : "");
        setResumeInsights(parsedResume.insights && typeof parsedResume.insights === "object" ? parsedResume.insights : null);
        setResumeJobs(Array.isArray(parsedResume.jobs) ? parsedResume.jobs : []);
        setResumeSource(typeof parsedResume.source === "string" ? parsedResume.source : "");
        setJobCountry(parsedPrefs.country);
        setJobState(parsedPrefs.state);
      } else {
        setResumeText("");
        setResumeInsights(null);
        setResumeJobs([]);
        setResumeSource("");
        setJobCountry(DEFAULT_JOB_PREFERENCES.country);
        setJobState(DEFAULT_JOB_PREFERENCES.state);
      }
    } else {
      setResumeText("");
      setResumeInsights(null);
      setResumeJobs([]);
      setResumeSource("");
      setJobCountry(DEFAULT_JOB_PREFERENCES.country);
      setJobState(DEFAULT_JOB_PREFERENCES.state);
    }

    const todayEntry = parsedDaily?.[getLocalDateKey()];
    setDailyAnswerDrafts(getDraftMapFromDailyEntry(todayEntry));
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
        setDailyAnswerDrafts({});
        setTestSeed(0);
        setLearningStats({ videosOpened: 0 });
        setProgressHistory({});
        setCompilerLanguage("JavaScript");
        setCompilerCode(COMPILER_TEMPLATES.JavaScript);
        setResumeText("");
        setResumeInsights(null);
        setResumeJobs([]);
        setResumeSource("");
        setJobCountry(DEFAULT_JOB_PREFERENCES.country);
        setJobState(DEFAULT_JOB_PREFERENCES.state);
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

  async function setDsaAsPrimaryTrack() {
    const nextProfile = { ...profile, focusArea: "DSA & Interview Prep" };
    setProfile(nextProfile);
    await persistProfile(nextProfile);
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

  async function persistResumePack(nextPack) {
    const userId = authUser?.id;
    if (!userId) return;
    await Storage.setItem(userScopedKey(STORAGE_KEYS.resumePack, userId), JSON.stringify(nextPack));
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

  function finishTestAttempt() {
    if (testPhase !== "in_progress") return;
    finalizeTestTimer();
    setTestReveal(true);
    setTestPhase("finished");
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
    setDailyAnswerDrafts({});
  }

  async function saveDailyAnswer(question) {
    const questionId = String(question?.id || "").trim();
    if (!questionId) return;

    const dateKey = getLocalDateKey();
    const draft = String(dailyAnswerDrafts?.[questionId] || "");
    const trimmed = draft.trim();
    if (!trimmed) {
      setError("Write an answer first.");
      return;
    }

    const evaluation = evaluateDailyAnswer(questionId, trimmed);
    const existing = normalizeDailyEntry(dailyAnswers?.[dateKey]);
    const todayQuestionIds = dailyQuestions.map((item) => item.id).filter(Boolean);
    const nextDaily = {
      ...dailyAnswers,
      [dateKey]: {
        questionIds: Array.from(new Set([...(existing.questionIds || []), ...todayQuestionIds])),
        items: {
          ...(existing.items || {}),
          [questionId]: {
            answer: trimmed,
            isCorrect: evaluation.isCorrect,
            score: evaluation.score,
            total: evaluation.total,
            missingLabels: evaluation.missingLabels,
            savedAt: new Date().toISOString(),
          },
        },
        updatedAt: new Date().toISOString(),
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

  async function openExternalLink(url) {
    if (!url) return;
    try {
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        setError("Could not open that contact link on this device.");
        return;
      }
      await Linking.openURL(url);
    } catch {
      setError("Could not open that contact link.");
    }
  }

  async function exportLearningNotesPdf() {
    if (!profile?.targetRole?.trim()) {
      setError("Select your target role first (Dashboard). Then export your notes.");
      return;
    }
    if (!currentRoadmap?.milestones?.length) {
      setError("Generate a roadmap first, then export notes.");
      return;
    }

    try {
      const html = buildLearningNotesHtml(currentRoadmap, currentRoadmap.profile || profile, videoRecommendations);
      if (Platform.OS === "web" && typeof window !== "undefined") {
        const w = window.open("", "_blank", "noopener,noreferrer");
        if (!w) {
          setError("Popup blocked. Allow popups to export your PDF.");
          return;
        }
        w.document.open();
        w.document.write(html);
        w.document.close();
        setTimeout(() => {
          try {
            w.focus();
            w.print();
          } catch {
            // no-op
          }
        }, 400);
        return;
      }

      setError("PDF export is available on web for now. Open the app in a browser and use Export Notes PDF.");
    } catch {
      setError("Could not export notes. Try again.");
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

  async function persistResumeSnapshot(snapshot) {
    await persistResumePack({
      text: snapshot?.text ?? resumeText,
      insights: snapshot?.insights ?? resumeInsights,
      jobs: snapshot?.jobs ?? resumeJobs,
      source: snapshot?.source ?? resumeSource,
      jobPrefs: normalizeJobPreferences(snapshot?.jobPrefs ?? { country: jobCountry, state: jobState }),
      updatedAt: new Date().toISOString(),
    });
  }

  async function refreshResumeJobsByLocation(preferences = {}) {
    const normalizedPrefs = normalizeJobPreferences({
      country: preferences.country ?? jobCountry,
      state: preferences.state ?? jobState,
    });
    setJobCountry(normalizedPrefs.country);
    setJobState(normalizedPrefs.state);

    if (!resumeInsights) {
      await persistResumeSnapshot({ jobPrefs: normalizedPrefs });
      return;
    }

    const jobs = getResumeJobSuggestions(resumeInsights, profile, normalizedPrefs);
    smoothLayout();
    setResumeJobs(jobs);
    await persistResumeSnapshot({ jobs, jobPrefs: normalizedPrefs });
  }

  async function applyResumeAnalysisResult(normalizedText, sourceLabel = "Manual paste") {
    const jobPrefs = normalizeJobPreferences({ country: jobCountry, state: jobState });
    const insights = buildResumeInsights(normalizedText, profile);
    const jobs = getResumeJobSuggestions(insights, profile, jobPrefs);
    const nextProfile = applyResumeInsightsToProfile(profile, insights);

    smoothLayout();
    setResumeText(normalizedText);
    setResumeInsights(insights);
    setResumeJobs(jobs);
    setResumeSource(sourceLabel);
    setProfile(nextProfile);

    await persistProfile(nextProfile);
    await persistResumeSnapshot({
      text: normalizedText,
      insights,
      jobs,
      source: sourceLabel,
      jobPrefs,
    });

    return { insights, jobs, nextProfile };
  }

  async function analyzeResume() {
    const normalized = normalizeResumeText(resumeText);
    if (normalized.length < MIN_RESUME_TEXT_LENGTH) {
      setError("Add more resume text before analysis (at least a few lines with skills and experience).");
      return null;
    }

    setResumeBusy(true);
    setResumeBusyAction("analyze");
    setError("");
    try {
      return await applyResumeAnalysisResult(normalized, resumeSource || "Manual paste");
    } catch (analysisError) {
      const message = analysisError?.message ? String(analysisError.message) : "Could not analyze resume.";
      setError(message);
      return null;
    } finally {
      setResumeBusyAction("");
      setResumeBusy(false);
    }
  }

  async function importResumeFromFile() {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      setError("Resume image import is available in web mode. In Expo Go mobile, paste resume text for now.");
      return;
    }

    setResumeBusy(true);
    setResumeBusyAction("import");
    setError("");
    try {
      const file = await pickResumeFileFromWeb();
      if (!file) return;

      const extracted = normalizeResumeText(await extractResumeTextFromFileOnWeb(file));
      if (!extracted.length) {
        setError(
          `Could not extract enough text from "${file.name}". Use a clearer resume image with readable text.`
        );
        return;
      }

      const sourceLabel = file.name || "Imported file";
      smoothLayout();
      setResumeText(extracted);
      setResumeSource(sourceLabel);
      setResumeInsights(null);
      setResumeJobs([]);
      await persistResumeSnapshot({
        text: extracted,
        source: sourceLabel,
        insights: null,
        jobs: [],
      });
    } catch (importError) {
      const message =
        importError?.message ? String(importError.message) : "Could not import resume file. Try another file.";
      setError(message);
    } finally {
      setResumeBusyAction("");
      setResumeBusy(false);
    }
  }

  async function clearResumeData() {
    smoothLayout();
    setResumeText("");
    setResumeInsights(null);
    setResumeJobs([]);
    setResumeSource("");
    await persistResumeSnapshot({
      text: "",
      insights: null,
      jobs: [],
      source: "",
      jobPrefs: { country: jobCountry, state: jobState },
    });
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
    setDailyAnswerDrafts({});
    setTestSeed(0);
    setLearningStats({ videosOpened: 0 });
    setCoachMessages([]);
    setCoachDraft("");
    setResumeText("");
    setResumeInsights(null);
    setResumeJobs([]);
    setResumeSource("");
    setJobCountry(DEFAULT_JOB_PREFERENCES.country);
    setJobState(DEFAULT_JOB_PREFERENCES.state);
  }

  async function generateRoadmap() {
    if (!profile.name.trim() || !profile.targetRole.trim()) {
      setError("Please enter your name and target role.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const jobPrefs = normalizeJobPreferences({ country: jobCountry, state: jobState });
      let effectiveProfile = profile;
      let effectiveInsights = resumeInsights;
      let effectiveJobs = resumeJobs;

      const normalizedResume = normalizeResumeText(resumeText);
      if (normalizedResume.length >= MIN_RESUME_TEXT_LENGTH) {
        const signature = hashString(normalizedResume);
        const needsFreshAnalysis = !effectiveInsights || Number(effectiveInsights.sourceSignature) !== signature;
        if (needsFreshAnalysis) {
          effectiveInsights = buildResumeInsights(normalizedResume, profile);
          smoothLayout();
          setResumeInsights(effectiveInsights);
          if (!resumeSource) setResumeSource("Manual paste");
        }

        effectiveProfile = applyResumeInsightsToProfile(profile, effectiveInsights);
        setProfile(effectiveProfile);
        effectiveJobs = getResumeJobSuggestions(effectiveInsights, effectiveProfile, jobPrefs);
        setResumeJobs(effectiveJobs);
        await persistResumeSnapshot({
          text: normalizedResume,
          insights: effectiveInsights,
          jobs: effectiveJobs,
          source: resumeSource || "Manual paste",
          jobPrefs,
        });
      }

      await persistProfile(effectiveProfile);
      const roadmap = enhanceRoadmapWithResume(
        generateDemoRoadmap(effectiveProfile),
        effectiveInsights,
        effectiveJobs
      );
      const prepared = prepareRoadmap(roadmap, effectiveProfile);
      smoothLayout();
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
    smoothLayout();
    await persistCurrent(found);
    await persistActiveNav("roadmap");
  }

  async function selectRoadmapForVideoResources(id) {
    const found = savedRoadmaps.find((item) => item.id === id);
    if (!found) return;
    smoothLayout();
    await persistCurrent(found);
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
        resume: {
          text: resumeText,
          insights: resumeInsights,
          jobs: resumeJobs,
          source: resumeSource,
          jobPrefs: normalizeJobPreferences({ country: jobCountry, state: jobState }),
        },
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
    smoothLayout();
    setMobileMenuOpen(false);
    if (nextNav !== "codeCompiler") setCompilerMaximized(false);
    await persistActiveNav(nextNav);
  }

  function clearCompilerInputAndOutput() {
    setCompilerCode("");
    setCompilerStdin("");
    setCompilerOutput("");
  }

  function loadCompilerTemplate(language) {
    setCompilerLanguage(language);
    setCompilerCode(COMPILER_TEMPLATES[language]);
    clearCompilerInputAndOutput();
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
          filename: compilerFileName,
          version: "*",
          code: compilerCode,
          stdin: compilerStdin,
        };

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 300000);
        let response;
        let endpointUsed = COMPILER_PROXY_CANDIDATES[0] || COMPILER_PROXY_URL;
        let lastFetchError = null;
        try {
          for (const candidate of COMPILER_PROXY_CANDIDATES) {
            endpointUsed = candidate;
            try {
              response = await fetch(candidate, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
                signal: controller.signal,
              });
              break;
            } catch (fetchError) {
              lastFetchError = fetchError;
            }
          }
        } finally {
          clearTimeout(timeout);
        }
        if (!response) {
          const error = lastFetchError || new Error("Failed to reach compiler proxy.");
          error.compilerEndpointsTried = COMPILER_PROXY_CANDIDATES;
          throw error;
        }

        const text = await response.text();
        if (!response.ok) {
          let parsedError = null;
          try {
            parsedError = JSON.parse(text);
          } catch {
            parsedError = null;
          }
          const responseMessage =
            (parsedError && typeof parsedError.message === "string" && parsedError.message) ||
            (parsedError && typeof parsedError.error === "string" && parsedError.error) ||
            text.slice(0, 2500);
          const responseDetails =
            parsedError && typeof parsedError.details === "string" ? `Details: ${parsedError.details}` : "";
          const responseHint =
            parsedError && typeof parsedError.hint === "string" ? `Hint: ${parsedError.hint}` : "";
          const authHint =
            response.status === 401 || response.status === 403
              ? "\n\nTip: check your backend proxy / Piston config."
              : "";
          const runtimeHint =
            text.toLowerCase().includes("runtime is unknown")
              ? "\n\nTip: the selected language runtime is not installed in Piston yet."
              : "";
          setCompilerOutput(
            [
              `Remote compiler error (${response.status}).`,
              "",
              `Endpoint: ${endpointUsed}`,
              "",
              "Response:",
              responseMessage + authHint + runtimeHint,
              responseDetails,
              responseHint,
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
      const lower = message.toLowerCase();
      const triedEndpoints = Array.isArray(runError?.compilerEndpointsTried)
        ? runError.compilerEndpointsTried
        : COMPILER_PROXY_CANDIDATES;
      if (lower.includes("failed to fetch") || lower.includes("network request failed")) {
        setCompilerOutput(
          [
            "Cannot reach compiler proxy.",
            "",
            "Start one of these:",
            "1) npm run backend",
            "2) npm run docker:compiler:up",
            "",
            "Then verify:",
            COMPILER_PROXY_HEALTH_URL,
            "",
            "Tried endpoints:",
            ...triedEndpoints,
          ].join("\n")
        );
        return;
      }
      const extra =
        lower.includes("abort") || lower.includes("aborted")
          ? "\n\nTip: First run can take longer while runtimes install. Retry once, or check backend logs."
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
        <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
          <View style={styles.backgroundOverlay} />
          <View style={styles.backgroundContent}>
            <View style={[styles.screen, { justifyContent: "center", alignItems: "center" }]}>
              <ActivityIndicator color="#63d2ff" />
              <Text style={[styles.muted, { marginTop: 12 }]}>Loading...</Text>
            </View>
          </View>
        </ImageBackground>
      </SafeAreaView>
    );
  }

  if (!authUser) {
    return <AuthScreen onLogin={login} onSignup={signup} error={authError} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
        <View style={styles.backgroundOverlay} />
        <View style={styles.backgroundContent}>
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

              <ScrollView
                style={styles.sidebarSections}
                contentContainerStyle={styles.sidebarSectionsContent}
                showsVerticalScrollIndicator={false}
              >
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
              </ScrollView>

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

                <ScrollView
                  style={styles.sidebarSections}
                  contentContainerStyle={styles.sidebarSectionsContent}
                  showsVerticalScrollIndicator={false}
                >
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
                </ScrollView>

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
            <View style={[styles.lowerGrid, styles.roadmapLowerGrid]}>
              {!currentRoadmap ? (
                <View style={[styles.panelCard, styles.panelCardStack]}>
                  <Text style={styles.panelTitle}>Roadmap Preview</Text>
                  <View style={[styles.emptyState, { marginTop: 12 }]}>
                    <Text style={styles.emptyTitle}>Your roadmap will appear here.</Text>
                    <Text style={styles.muted}>
                      Generate a plan to see milestones, projects, resources, progress tracking, and exports.
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={[styles.panelCard, styles.panelCardStack]}>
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

                  <View style={styles.visualRoadmapCard}>
                    <View style={styles.sectionRow}>
                      <Text style={styles.deliverableLabel}>Visual Roadmap</Text>
                      <Text style={styles.percentText}>Start to Finish</Text>
                    </View>
                    <Text style={styles.muted}>
                      Follow this flow in order. Left side tells what to do, right side tells what proves the milestone is complete.
                    </Text>

                    <View style={styles.visualRoadmapFlow}>
                      <View style={styles.visualEndpoint}>
                        <Text style={styles.visualEndpointText}>START</Text>
                      </View>

                      {currentRoadmap.milestones.map((milestone, milestoneIndex) => {
                        const done = (currentRoadmap.progress[milestone.id] || []).filter(Boolean).length;
                        const total = milestone.tasks.length;
                        const keyTasks = (milestone.tasks || []).slice(0, 3);
                        const evidence = [milestone.objective, milestone.deliverable].filter(Boolean);

                        return (
                          <View key={`visual-${milestone.id}`} style={styles.visualStep}>
                            <View style={styles.visualConnector} />
                            <View style={styles.visualStageCard}>
                              <Text style={styles.visualStageMeta}>
                                Stage {milestoneIndex + 1} | {milestone.phase} | {milestone.duration}
                              </Text>
                              <Text style={styles.visualStageTitle}>{milestone.title}</Text>
                              <Text style={styles.visualStageProgress}>{done}/{total} tasks done</Text>
                            </View>

                            <View style={[styles.visualBranchGrid, !isTablet && styles.visualBranchGridMobile]}>
                              <View style={styles.visualBranchColumn}>
                                <Text style={styles.visualBranchLabel}>What To Do</Text>
                                {keyTasks.length ? (
                                  keyTasks.map((task, idx) => (
                                    <View key={`${milestone.id}-visual-task-${idx}`} style={styles.visualItemCard}>
                                      <Text style={styles.visualItemIndex}>{idx + 1}</Text>
                                      <Text style={styles.visualItemText}>{task}</Text>
                                    </View>
                                  ))
                                ) : (
                                  <View style={styles.visualItemCard}>
                                    <Text style={styles.visualItemText}>Add tasks to make this stage actionable.</Text>
                                  </View>
                                )}
                              </View>

                              <View style={styles.visualBranchColumn}>
                                <Text style={styles.visualBranchLabel}>Proof You Finished</Text>
                                {(evidence.length ? evidence : ["Define a measurable output for this stage."]).map((item, idx) => (
                                  <View key={`${milestone.id}-visual-proof-${idx}`} style={styles.visualItemCard}>
                                    <Text style={styles.visualProofTag}>{idx === 0 ? "Goal" : "Deliverable"}</Text>
                                    <Text style={styles.visualItemText}>{String(item)}</Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          </View>
                        );
                      })}

                      <View style={styles.visualConnector} />
                      <View style={[styles.visualEndpoint, styles.visualEndpointFinish]}>
                        <Text style={styles.visualEndpointText}>FINISH</Text>
                      </View>
                    </View>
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

              <View style={[styles.panelCard, styles.panelCardStack, styles.roadmapStackSpacing]}>
                <Text style={styles.panelTitle}>Saved Roadmaps</Text>
                <View style={styles.buttonRow}>
                  <ActionButton
                    title={Platform.OS === "web" ? "Download Backup" : "Share Backup"}
                    onPress={exportBackup}
                    primary
                  />
                </View>

                <View style={styles.savedRoadmapsBox}>
                  {!savedRoadmaps.length ? (
                    <Text style={styles.muted}>No saved roadmap yet. Generate one to keep it here.</Text>
                  ) : (
                    <ScrollView
                      style={styles.savedRoadmapsScroll}
                      contentContainerStyle={styles.savedRoadmapsScrollContent}
                      showsVerticalScrollIndicator
                      nestedScrollEnabled
                    >
                      {savedRoadmaps.map((item) => {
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
                              <MiniButton
                                title={currentRoadmap?.id === item.id ? "Active" : "Open"}
                                onPress={() => openSavedRoadmap(item.id)}
                              />
                              <MiniButton title="Delete" onPress={() => deleteSavedRoadmap(item.id)} danger />
                            </View>
                          </View>
                        );
                      })}
                    </ScrollView>
                  )}
                </View>
              </View>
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
            {isJobsNav && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <View style={styles.sectionRow}>
                    <Text style={styles.panelTitle}>Resume + Job Workspace</Text>
                    <ActionButton title="Go to Roadmap" onPress={() => handleNavPress("roadmap")} />
                  </View>
                  <Text style={styles.muted}>
                    This section is separate for jobs only. Add resume details, pick location, and manage company contact routes.
                  </Text>

                  <Field label="Resume Intelligence (paste resume text)">
                    <TextInput
                      value={resumeText}
                      onChangeText={setResumeText}
                      placeholder="Paste your resume summary, skills, experience, and project bullets..."
                      placeholderTextColor="#53698d"
                      style={[styles.input, styles.textarea, styles.resumeTextarea]}
                      multiline
                    />
                    <View style={styles.resumeMetaRow}>
                      <Text style={styles.muted}>
                        {resumeText.trim()
                          ? `${resumeText.trim().split(/\s+/).filter(Boolean).length} words ready for analysis.`
                          : "Add enough details (skills + experience + projects) for better recommendations."}
                      </Text>
                      {!!resumeInsights && <Text style={styles.resumeConfidence}>{resumeInsights.confidence}% fit</Text>}
                    </View>
                    {!!resumeSource && <Text style={styles.resumeSourceText}>Source: {resumeSource}</Text>}
                  </Field>

                  <Field label="Preferred Job Location">
                    <Text style={styles.muted}>
                      Choose country and optional state so job suggestions match where you want to work.
                    </Text>
                    <View style={styles.locationChipWrap}>
                      {JOB_COUNTRY_OPTIONS.map((countryOption) => {
                        const selected = jobCountry === countryOption;
                        return (
                          <Pressable
                            key={`job-country-${countryOption}`}
                            onPress={() => refreshResumeJobsByLocation({ country: countryOption })}
                            style={[styles.locationChip, selected && styles.locationChipActive]}
                          >
                            <Text style={[styles.locationChipText, selected && styles.locationChipTextActive]}>
                              {countryOption}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    <TextInput
                      value={jobState}
                      onChangeText={setJobState}
                      onEndEditing={() => refreshResumeJobsByLocation({ state: jobState })}
                      placeholder="Preferred state/city (optional), e.g. Gujarat or California"
                      placeholderTextColor="#53698d"
                      style={[styles.input, styles.locationStateInput]}
                    />
                    {!!JOB_STATE_SUGGESTIONS[jobCountry]?.length && (
                      <>
                        <Text style={styles.locationQuickLabel}>Quick state options</Text>
                        <View style={styles.locationChipWrap}>
                          {JOB_STATE_SUGGESTIONS[jobCountry].map((stateOption) => {
                            const selected = String(jobState || "").toLowerCase() === stateOption.toLowerCase();
                            return (
                              <Pressable
                                key={`job-state-${jobCountry}-${stateOption}`}
                                onPress={() => refreshResumeJobsByLocation({ state: stateOption })}
                                style={[styles.locationChipSmall, selected && styles.locationChipSmallActive]}
                              >
                                <Text style={[styles.locationChipSmallText, selected && styles.locationChipTextActive]}>
                                  {stateOption}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </>
                    )}
                    <Pressable
                      onPress={() => refreshResumeJobsByLocation({ state: jobState })}
                      disabled={resumeBusy}
                      style={[styles.locationApplyButton, resumeBusy && styles.locationApplyButtonDisabled]}
                    >
                      <Text style={styles.locationApplyButtonText}>
                        {resumeInsights ? "Update job suggestions with this location" : "Save location preference"}
                      </Text>
                    </Pressable>
                  </Field>

                  <View style={styles.buttonRow}>
                    <ActionButton
                      title={loading || resumeBusy ? "Please wait..." : "One Click: Resume -> Roadmap"}
                      onPress={generateRoadmap}
                      primary
                      disabled={loading || resumeBusy || normalizeResumeText(resumeText).length < MIN_RESUME_TEXT_LENGTH}
                    />
                    <ActionButton
                      title={resumeBusyAction === "analyze" ? "Analyzing Resume..." : "Analyze Resume"}
                      onPress={analyzeResume}
                      disabled={resumeBusy}
                    />
                    <ActionButton
                      title={resumeBusyAction === "import" ? "Importing..." : "Import Resume Image"}
                      onPress={importResumeFromFile}
                      disabled={resumeBusy}
                    />
                    <ActionButton
                      title="Clear Resume"
                      onPress={clearResumeData}
                      disabled={resumeBusy || (!resumeText.trim() && !resumeInsights && !resumeJobs.length)}
                    />
                  </View>
                  <Text style={styles.resumeImportHint}>
                    Supports resume image OCR (PNG/JPG/WebP) in web mode. After upload, review/edit text, then click Analyze Resume.
                    On Expo Go mobile, paste text directly.
                  </Text>

                  {resumeBusy && (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color="#63d2ff" />
                      <Text style={styles.loadingText}>
                        {resumeBusyAction === "import"
                          ? "Importing resume image and preparing text..."
                          : "Analyzing resume and ranking matching jobs..."}
                      </Text>
                    </View>
                  )}

                  {!!resumeInsights && (
                    <View style={styles.resumeInsightsCard}>
                      <View style={styles.sectionRow}>
                        <Text style={styles.panelTitle}>Resume Analysis</Text>
                        <Text style={styles.percentText}>{resumeInsights.words} words</Text>
                      </View>
                      <Text style={styles.muted}>{resumeInsights.summary}</Text>

                      <View style={styles.chipWrap}>
                        <InfoChip label={`Role: ${resumeInsights.inferredRole}`} />
                        <InfoChip label={`Focus: ${resumeInsights.inferredFocusArea}`} />
                        <InfoChip label={`Lang: ${resumeInsights.inferredLanguage}`} />
                        <InfoChip label={`Level: ${resumeInsights.inferredExperienceLevel}`} />
                        <InfoChip label={`Exp: ${resumeInsights.yearsExperience || 0} years`} />
                      </View>

                      {(resumeInsights.email || resumeInsights.phone) && (
                        <>
                          <Text style={styles.resumeSectionTitle}>Contact Found</Text>
                          <View style={styles.resumeList}>
                            {!!resumeInsights.email && (
                              <View style={styles.resumeListRow}>
                                <Text style={styles.resumeListIndex}>@</Text>
                                <Text style={styles.listText}>{resumeInsights.email}</Text>
                              </View>
                            )}
                            {!!resumeInsights.phone && (
                              <View style={styles.resumeListRow}>
                                <Text style={styles.resumeListIndex}>#</Text>
                                <Text style={styles.listText}>{resumeInsights.phone}</Text>
                              </View>
                            )}
                          </View>
                        </>
                      )}

                      <Text style={styles.resumeSectionTitle}>Strengths detected</Text>
                      <View style={styles.resumeList}>
                        {(resumeInsights.strengths || []).slice(0, 6).map((item, index) => (
                          <View key={`resume-strength-${index}`} style={styles.resumeListRow}>
                            <Text style={styles.resumeListIndex}>{index + 1}</Text>
                            <Text style={styles.listText}>{item}</Text>
                          </View>
                        ))}
                      </View>

                      {!!resumeInsights.gaps?.length && (
                        <>
                          <Text style={styles.resumeSectionTitle}>Top gaps to close</Text>
                          <View style={styles.resumeList}>
                            {resumeInsights.gaps.slice(0, 4).map((item, index) => (
                              <View key={`resume-gap-${index}`} style={styles.resumeListRow}>
                                <Text style={styles.resumeListIndex}>{index + 1}</Text>
                                <Text style={styles.listText}>{item}</Text>
                              </View>
                            ))}
                          </View>
                        </>
                      )}
                    </View>
                  )}

                  {!!resumeJobs.length && (
                    <View style={styles.resumeJobsWrap}>
                      <Text style={styles.panelTitle}>Suggested Jobs</Text>
                      <Text style={styles.muted}>
                        Ranked by resume signals + roadmap target. Location filter: {preferredJobLocation}.
                      </Text>
                      <Text style={styles.resumeContactNote}>
                        Contact details are organized as application routes. Always verify email/phone from official company pages.
                      </Text>
                      <View style={styles.resumeJobsGrid}>
                        {resumeJobs.map((job) => (
                          <View key={job.id} style={styles.resumeJobCard}>
                            <View style={styles.sectionRow}>
                              <Text style={styles.resumeJobTitle}>{job.title}</Text>
                              <Text style={styles.resumeJobMatch}>{job.match}% match</Text>
                            </View>
                            <Text style={styles.resumeJobLocation}>Location: {job.location || preferredJobLocation}</Text>
                            <Text style={styles.muted}>{job.why}</Text>
                            <Text style={styles.resumeGapText}>{job.gap}</Text>

                            <View style={styles.resumeJobLinksRow}>
                              <Pressable onPress={() => openExternalLink(job.searchUrl)} style={styles.contactPill}>
                                <Text style={styles.contactPillText}>LinkedIn Search</Text>
                              </Pressable>
                              <Pressable onPress={() => openExternalLink(job.indeedUrl)} style={styles.contactPill}>
                                <Text style={styles.contactPillText}>Indeed Search</Text>
                              </Pressable>
                            </View>

                            {!!job.contactPlan?.length && (
                              <View style={styles.resumeJobSection}>
                                <Text style={styles.resumeJobSectionTitle}>Organized Contact Plan</Text>
                                <View style={styles.resumeContactPlanList}>
                                  {job.contactPlan.slice(0, 3).map((step, stepIndex) => (
                                    <Text key={`${job.id}-plan-${stepIndex}`} style={styles.resumeContactPlanText}>
                                      {stepIndex + 1}. {step}
                                    </Text>
                                  ))}
                                </View>
                              </View>
                            )}

                            {!!job.companies?.length && (
                              <View style={styles.resumeJobSection}>
                                <Text style={styles.resumeJobSectionTitle}>Target Companies & Contact Routes</Text>
                                <View style={styles.resumeCompanyList}>
                                  {job.companies.map((company, companyIndex) => (
                                    <View key={`${job.id}-company-${company.name}-${companyIndex}`} style={styles.resumeCompanyCard}>
                                      <Text style={styles.resumeCompanyName}>{company.name}</Text>
                                      <Text style={styles.resumeCompanyMeta}>Email route: {company.emailRoute}</Text>
                                      <Text style={styles.resumeCompanyMeta}>Phone route: {company.phoneRoute}</Text>
                                      <View style={styles.resumeCompanyLinksRow}>
                                        <Pressable
                                          onPress={() => openExternalLink(company.careersUrl)}
                                          style={styles.contactPillGhost}
                                        >
                                          <Text style={styles.contactPillGhostText}>Careers</Text>
                                        </Pressable>
                                        <Pressable
                                          onPress={() => openExternalLink(company.contactPageUrl)}
                                          style={styles.contactPillGhost}
                                        >
                                          <Text style={styles.contactPillGhostText}>Contact</Text>
                                        </Pressable>
                                        <Pressable
                                          onPress={() => openExternalLink(company.linkedinSearchUrl)}
                                          style={styles.contactPillGhost}
                                        >
                                          <Text style={styles.contactPillGhostText}>LinkedIn</Text>
                                        </Pressable>
                                      </View>
                                    </View>
                                  ))}
                                </View>
                              </View>
                            )}
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {!!error && (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  {loading && (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color="#63d2ff" />
                      <Text style={styles.loadingText}>Generating roadmap...</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
            {activeNav === "learningPath" && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <View style={styles.sectionRow}>
                    <Text style={styles.panelTitle}>Milestones</Text>
                  </View>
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
                          <Text style={styles.learnGuideTitle}>Theory Notes</Text>
                          <View style={{ marginTop: 10, gap: 8 }}>
                            {getTheoryNotesForMilestone(milestone, currentRoadmap?.profile || profile).map((note, noteIndex) => (
                              <View key={`${milestone.id}-theory-${noteIndex}`} style={styles.listCard}>
                                <Text style={styles.listIndex}>{noteIndex + 1}</Text>
                                <Text style={styles.listText}>{note}</Text>
                              </View>
                            ))}
                          </View>

                          <View style={{ marginTop: 12 }} />
                          <Text style={styles.learnGuideTitle}>Best Videos</Text>
                          {!videoRecommendations?.length ? (
                            <Text style={styles.muted}>Select a career role on the Dashboard to see recommended videos.</Text>
                          ) : (
                            (videoRecommendations || []).slice(0, 2).map((rec, recIndex) => (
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
                            ))
                          )}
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
            {isDsaLearningNav && (
              <View style={[styles.lowerGrid, isTablet && styles.lowerGridDesktop]}>
                <View style={styles.panelCard}>
                  <View style={styles.sectionRow}>
                    <Text style={styles.panelTitle}>DSA Interview Roadmap</Text>
                    <Text style={styles.percentText}>{dsaNeedsSignal ? "Goal aligned" : "Optional skill boost"}</Text>
                  </View>
                  <Text style={styles.muted}>
                    Dedicated DSA section for interview prep. This helps with coding rounds for software/developer roles.
                  </Text>
                  <View style={styles.chipWrap}>
                    <InfoChip label={dsaTrack.roleHeadline} />
                    <InfoChip label={`Role: ${profile.targetRole || "Not set"}`} />
                    <InfoChip label={`Level: ${profile.experienceLevel || "Beginner"}`} />
                    <InfoChip label={`Hours/week: ${profile.hoursPerWeek || "10"}`} />
                  </View>

                  <View style={styles.buttonRow}>
                    <ActionButton title="Set DSA as Primary Track" primary onPress={setDsaAsPrimaryTrack} />
                    <ActionButton title="Open Daily 10 Questions" onPress={() => handleNavPress("dailyQuestion")} />
                  </View>

                  <View style={styles.deliverableBox}>
                    <Text style={styles.deliverableLabel}>Pattern Ladder</Text>
                    <Text style={styles.muted}>
                      Master these in order. For each pattern: 3 easy + 2 medium + 1 timed problem.
                    </Text>
                    <View style={{ marginTop: 10, gap: 8 }}>
                      {DSA_PATTERN_LADDER.map((topic, index) => (
                        <View key={`dsa-pattern-${topic}`} style={styles.listCard}>
                          <Text style={styles.listIndex}>{index + 1}</Text>
                          <Text style={styles.listText}>{topic}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                <View style={styles.panelCard}>
                  <Text style={styles.panelTitle}>DSA Weekly System</Text>
                  <View style={{ marginTop: 10, gap: 8 }}>
                    {DSA_WEEKLY_SYSTEM.map((item, index) => (
                      <View key={`dsa-weekly-${index}`} style={styles.listCard}>
                        <Text style={styles.listIndex}>{index + 1}</Text>
                        <Text style={styles.listText}>{item}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={{ marginTop: 16 }} />
                  <Text style={styles.panelTitle}>DSA Theory Notes</Text>
                  <Text style={styles.muted}>
                    Learn these concepts first, then solve pattern-wise questions to lock in understanding.
                  </Text>
                  <View style={styles.dsaTheoryGrid}>
                    {DSA_THEORY_MODULES.map((item, index) => (
                      <View key={`dsa-theory-${index}-${item.title}`} style={styles.dsaTheoryCard}>
                        <Text style={styles.dsaTheoryTitle}>{item.title}</Text>
                        <Text style={styles.muted}>{item.concept}</Text>
                        <Text style={styles.dsaTheoryFocus}>Focus: {item.focus}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={{ marginTop: 16 }} />
                  <Text style={styles.panelTitle}>DSA Resources</Text>
                  <View style={{ marginTop: 10, gap: 10 }}>
                    {dsaVideoResources.map((resource, index) => (
                      <Pressable
                        key={`dsa-res-${index}-${resource.name}`}
                        onPress={() => resource.url && openVideoResource(resource.url)}
                        style={styles.resourceCard}
                      >
                        <Text style={styles.kicker}>{resource.type || "YouTube"}</Text>
                        <Text style={styles.resourceTitle}>{resource.name}</Text>
                        <Text style={styles.muted}>{resource.reason}</Text>
                        {!!resource.url && <Text style={styles.linkText}>{resource.url}</Text>}
                      </Pressable>
                    ))}
                  </View>

                  <View style={styles.deliverableBox}>
                    <Text style={styles.deliverableLabel}>Milestone Projects</Text>
                    <View style={{ marginTop: 8, gap: 8 }}>
                      {(dsaTrack.projects || []).map((project, index) => (
                        <View key={`dsa-proj-${index}`} style={styles.listCard}>
                          <Text style={styles.listIndex}>{index + 1}</Text>
                          <Text style={styles.listText}>{project}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.buttonRow}>
                    <ActionButton title="Open Test Series" onPress={() => handleNavPress("testSeries")} />
                    <ActionButton title="Open Compiler" primary onPress={() => handleNavPress("codeCompiler")} />
                  </View>
                </View>
              </View>
            )}

            {activeNav === "dailyQuestion" && (
              <View style={styles.panelCard}>
                <View style={styles.sectionRow}>
                  <Text style={styles.panelTitle}>Daily 10 Questions</Text>
                  <Text style={styles.percentText}>
                    {answeredTodayCount}/{dailyQuestions.length} answered
                  </Text>
                </View>
                <Text style={styles.muted}>
                  Personalized from your career goals and roadmap context.
                  {profileNeedsDsaTraining(profile) ? " DSA-focused prompts are included for interview prep." : ""}
                </Text>
                <View style={styles.buttonRow}>
                  <ActionButton title="Refresh 10 Questions" onPress={refreshDailyQuestion} />
                </View>
                {!!dailyAnswers?.[todayKey]?.updatedAt && (
                  <Text style={styles.muted}>Saved for {todayKey}</Text>
                )}
                <View style={styles.dailyQuestionList}>
                  {dailyQuestions.map((question, index) => {
                    const savedItem = todayDailyEntry.items?.[question.id];
                    const hasDraft = Object.prototype.hasOwnProperty.call(dailyAnswerDrafts || {}, question.id);
                    const draftValue = hasDraft
                      ? String(dailyAnswerDrafts?.[question.id] || "")
                      : String(savedItem?.answer || "");

                    return (
                      <View key={`${question.id}-${index}`} style={styles.dailyQuestionItem}>
                        <Text style={styles.kicker}>Question {index + 1}</Text>
                        <Text style={styles.milestoneTitle}>{question.title}</Text>
                        <View style={styles.questionCard}>
                          <Text style={styles.questionPrompt}>{question.prompt}</Text>
                        </View>
                        <Field label="Your Answer">
                          <TextInput
                            value={draftValue}
                            onChangeText={(value) =>
                              setDailyAnswerDrafts((current) => ({
                                ...(current || {}),
                                [question.id]: value,
                              }))
                            }
                            placeholder="Write your answer here..."
                            placeholderTextColor="#53698d"
                            style={[styles.input, styles.textarea, { minHeight: 100 }]}
                            multiline
                          />
                        </Field>
                        <View style={styles.buttonRow}>
                          <ActionButton title="Save Answer" primary onPress={() => saveDailyAnswer(question)} />
                        </View>
                        {typeof savedItem?.isCorrect === "boolean" && (
                          <View
                            style={[
                              styles.dailyFeedbackBox,
                              savedItem.isCorrect ? styles.dailyFeedbackBoxCorrect : styles.dailyFeedbackBoxWrong,
                            ]}
                          >
                            <Text style={styles.dailyFeedbackTitle}>
                              {savedItem.isCorrect ? "Your answer is correct." : "Your answer is wrong."}
                            </Text>
                            {!savedItem.isCorrect && Array.isArray(savedItem?.missingLabels) && (
                              <Text style={styles.muted}>{savedItem.missingLabels[0] || "Review the checklist and try again."}</Text>
                            )}
                            <Text style={styles.dailyFeedbackLabel}>What a strong answer includes</Text>
                            <Text style={styles.muted}>{question.answer}</Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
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

                    {testPhase === "finished" && (
                      <View style={styles.testTipsBox}>
                        <Text style={styles.deliverableLabel}>Tips</Text>
                        {testReview.wrong.length || testReview.missed.length ? (
                          <Text style={styles.muted}>
                            Focus on these topics next: {testReview.topics.join(", ")}. Open the explanations below, rewrite each in your own words,
                            then retake the set tomorrow.
                          </Text>
                        ) : (
                          <Text style={styles.muted}>
                            Perfect run. Increase difficulty or generate a new set and try to explain each answer out loud.
                          </Text>
                        )}
                        <Text style={styles.deliverableLabel}>How to solve</Text>
                        <Text style={styles.muted}>
                          1) Restate the question in 1 sentence.{"\n"}2) Eliminate 2 options fast.{"\n"}3) Pick the best remaining option and say why.{"\n"}4) Check the explanation and note the gap.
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
                        <View style={styles.buttonRow}>
                          <ActionButton
                            title="Finish Test"
                            primary
                            onPress={finishTestAttempt}
                            disabled={testAnsweredCount === 0}
                          />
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
              <View style={[styles.lowerGrid, styles.progressLowerGrid]}>
                <View style={[styles.panelCard, styles.panelCardStack]}>
                  <Text style={styles.panelTitle}>Overview</Text>
                  <View style={styles.statsRow}>
                    <StatCard label="Completed Tasks" value={String(completion.done)} />
                    <StatCard label="Total XP" value={String(totalXp)} />
                    <StatCard label="Level Progress" value={`${levelProgress}%`} />
                    <StatCard label="Login Days" value={String(loginMeta.total)} />
                  </View>
                </View>

                <View style={[styles.panelCard, styles.panelCardStack]}>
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

                <View style={[styles.panelCard, styles.panelCardStack]}>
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
                <View style={[styles.panelCard, styles.panelCardStack]}>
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
                <View style={[styles.panelCard, styles.panelCardStack]}>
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
                <Text style={styles.muted}>
                  {!activeVideoRole
                    ? "Select a roadmap or career role first to get the right videos."
                    : `Recommended YouTube videos for ${activeVideoRole}`}
                </Text>

                {!!savedRoadmaps.length && (
                  <View style={{ marginTop: 12, gap: 8 }}>
                    <Text style={styles.kicker}>Roadmap Selection</Text>
                    <View style={styles.roleGrid}>
                      {savedRoadmaps.map((item) => {
                        const isActiveRoadmap = currentRoadmap?.id === item.id;
                        return (
                          <Pressable
                            key={`video-roadmap-${item.id}`}
                            onPress={() => selectRoadmapForVideoResources(item.id)}
                            style={[styles.roleChip, isActiveRoadmap && styles.roleChipActive]}
                          >
                            <Text style={[styles.roleChipText, isActiveRoadmap && styles.roleChipTextActive]}>
                              {truncateText(item.title || item.targetRole || "Roadmap", 34)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    {!!currentRoadmap?.title && <Text style={styles.muted}>Showing resources for: {currentRoadmap.title}</Text>}
                  </View>
                )}

                {!activeVideoRole ? (
                  <View style={[styles.emptyState, { marginTop: 12 }]}>
                    <Text style={styles.emptyTitle}>Select a roadmap first.</Text>
                    <Text style={styles.muted}>Go to Dashboard â†’ pick your target role â†’ come back here.</Text>
                    <View style={styles.buttonRow}>
                      <ActionButton title="Go to Dashboard" primary onPress={() => handleNavPress("dashboard")} />
                    </View>
                  </View>
                ) : !videoRecommendations.length ? (
                  <View style={[styles.emptyState, { marginTop: 12 }]}>
                    <Text style={styles.emptyTitle}>No video matches yet.</Text>
                    <Text style={styles.muted}>Update your roadmap profile and regenerate to unlock precise matches.</Text>
                  </View>
                ) : (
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
                )}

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
                      <ActionButton title="Clear" onPress={clearCompilerInputAndOutput} />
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
                    Runs via proxy + Piston. Start with: npm run backend (or npm run docker:compiler:up)
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
          </View>
        </View>
      </ImageBackground>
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
      <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
        <View style={styles.backgroundOverlay} />
        <View style={styles.backgroundContent}>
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
        </View>
      </ImageBackground>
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
    background: { flex: 1 },
    backgroundOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(4,7,18,0.42)" },
    backgroundContent: { flex: 1 },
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
	  appShell: { flex: 1, flexDirection: "row", backgroundColor: "transparent" },
  sidebar: {
    width: 216,
    backgroundColor: "rgba(10,16,32,0.62)",
    borderRightWidth: 1,
    borderRightColor: "rgba(105,140,210,0.16)",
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
    backgroundColor: "rgba(11,19,35,0.65)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.14)",
  },
  navItemPressed: { opacity: 0.85 },
  navItemActive: {
    backgroundColor: "rgba(99,210,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(99,210,255,0.40)",
  },
  navIcon: { color: "#8ba0c6", width: 18, textAlign: "center", fontSize: 12 },
  navIconActive: { color: "#58a2ff" },
  navLabel: { color: "#b3c5e3", fontSize: 13, fontWeight: "700" },
  navLabelActive: { color: "#eaf7ff" },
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
    borderBottomColor: "rgba(105,140,210,0.16)",
    backgroundColor: "rgba(10,16,32,0.55)",
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  topbarTitle: { color: "#f5f8ff", fontSize: 15, fontWeight: "900", letterSpacing: -0.2 },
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
  mainContent: { padding: 24, gap: 18 },
  mainContentMaximized: { padding: 12, gap: 12 },
  pageIntro: { gap: 6 },
  heroGrid: { gap: 14 },
  heroGridDesktop: { flexDirection: "row" },
  heroMetricCard: {
    flex: 1,
    minWidth: 0,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "rgba(12,18,34,0.62)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.22)",
    gap: 6,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  heroMetricPrimary: {
    backgroundColor: "rgba(99,210,255,0.10)",
    borderColor: "rgba(99,210,255,0.35)",
    shadowColor: "#63d2ff",
    shadowOpacity: 0.18,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  heroMetricLabel: {
    color: "#a9bddf",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.6,
    fontWeight: "800",
  },
  heroMetricValue: {
    color: "#f5f8ff",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  heroMetricSub: {
    color: "#9bb0d6",
    fontSize: 12,
  },
  pageTitle: {
    color: "#f5f8ff",
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  pageSubtitle: { color: "#95a9cd", fontSize: 13, lineHeight: 21 },
  dashboardCard: {
    backgroundColor: "rgba(10,16,32,0.58)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.20)",
    padding: 18,
    gap: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.42,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  formGrid: { gap: 14 },
  formGridDesktop: { flexDirection: "row", flexWrap: "wrap" },
  gridField: { width: "100%" },
  gridFieldHalf: { width: "49%" },
  panelCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "rgba(10,16,32,0.58)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.18)",
    padding: 18,
    gap: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.40,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 9,
  },
  panelCardStack: { alignSelf: "stretch", width: "100%", flexGrow: 0, flexShrink: 0, flexBasis: "auto" },
  compilerPanelMaximized: { padding: 14, gap: 12 },
  lowerGrid: { gap: 18 },
  lowerGridDesktop: { flexDirection: "row", alignItems: "flex-start" },
  roadmapLowerGrid: { flexDirection: "column", alignItems: "stretch" },
  roadmapStackSpacing: { marginTop: 18 },
  resourcesGridDesktop: { flexDirection: "row", alignItems: "flex-start" },
  innerPanel: { gap: 12, flex: 1 },
  progressLowerGrid: { flexDirection: "column", alignItems: "stretch" },
  sidebarSectionsContent: { paddingBottom: 18 },
  focusCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "rgba(15,24,44,0.62)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.18)",
    gap: 8,
  },
  focusTitle: {
    color: "#f5f8ff",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.2,
  },
  focusBody: {
    color: "#b3c5e3",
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
    backgroundColor: "rgba(15,24,44,0.60)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.18)",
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
  sectionTitle: { color: "#f5f8ff", fontSize: 18, fontWeight: "900", letterSpacing: -0.2 },
  panelTitle: { color: "#f5f8ff", fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  sectionSubtitle: { color: "#b3c5e3", lineHeight: 21, fontSize: 13 },
  fieldBlock: { gap: 8 },
  label: { color: "#a9bddf", fontSize: 12, fontWeight: "800" },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(17,25,45,0.75)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.22)",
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
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(17,25,45,0.72)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.22)",
    shadowColor: "#000000",
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  buttonPrimary: {
    backgroundColor: "#63d2ff",
    borderColor: "rgba(99,210,255,0.85)",
    shadowColor: "#63d2ff",
    shadowOpacity: 0.30,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  buttonDanger: {
    backgroundColor: "rgba(255,139,139,0.12)",
    borderColor: "#633042",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#f5f8ff", fontWeight: "800" },
  buttonTextPrimary: { color: "#06101c", fontWeight: "900" },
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
  savedRoadmapsBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#18294d",
  },
  savedRoadmapsScroll: { maxHeight: 260 },
  savedRoadmapsScrollContent: { gap: 12 },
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
  testTipsBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,186,90,0.06)",
    borderWidth: 1,
    borderColor: "#3a2a13",
    gap: 8,
  },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendDotLogin: { backgroundColor: "#63d2ff" },
  legendDotAnswer: { backgroundColor: "#ffba5a" },
  legendText: { color: "#6f86ae", fontSize: 11, fontWeight: "700" },
  dsaTheoryGrid: { gap: 10, marginTop: 10 },
  dsaTheoryCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#0c1424",
    borderWidth: 1,
    borderColor: "#1a2d57",
    gap: 6,
  },
  dsaTheoryTitle: { color: "#eef4ff", fontSize: 13, fontWeight: "800" },
  dsaTheoryFocus: { color: "#9fc2f0", fontSize: 11, lineHeight: 16, fontWeight: "700" },
  dailyQuestionList: { gap: 12, marginTop: 6 },
  dailyQuestionItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2d57",
    gap: 10,
  },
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
  visualRoadmapCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(9,16,31,0.72)",
    borderWidth: 1,
    borderColor: "rgba(105,140,210,0.22)",
    gap: 10,
  },
  visualRoadmapFlow: { gap: 12 },
  visualEndpoint: {
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#142a4c",
    borderWidth: 1,
    borderColor: "#3569b6",
  },
  visualEndpointFinish: {
    backgroundColor: "#113226",
    borderColor: "#2e9d71",
  },
  visualEndpointText: {
    color: "#edf4ff",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  visualStep: { gap: 10 },
  visualConnector: {
    alignSelf: "center",
    width: 2,
    height: 18,
    borderRadius: 999,
    backgroundColor: "#2a4f93",
  },
  visualStageCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(21,44,84,0.55)",
    borderWidth: 1,
    borderColor: "#2a5cab",
    gap: 5,
  },
  visualStageMeta: {
    color: "#9fc4ff",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    fontWeight: "800",
  },
  visualStageTitle: { color: "#eef4ff", fontSize: 16, fontWeight: "800" },
  visualStageProgress: { color: "#8db1e4", fontSize: 12, fontWeight: "700" },
  visualBranchGrid: { flexDirection: "row", gap: 10 },
  visualBranchGridMobile: { flexDirection: "column" },
  visualBranchColumn: { flex: 1, gap: 8 },
  visualBranchLabel: {
    color: "#bcd7f7",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  visualItemCard: {
    flexDirection: "row",
    gap: 9,
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  visualItemIndex: {
    width: 20,
    textAlign: "center",
    color: "#63d2ff",
    fontWeight: "900",
    marginTop: 1,
  },
  visualItemText: {
    flex: 1,
    color: "#dbe8fb",
    lineHeight: 19,
    fontSize: 12,
    fontWeight: "600",
  },
  visualProofTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(99,210,255,0.12)",
    borderWidth: 1,
    borderColor: "#2b6bb3",
    color: "#8fd0ff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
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
  dailyFeedbackBox: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  dailyFeedbackBoxCorrect: { backgroundColor: "#0d2316", borderColor: "#1d6c3a" },
  dailyFeedbackBoxWrong: { backgroundColor: "#271214", borderColor: "#7a2c3a" },
  dailyFeedbackTitle: { color: "#edf4ff", fontWeight: "900" },
  dailyFeedbackLabel: { color: "#bcd7f7", fontWeight: "800", marginTop: 6 },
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
  resumeTextarea: { minHeight: 170 },
  resumeMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  resumeSourceText: { color: "#7a92bd", fontSize: 11, fontWeight: "700", marginTop: 6 },
  resumeImportHint: { color: "#6d82a6", fontSize: 11, lineHeight: 16, marginTop: -2 },
  locationChipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  locationChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  locationChipActive: {
    backgroundColor: "#15305d",
    borderColor: "#4f8de8",
  },
  locationChipText: { color: "#bcd7f7", fontSize: 11, fontWeight: "800" },
  locationChipTextActive: { color: "#eef6ff" },
  locationStateInput: { marginTop: 10 },
  locationQuickLabel: {
    color: "#7a92bd",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 8,
  },
  locationChipSmall: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#091224",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  locationChipSmallActive: {
    backgroundColor: "#1a355f",
    borderColor: "#63a0ff",
  },
  locationChipSmallText: { color: "#9fc2f0", fontSize: 10, fontWeight: "800" },
  locationApplyButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#15305d",
    borderWidth: 1,
    borderColor: "#4a86df",
  },
  locationApplyButtonDisabled: {
    opacity: 0.6,
  },
  locationApplyButtonText: {
    color: "#e9f3ff",
    fontSize: 11,
    fontWeight: "800",
  },
  resumeConfidence: {
    color: "#63d2ff",
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(99,210,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(99,210,255,0.35)",
  },
  resumeInsightsCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(10,20,40,0.62)",
    borderWidth: 1,
    borderColor: "rgba(99,210,255,0.25)",
    gap: 12,
  },
  resumeSectionTitle: {
    color: "#dbe8fb",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.9,
  },
  resumeList: { gap: 8 },
  resumeListRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2d57",
  },
  resumeListIndex: {
    width: 18,
    color: "#63d2ff",
    textAlign: "center",
    fontWeight: "900",
  },
  resumeJobsWrap: { gap: 10 },
  resumeContactNote: { color: "#6d82a6", fontSize: 10, lineHeight: 15 },
  resumeJobsGrid: { gap: 10 },
  resumeJobCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#11192d",
    borderWidth: 1,
    borderColor: "#1a2d57",
    gap: 8,
  },
  resumeJobTitle: { color: "#edf4ff", fontSize: 14, fontWeight: "800", flex: 1, paddingRight: 10 },
  resumeJobMatch: {
    color: "#83bbff",
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#13274a",
    borderWidth: 1,
    borderColor: "#2d5ea8",
  },
  resumeJobLocation: { color: "#9dc5ff", fontSize: 11, fontWeight: "700" },
  resumeJobLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  contactPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#15305d",
    borderWidth: 1,
    borderColor: "#4a86df",
  },
  contactPillText: {
    color: "#e9f3ff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  resumeJobSection: {
    marginTop: 4,
    gap: 8,
  },
  resumeJobSectionTitle: {
    color: "#bcd7f7",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  resumeContactPlanList: { gap: 4 },
  resumeContactPlanText: { color: "#dbe8fb", fontSize: 11, lineHeight: 17 },
  resumeCompanyList: { gap: 8 },
  resumeCompanyCard: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#0b1323",
    borderWidth: 1,
    borderColor: "#1a2d57",
    gap: 5,
  },
  resumeCompanyName: { color: "#eef4ff", fontSize: 12, fontWeight: "800" },
  resumeCompanyMeta: { color: "#9fc2f0", fontSize: 10, lineHeight: 15 },
  resumeCompanyLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  contactPillGhost: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#2d5ea8",
    backgroundColor: "#10203d",
  },
  contactPillGhostText: {
    color: "#9dc5ff",
    fontSize: 10,
    fontWeight: "800",
  },
  resumeGapText: { color: "#ffc58a", fontSize: 12, lineHeight: 18 },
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
