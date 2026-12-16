export const seedQuestions = [
  // =========================================================================
  // TECHNICAL — Core Languages, Frontend, Backend, Databases, System Design & DSA
  // =========================================================================
  {
    id: "tech-java-01",
    role: "Software Engineer",
    topic: "Java",
    subtopic: "Collections",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Explain the difference between ArrayList and LinkedList and when you would choose one over the other in production.",
    expectedConcepts: [
      "Contiguous dynamic array vs doubly linked list",
      "O(1) random access vs O(n) traversal",
      "CPU cache locality and node memory overhead"
    ],
    sampleAnswer: "ArrayList is backed by a dynamic resizing array, giving O(1) random access and better CPU cache locality with low memory overhead. LinkedList stores each item in a separate node with prev/next pointers, making lookups O(n) and adding memory overhead. In production, ArrayList is preferred almost everywhere unless you frequently insert or remove at the ends via an iterator.",
    followUps: [
      "How does ArrayList resize internally when its capacity fills up?",
      "How would you safely share a list across multiple threads?"
    ]
  },
  {
    id: "tech-java-02",
    role: "Software Engineer",
    topic: "OOP",
    subtopic: "Polymorphism",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What is the difference between compile-time polymorphism and runtime polymorphism? Give a practical example.",
    expectedConcepts: [
      "Method overloading vs method overriding",
      "Static binding vs dynamic dispatch",
      "Interface-driven design"
    ],
    sampleAnswer: "Compile-time polymorphism uses method overloading—multiple methods share a name with different parameters and are resolved at compile time. Runtime polymorphism uses method overriding through inheritance or interfaces, such as a PaymentMethod interface implemented by CardPayment and UpiPayment, where the runtime picks the concrete method dynamically.",
    followUps: [
      "Can static or final methods be overridden? Why?",
      "When should you prefer composition over inheritance?"
    ]
  },
  {
    id: "tech-js-01",
    role: "Frontend Developer",
    topic: "JavaScript",
    subtopic: "Event Loop",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does the JavaScript event loop prioritize microtasks versus macrotasks when synchronous code, Promises, and setTimeout run together?",
    expectedConcepts: [
      "Call stack execution order",
      "Microtask queue (Promises, queueMicrotask)",
      "Macrotask queue (setTimeout, I/O)"
    ],
    sampleAnswer: "Synchronous code runs first on the call stack. Once the stack clears, the event loop drains the entire microtask queue (Promise callbacks and queueMicrotask) before pulling the next single task from the macrotask queue (like setTimeout) and allowing a browser repaint.",
    followUps: [
      "What happens if a Promise continuously schedules another Promise microtask?",
      "Where does requestAnimationFrame execute relative to microtasks?"
    ]
  },
  {
    id: "tech-js-02",
    role: "Frontend Developer",
    topic: "JavaScript",
    subtopic: "Closures & Memory",
    category: "Technical",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "What is a closure in JavaScript, and how is it commonly used in real applications?",
    expectedConcepts: [
      "Lexical scope retention",
      "Data encapsulation and state",
      "Debouncing, throttling, and memoization"
    ],
    sampleAnswer: "A closure is formed when a function remembers and accesses variables from its outer lexical scope even after the outer function has returned. In real apps, closures power private module state, React hooks, event handlers, and utilities like debounce or memoize.",
    followUps: [
      "How can an accidental closure cause a memory leak?",
      "How do let and var behave differently inside loops with async callbacks?"
    ]
  },
  {
    id: "tech-react-01",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "Performance & Hooks",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "How do you prevent unnecessary re-renders in a busy React page, and what are the real trade-offs of useMemo and useCallback?",
    expectedConcepts: [
      "State colocation and component composition",
      "Referential equality",
      "Memoization cost vs rendering savings"
    ],
    sampleAnswer: "Start by colocating state close to where it's used and passing children as props so parent updates don't re-render heavy subtrees. Use React.memo paired with useCallback or useMemo only when props are referentially unstable for expensive children, because memoization itself allocates closures and runs dependency checks on every render.",
    followUps: [
      "How do useTransition and useDeferredValue keep typing responsive during heavy renders?",
      "Why can inline object literals break React.memo?"
    ]
  },
  {
    id: "tech-react-02",
    role: "Frontend Developer",
    topic: "React",
    subtopic: "State & Lifecycle",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Why should list items in React have stable unique keys instead of array indices?",
    expectedConcepts: [
      "Virtual DOM reconciliation",
      "Component state preservation",
      "Reorder and deletion bugs with index keys"
    ],
    sampleAnswer: "React uses keys to match elements across renders. If you use an array index and prepend or reorder items, the indices shift—causing React to pair existing DOM/state with the wrong item and corrupt inputs or animations. Stable unique IDs ensure state stays tied to the right record.",
    followUps: [
      "When is using an array index as a key actually acceptable?",
      "What happens if you intentionally change a component's key prop?"
    ]
  },
  {
    id: "tech-node-01",
    role: "Backend Developer",
    topic: "Node.js",
    subtopic: "Concurrency & APIs",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How does Node.js handle thousands of concurrent requests on a single thread, and when can it get blocked?",
    expectedConcepts: [
      "Non-blocking I/O via libuv",
      "CPU-bound blocking vs I/O-bound concurrency",
      "Worker threads or clustering"
    ],
    sampleAnswer: "Node.js offloads network and file I/O to the OS kernel and libuv thread pool, keeping the main event loop free to handle many concurrent connections. However, heavy synchronous CPU tasks—like large JSON parsing, image processing, or tight loops—block the main thread and stall every request, so those belong in Worker Threads or separate services.",
    followUps: [
      "How do you structure graceful shutdown for an Express API server?",
      "What is the difference between clustering and Worker Threads?"
    ]
  },
  {
    id: "tech-sql-01",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Indexing & Performance",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "How do B-Tree indexes work, and why does `WHERE age > 25 AND city = 'NY'` perform poorly with an index on `(age, city)`?",
    expectedConcepts: [
      "Leftmost prefix sorting rule",
      "Range query stopping secondary column seeks",
      "Reordering index to (city, age)"
    ],
    sampleAnswer: "A composite B-Tree index on (age, city) sorts rows first by age, then by city within equal ages. Once the engine evaluates the range `age > 25`, city values are no longer contiguous across matching ages, forcing a wider scan. Reversing the index to `(city, age)` puts the equality filter first so the engine jumps straight to `city = 'NY'` and scans only `age > 25`.",
    followUps: [
      "What is a covering index and why is it faster?",
      "How do you diagnose a slow SQL query in production?"
    ]
  },
  {
    id: "tech-sql-02",
    role: "Backend Developer",
    topic: "DBMS & SQL",
    subtopic: "Transactions & ACID",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Explain ACID properties in relational databases and what problems isolation levels prevent.",
    expectedConcepts: [
      "Atomicity, Consistency, Isolation, Durability",
      "Dirty reads, non-repeatable reads, phantom reads",
      "Read Committed vs Serializable trade-offs"
    ],
    sampleAnswer: "ACID guarantees reliable transactions: Atomicity makes changes all-or-nothing, Consistency preserves constraints, Isolation keeps concurrent transactions from corrupting each other, and Durability persists committed data via write-ahead logs. Stricter isolation levels prevent dirty, non-repeatable, and phantom reads at the cost of higher lock contention or retries.",
    followUps: [
      "What is MVCC and how does PostgreSQL implement it?",
      "When would you choose optimistic locking over pessimistic row locks?"
    ]
  },
  {
    id: "tech-dsa-01",
    role: "Software Engineer",
    topic: "DSA",
    subtopic: "Graphs & Trees",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Compare Breadth-First Search (BFS) and Depth-First Search (DFS). When would you choose one over the other?",
    expectedConcepts: [
      "Queue (level-order) vs Stack/Recursion",
      "Shortest path in unweighted graphs",
      "Memory footprint trade-offs"
    ],
    sampleAnswer: "BFS explores level by level using a queue, making it ideal for finding the shortest path in unweighted graphs or nearest neighbors, though it can use more memory on wide trees. DFS dives deep along each branch via recursion or a stack, using less memory on deep branching paths and fitting cycle detection, topological sorting, and backtracking.",
    followUps: [
      "How do you find shortest paths when edges have different weights?",
      "How do you avoid infinite loops in cyclic graphs?"
    ]
  },
  {
    id: "tech-sysdesign-01",
    role: "Full Stack Developer",
    topic: "System Design",
    subtopic: "Scalability & Caching",
    category: "Technical",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Design a URL shortener (like Bitly) serving 100M writes and 10B reads per month. How do you generate unique codes and scale reads?",
    expectedConcepts: [
      "Base62 encoding of distributed 64-bit IDs",
      "Cache-aside with Redis LRU",
      "Read-heavy partitioning and CDN redirects"
    ],
    sampleAnswer: "With a 100:1 read-to-write ratio, caching is essential. Generate collision-free 64-bit numeric IDs using coordinated ranges or Snowflake IDs and Base62-encode them into 6–7 character slugs. Store mappings partitioned by slug in a key-value store, and place a Redis cache (plus CDN edge caching for hot links) in front to serve most redirects in milliseconds.",
    followUps: [
      "How do you prevent cache stampedes when a viral link expires?",
      "How do you support custom user aliases safely under concurrency?"
    ]
  },
  {
    id: "tech-sysdesign-02",
    role: "Full Stack Developer",
    topic: "System Design",
    subtopic: "Rate Limiting",
    category: "Technical",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "How would you design a distributed API rate limiter across multiple backend servers?",
    expectedConcepts: [
      "Token bucket or sliding window counter",
      "Atomic Redis Lua scripts",
      "Fail-open vs fail-closed resilience"
    ],
    sampleAnswer: "Place the rate limiter at the API gateway backed by a shared Redis cluster. Use a Token Bucket or Sliding Window Counter implemented with an atomic Redis Lua script so check-and-increment happens in one round trip without race conditions. Decide whether to fail open if Redis is briefly unreachable so normal traffic isn't blocked.",
    followUps: [
      "Why does a fixed window counter allow traffic bursts at window boundaries?",
      "How do you communicate rate limits cleanly back to API clients?"
    ]
  },

  // =========================================================================
  // BEHAVIORAL — STAR Method, Ownership, Conflict, Failure & Deadlines
  // =========================================================================
  {
    id: "behav-star-01",
    role: "All",
    topic: "Behavioral",
    subtopic: "Conflict Resolution",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Tell me about a time you disagreed with a teammate or manager on a technical or product decision. How did you resolve it?",
    expectedConcepts: [
      "Clear context without blaming",
      "Data or user-impact driven discussion",
      "Constructive alignment and outcome"
    ],
    sampleAnswer: "Before a key release, a lead proposed rewriting a stable service in a new library with two weeks left. I worried about launch risk, so I ran a quick benchmark and shared a side-by-side comparison of delivery timelines and SLA risks in a 1-on-1. We agreed to ship the stable service for launch and schedule the migration cleanly in the next sprint—delivering on time with zero downtime.",
    followUps: [
      "What would you have done if they still chose the other approach?",
      "How did that conversation affect how you worked together afterward?"
    ]
  },
  {
    id: "behav-star-02",
    role: "All",
    topic: "Behavioral",
    subtopic: "Handling Failure",
    category: "Behavioral",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Describe a mistake or production bug you caused or missed. How did you respond and what changed afterward?",
    expectedConcepts: [
      "Immediate accountability",
      "Fast rollback or mitigation",
      "Long-term safeguard added"
    ],
    sampleAnswer: "I shipped a webhook update that failed when an optional customer field was null, affecting 5% of orders. I took ownership immediately, rolled back the release within 10 minutes, and backfilled affected records. Afterward, I led a blameless review and added strict schema validation plus edge-case test fixtures to CI so empty fields couldn't slip through again.",
    followUps: [
      "How did you keep stakeholders informed during the incident?",
      "How do you avoid slowing down velocity while adding safeguards?"
    ]
  },
  {
    id: "behav-star-03",
    role: "All",
    topic: "Behavioral",
    subtopic: "Tight Deadlines",
    category: "Behavioral",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Tell me about a time you had to deliver a complex project under a tight deadline. How did you prioritize?",
    expectedConcepts: [
      "Scoping must-have vs nice-to-have",
      "Transparent communication early",
      "Measured delivery result"
    ],
    sampleAnswer: "When a partner launch moved up by two weeks, I broke our analytics dashboard into core release metrics versus secondary exports. I aligned with product early to defer CSV scheduling by one sprint, automated our critical path tests, and shipped the core launch cleanly two days ahead of the revised date.",
    followUps: [
      "What trade-offs did you deliberately avoid cutting?",
      "How did you follow up on the deferred work?"
    ]
  },
  {
    id: "behav-star-04",
    role: "All",
    topic: "Behavioral",
    subtopic: "Ambiguity & Ownership",
    category: "Behavioral",
    difficulty: "Hard",
    difficultyLevel: 3,
    question: "Tell me about a project where requirements were unclear or kept changing. How did you create clarity and keep moving forward?",
    expectedConcepts: [
      "Proactive stakeholder discovery",
      "Iterative prototypes or milestones",
      "Documented decisions"
    ],
    sampleAnswer: "Our onboarding redesign had conflicting goals across sales and support. Instead of waiting for a perfect spec, I built a clickable prototype in two days, ran 20-minute reviews with both teams to lock down the top three drop-off fixes, and documented the agreed scope. That cut onboarding drop-off by 28% within the first month.",
    followUps: [
      "How do you balance moving quickly with getting broad sign-off?",
      "What would you do differently next time?"
    ]
  },
  {
    id: "behav-star-05",
    role: "All",
    topic: "Behavioral",
    subtopic: "Cross-Team Collaboration",
    category: "Behavioral",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Share an example of when you helped unblock another teammate or collaborated closely across functions to ship a feature.",
    expectedConcepts: [
      "Empathy for other roles",
      "Clear shared artifacts or pairing",
      "Collective team win"
    ],
    sampleAnswer: "Our mobile team was blocked waiting on unstable backend API schemas. I set up a shared OpenAPI mock contract and paired with their lead for an afternoon so both teams could build and test in parallel, cutting our end-to-end integration time in half.",
    followUps: [
      "How do you keep collaboration lightweight without extra meetings?"
    ]
  },

  // =========================================================================
  // HR & CULTURE FIT — Introductions, Motivation, Strengths, Feedback & Goals
  // =========================================================================
  {
    id: "hr-fit-01",
    role: "All",
    topic: "HR",
    subtopic: "Introduction",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Tell me about yourself and walk me through the highlights of your experience so far.",
    expectedConcepts: [
      "Present role and core strengths",
      "1–2 concrete past achievements",
      "Why this next step fits"
    ],
    sampleAnswer: "I'm a full-stack developer focused on building fast, reliable web products with React, Node.js, and SQL. Over the past two years, I've led checkout performance improvements that cut page load times by 40% and built real-time analytics workflows. I'm now looking to join a product-focused engineering team where I can own high-impact user experiences end to end.",
    followUps: [
      "Which project from your background are you proudest of?",
      "What kind of team environment helps you do your best work?"
    ]
  },
  {
    id: "hr-fit-02",
    role: "All",
    topic: "HR",
    subtopic: "Motivation & Role Fit",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Why do you want to work here, and what excites you most about this specific role?",
    expectedConcepts: [
      "Genuine knowledge of product or mission",
      "Match between personal skills and role needs",
      "Long-term growth alignment"
    ],
    sampleAnswer: "I've followed how your product simplifies complex developer workflows into an intuitive experience. With my background in frontend polish and scalable APIs, this role directly matches what I enjoy most—turning hard technical systems into products people genuinely love using every day.",
    followUps: [
      "What would success look like for you in your first 90 days?",
      "What makes you look for a new challenge right now?"
    ]
  },
  {
    id: "hr-fit-03",
    role: "All",
    topic: "HR",
    subtopic: "Strengths & Growth",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "What is your biggest professional strength, and what is one area you are actively working to improve?",
    expectedConcepts: [
      "Authentic strength backed by example",
      "Honest non-cliché growth area",
      "Concrete steps taken to improve"
    ],
    sampleAnswer: "My core strength is translating ambiguous product ideas into clean, reliable implementations quickly while keeping users in mind. An area I've been actively improving is delegating earlier on larger projects instead of trying to polish every detail myself—I now share early design notes with teammates so we divide ownership from day one.",
    followUps: [
      "How would your closest teammate describe working with you?"
    ]
  },
  {
    id: "hr-fit-04",
    role: "All",
    topic: "HR",
    subtopic: "Feedback & Learning",
    category: "HR",
    difficulty: "Medium",
    difficultyLevel: 2,
    question: "Tell me about the toughest piece of constructive feedback you received and how you applied it.",
    expectedConcepts: [
      "Receptiveness without defensiveness",
      "Concrete behavioral change",
      "Positive follow-up impact"
    ],
    sampleAnswer: "A manager once told me my architecture proposals jumped straight into code details before explaining the business why, making it harder for non-backend teammates to weigh in. Since then, I start every proposal with a three-line problem summary and trade-off table, which made our design reviews much faster and more inclusive.",
    followUps: [
      "How do you usually ask for feedback before performance reviews?"
    ]
  },
  {
    id: "hr-fit-05",
    role: "All",
    topic: "HR",
    subtopic: "Career Goals",
    category: "HR",
    difficulty: "Easy",
    difficultyLevel: 1,
    question: "Where do you hope to grow over the next two to three years in your career?",
    expectedConcepts: [
      "Realistic progression aligned with role",
      "Depth + mentorship ambition",
      "Focus on user & team impact"
    ],
    sampleAnswer: "Over the next few years, I want to deepen my architecture skills across high-scale systems while mentoring newer engineers through code reviews and design sessions—growing into a senior contributor who raises both product quality and team velocity.",
    followUps: [
      "Are you leaning more toward deep technical leadership or people management?"
    ]
  }
];
