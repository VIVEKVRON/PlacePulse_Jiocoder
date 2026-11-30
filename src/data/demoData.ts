import type { Drive, PrepItem, StudentProfile } from '@/types/placement'

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: 'Aarav Sharma',
  branch: 'B.E. Computer Science & Engg.',
  year: '4th Year (2027 Batch)',
  cgpa: 9.2,
  activeBacklogs: 0,
}

export function createDefaultPrepChecklist(
  drivePrefix: string,
  completedIndexes: readonly number[] = []
): PrepItem[] {
  const doneSet = new Set(completedIndexes)
  const items: Array<{ category: PrepItem['category']; title: string }> = [
    { category: 'DSA', title: 'Sliding window, two pointers & prefix sum drills' },
    { category: 'DSA', title: 'Trees, graphs (BFS/DFS, Dijkstra) & DP patterns' },
    { category: 'OS', title: 'Processes vs threads, deadlocks & virtual memory paging' },
    { category: 'DBMS', title: 'ACID isolation levels, B+ tree indexing & query plans' },
    { category: 'System Design', title: 'Rate limiter, caching (Redis) & database sharding HLD' },
    { category: 'System Design', title: 'Clean LLD with SOLID principles & concurrency safety' },
  ]

  return items.map((item, idx) => ({
    id: `${drivePrefix}-prep-${idx + 1}`,
    category: item.category,
    title: item.title,
    completed: doneSet.has(idx),
  }))
}

function hoursFromNow(nowMs: number, hours: number): string {
  return new Date(nowMs + hours * 3600_000).toISOString()
}

export function createDemoDrives(nowMs: number = Date.now()): Drive[] {
  return [
    {
      id: 'drive-atlassian',
      company: 'Atlassian',
      logoInitials: 'AT',
      brandHue: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      role: 'SDE-1 (Backend & Cloud)',
      location: 'Bengaluru (Hybrid)',
      ctcLpa: 38.0,
      ctcDisplay: '38.0 LPA',
      minCgpa: 8.0,
      maxBacklogs: 0,
      stage: 'eligible',
      registrationLink: 'https://www.atlassian.com/company/careers/university',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, 16),
        oaDate: hoursFromNow(nowMs, 64),
      },
      skills: ['Java', 'DSA', 'System Design', 'REST APIs', 'DBMS', 'OS'],
      jdSummary:
        'Build high-throughput cloud microservices powering Jira and Confluence collaboration workflows. Heavy focus on clean LLD (Code Design round) and concurrency.',
      notes:
        'Atlassian emphasizes modular, testable LLD in the Code Design round (rate limiter / router / snake game). Avoid over-engineering; focus on clean interfaces and edge cases.',
      prepChecklist: createDefaultPrepChecklist('atlassian', [0, 2]),
      seniorQuestions: [
        {
          id: 'sq-atl-1',
          round: 'Online Assessment',
          question:
            'Design an in-memory key-value store supporting nested transactions (BEGIN, COMMIT, ROLLBACK) and count lookups.',
          author: 'Rohan V. (Placed 2026)',
          year: '2026',
          difficulty: 'Medium',
        },
        {
          id: 'sq-atl-2',
          round: 'Code Design (LLD)',
          question:
            'Implement a sliding-window API rate limiter supporting per-customer credit bursts and thread safety.',
          author: 'Meera K. (Placed 2026)',
          year: '2026',
          difficulty: 'Hard',
        },
      ],
      resumeBullets:
        'Built a distributed rate-limited REST API gateway in Java and Spring Boot handling 4,500 requests/sec with Redis caching and PostgreSQL indexing.',
      createdAt: hoursFromNow(nowMs, -12),
    },
    {
      id: 'drive-deshaw',
      company: 'D. E. Shaw',
      logoInitials: 'DE',
      brandHue: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      role: 'Software Developer (Core Systems)',
      location: 'Hyderabad',
      ctcLpa: 42.5,
      ctcDisplay: '42.5 LPA',
      minCgpa: 9.5,
      maxBacklogs: 0,
      stage: 'eligible',
      registrationLink: 'https://www.deshawindia.com/careers',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, 120),
        oaDate: hoursFromNow(nowMs, 168),
      },
      skills: ['C++', 'Python', 'DSA', 'OS', 'DBMS', 'System Design'],
      jdSummary:
        'Quantitative trading infrastructure and low-latency data pipelines. Deep CS fundamentals in operating systems, memory models, and algorithmic optimization.',
      notes:
        'Stretch eligibility check: requires 9.5 CGPA. Worth checking with T&P if department toppers receive an exception or reviewing OS kernel internals anyway.',
      prepChecklist: createDefaultPrepChecklist('deshaw', [0]),
      seniorQuestions: [
        {
          id: 'sq-des-1',
          round: 'Technical Round 1',
          question:
            'Explain copy-on-write fork() semantics, page faults, and how virtual memory maps shared libraries across processes.',
          author: 'Siddharth N. (2025)',
          year: '2025',
          difficulty: 'Hard',
        },
      ],
      resumeBullets: '',
      createdAt: hoursFromNow(nowMs, -18),
    },
    {
      id: 'drive-razorpay',
      company: 'Razorpay',
      logoInitials: 'RZ',
      brandHue: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      role: 'Software Engineer — Payments Core',
      location: 'Bengaluru',
      ctcLpa: 24.0,
      ctcDisplay: '24.0 LPA',
      minCgpa: 7.5,
      maxBacklogs: 0,
      stage: 'applied',
      registrationLink: 'https://razorpay.com/jobs/',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, 34),
        oaDate: hoursFromNow(nowMs, 84),
      },
      skills: ['Go', 'Node.js', 'PostgreSQL', 'Redis', 'Kafka', 'DBMS', 'System Design'],
      jdSummary:
        'Scale idempotent payment processing, ledger consistency, and webhook retry pipelines with strict fault tolerance and observability.',
      notes:
        'Applied via Superset. Review idempotency keys, double-entry ledger schema design, and isolation levels in PostgreSQL before OA.',
      prepChecklist: createDefaultPrepChecklist('razorpay', [0, 1, 3]),
      seniorQuestions: [
        {
          id: 'sq-rzp-1',
          round: 'Technical Round 2',
          question:
            'How would you prevent duplicate payment debits under concurrent retries and network timeouts? Compare optimistic vs pessimistic locking.',
          author: 'Ananya M. (Placed 2026)',
          year: '2026',
          difficulty: 'Hard',
        },
      ],
      resumeBullets:
        'Engineered an idempotent payment webhook dispatcher using Node.js, PostgreSQL transactions, and Redis queues reducing duplicate retries by 99%.',
      createdAt: hoursFromNow(nowMs, -48),
    },
    {
      id: 'drive-juspay',
      company: 'Juspay',
      logoInitials: 'JP',
      brandHue: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      role: 'SDE-1 (Functional & Systems)',
      location: 'Bengaluru',
      ctcLpa: 27.0,
      ctcDisplay: '27.0 LPA',
      minCgpa: 7.5,
      maxBacklogs: 0,
      stage: 'oa',
      registrationLink: 'https://juspay.in/careers',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, -24),
        oaDate: hoursFromNow(nowMs, 26),
      },
      skills: ['DSA', 'C++', 'OS', 'DBMS', 'React', 'TypeScript'],
      jdSummary:
        'High-concurrency UPI switch and functional programming systems. OA features 3 graph/tree DP problems followed by a 2-day hackathon evaluation.',
      notes:
        'OA window opens tomorrow evening! Focus heavily on weighted shortest paths, DAG DP, and lock-free tree locking problems (Juspay classic).',
      prepChecklist: createDefaultPrepChecklist('juspay', [0, 1, 2, 3]),
      seniorQuestions: [
        {
          id: 'sq-jp-1',
          round: 'Online Assessment',
          question:
            'Tree of Space: Implement thread-safe lock(node, uid), unlock(node, uid), and upgradeLock(node, uid) in O(log N) / O(H) time.',
          author: 'Karthik R. (Placed 2026)',
          year: '2026',
          difficulty: 'Hard',
        },
        {
          id: 'sq-jp-2',
          round: 'Hackathon Round',
          question:
            'Optimize the locking tree to handle concurrent lock upgrades across multiple threads without global mutex contention.',
          author: 'Divya S. (Placed 2026)',
          year: '2026',
          difficulty: 'Hard',
        },
      ],
      resumeBullets:
        'Built multi-threaded graph traversal engine in C++ and TypeScript dashboard visualizing real-time routing latency under 12ms.',
      createdAt: hoursFromNow(nowMs, -72),
    },
    {
      id: 'drive-flipkart',
      company: 'Flipkart',
      logoInitials: 'FK',
      brandHue: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      role: 'SDE-1 (Fulfillment & Supply Chain)',
      location: 'Bengaluru',
      ctcLpa: 32.6,
      ctcDisplay: '32.6 LPA',
      minCgpa: 8.0,
      maxBacklogs: 0,
      stage: 'technical',
      registrationLink: 'https://www.flipkartcareers.com/',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, -96),
        oaDate: hoursFromNow(nowMs, -40),
        interviewDate: hoursFromNow(nowMs, 70),
      },
      skills: ['DSA', 'Java', 'System Design', 'DBMS', 'OS', 'Kafka'],
      jdSummary:
        'Distributed inventory allocation, warehouse orchestration, and Big Billion Days scale services. Strong focus on machine coding & PS/DS.',
      notes:
        'Cleared OA (3/3 passed). Tech Round 1 covers Machine Coding (90 mins, working console app with clean OOP). Practice Cab Booking or Splitwise LLD.',
      prepChecklist: createDefaultPrepChecklist('flipkart', [0, 1, 2, 3, 5]),
      seniorQuestions: [
        {
          id: 'sq-fk-1',
          round: 'Machine Coding (90m)',
          question:
            'Build an extensible Splitwise / Expense Sharing CLI supporting EQUAL, EXACT, and PERCENT splits with simplify-debts optimization.',
          author: 'Pranav T. (Placed 2026)',
          year: '2026',
          difficulty: 'Medium',
        },
        {
          id: 'sq-fk-2',
          round: 'PS/DS Round',
          question:
            'Find minimum number of delivery vans needed given overlapping pickup-dropoff intervals and capacity constraints.',
          author: 'Sneha G. (Placed 2026)',
          year: '2026',
          difficulty: 'Medium',
        },
      ],
      resumeBullets:
        'Designed distributed order-allocation simulator in Java using Kafka streams, PostgreSQL indexing, and clean Strategy/Factory design patterns.',
      createdAt: hoursFromNow(nowMs, -120),
    },
    {
      id: 'drive-arista',
      company: 'Arista Networks',
      logoInitials: 'AR',
      brandHue: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      role: 'Systems Software Engineer',
      location: 'Bengaluru / Pune',
      ctcLpa: 29.5,
      ctcDisplay: '29.5 LPA',
      minCgpa: 8.5,
      maxBacklogs: 0,
      stage: 'offer',
      registrationLink: 'https://www.arista.com/en/careers',
      dates: {
        registrationDeadline: hoursFromNow(nowMs, -168),
        oaDate: hoursFromNow(nowMs, -120),
        interviewDate: hoursFromNow(nowMs, 144),
      },
      skills: ['C++', 'OS', 'Networking', 'Linux', 'DSA', 'Python'],
      jdSummary:
        'EOS networking operating system kernel/user-space agents, packet forwarding state replication, and distributed telemetry.',
      notes:
        'Cleared 3 technical rounds! HR compensation alignment & team matching call scheduled next week.',
      prepChecklist: createDefaultPrepChecklist('arista', [0, 1, 2, 3, 4, 5]),
      seniorQuestions: [
        {
          id: 'sq-ar-1',
          round: 'Technical Round 2',
          question:
            'Compare TCP congestion control (CUBIC vs BBR) and implement a custom memory-pool allocator avoiding fragmentation in C++.',
          author: 'Vikram D. (Placed 2025)',
          year: '2025',
          difficulty: 'Hard',
        },
      ],
      resumeBullets:
        'Implemented a custom user-space Linux packet inspector in C++ and Python monitoring TCP retransmissions across 10k concurrent sockets.',
      createdAt: hoursFromNow(nowMs, -180),
    },
  ]
}
