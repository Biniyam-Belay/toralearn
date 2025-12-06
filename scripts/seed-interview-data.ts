import 'dotenv/config';
import { db } from '../lib/db';
import { interviewTracks, interviewModules, interviewChallenges, interviewQuizQuestions } from '../db/schema';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Seeding interview data...');

  // 1. Clear existing data
  console.log('Cleaning up old data...');
  await db.delete(interviewQuizQuestions);
  await db.delete(interviewChallenges);
  await db.delete(interviewModules);
  await db.delete(interviewTracks);

  // 2. Create Track
  console.log('Creating Frontend Master track...');
  await db.insert(interviewTracks).values({
    id: 'frontend-master',
    title: 'Frontend Master',
    description: 'The industry-standard path for Senior Engineers. Covers Core, React Internals, System Design, and Leadership.',
    icon: 'Layout',
    order: 1,
  });

  // 3. Create Modules
  console.log('Creating modules...');
  const modules = [
    {
      title: 'Phase 1: Core Engineering Sanity Check',
      description: 'Prove your understanding of the platform level: DOM construction, Accessibility Tree mapping, and SEO fundamentals.',
      order: 1,
    },
    {
      title: 'Phase 2: Data Structures & Algorithms',
      description: 'Practical algorithms relevant to frontend (Trees, Graphs, Recursion).',
      order: 2,
    },
    {
      title: 'Phase 3: Framework Mastery (React 19)',
      description: 'Fiber architecture, Reconciliation, and Scheduling.',
      order: 3,
    },
    {
      title: 'Phase 4: Frontend System Design',
      description: 'Scalability, distributed systems, and architecture patterns.',
      order: 4,
    },
    {
      title: 'Phase 5: Behavioral & Leadership',
      description: 'Handling conflict, mentorship, and project management.',
      order: 5,
    },
    {
      title: 'Phase 6: Practical Machine Coding',
      description: 'Build real-world components and hooks.',
      order: 6,
    },
  ];

  const moduleIds = [];
  for (const mod of modules) {
    const [inserted] = await db.insert(interviewModules).values({
      trackId: 'frontend-master',
      title: mod.title,
      description: mod.description,
      order: mod.order,
    }).returning({ id: interviewModules.id });
    moduleIds.push(inserted.id);
  }

  // 4. Create Challenges & Questions

  // --- Module 1: Core Engineering ---
  const mod1Id = moduleIds[0];

  // Challenge 1.1: HTML & A11y Quiz
  const [c1] = await db.insert(interviewChallenges).values({
    id: 'quiz-html-a11y',
    moduleId: mod1Id,
    title: 'HTML & Accessibility Architecture',
    description: 'Prove your understanding of the platform level: DOM construction, Accessibility Tree mapping, and SEO fundamentals.',
    difficulty: 'Medium',
    timeLimit: 15,
    type: 'quiz',
    xp: 50,
    tags: ['HTML', 'Accessibility', 'DOM'],
    hints: ['Think about the critical rendering path.', 'ARIA roles override native semantics.'],
    order: 1,
  }).returning({ id: interviewChallenges.id });

  await db.insert(interviewQuizQuestions).values([
    {
      challengeId: c1.id,
      question: 'How does the browser construct the Render Tree?',
      options: [
        'DOM Tree + CSSOM Tree',
        'HTML Source + CSS Source',
        'DOM Tree only (CSS is applied later)',
        'Execution Stack + Heap'
      ],
      answer: 'DOM Tree + CSSOM Tree',
      explanation: 'The browser combines the DOM (content) and CSSOM (styles) to create the Render Tree, which contains only the visible nodes needed for layout and painting.',
      order: 1,
    },
    {
      challengeId: c1.id,
      question: 'Which ARIA role indicates that an element is a widget that allows users to input data?',
      options: ['role="input"', 'role="form"', 'role="textbox"', 'role="widget"'],
      answer: 'role="textbox"',
      explanation: '`role="textbox"` identifies an element that allows the input of free-form text. `role="form"` is a landmark.',
      order: 2,
    },
    {
      challengeId: c1.id,
      question: 'What is the primary purpose of the `<main>` landmark element?',
      options: [
        'To wrap the entire body content',
        'To identify the dominant content of the document',
        'To replace `div#app`',
        'To improve SEO keyword density only'
      ],
      answer: 'To identify the dominant content of the document',
      explanation: 'The `<main>` element represents the dominant content of the `<body>`. There should generally be only one visible `<main>` element per page. It helps assistive technology navigate directly to the content.',
      order: 3,
    }
  ]);

  // Challenge 1.2: CSS Systems Quiz
  const [c2] = await db.insert(interviewChallenges).values({
    id: 'quiz-css-systems',
    moduleId: mod1Id,
    title: 'CSS Visual System Architecture',
    description: 'Stacking contexts, Grid/Flex algorithms, and maintainable CSS architecture.',
    difficulty: 'Hard',
    timeLimit: 15,
    type: 'quiz',
    xp: 75,
    tags: ['CSS', 'Layout', 'Grid'],
    hints: ['Stacking contexts affect z-index.', 'Grid dense packing fills holes.'],
    order: 2,
  }).returning({ id: interviewChallenges.id });

  await db.insert(interviewQuizQuestions).values([
    {
      challengeId: c2.id,
      question: 'Which of the following properties creates a new Stacking Context?',
      options: [
        'position: relative; z-index: 0',
        'opacity: 0.99',
        'transform: scale(1)',
        'All of the above'
      ],
      answer: 'All of the above',
      explanation: 'Stacking contexts are formed by opacity < 1, transforms, filters, and positioned elements with z-index (among others like grid children with z-index).',
      order: 1,
    },
    {
      challengeId: c2.id,
      question: 'In a Grid layout, what does `grid-auto-flow: dense` do?',
      options: [
        'Forces items to stay in strict source order',
        'Attempts to fill holes in the grid with smaller items later in the source order',
        'Aligns items to the center',
        'Disables auto-placement'
      ],
      answer: 'Attempts to fill holes in the grid with smaller items later in the source order',
      explanation: 'The `dense` packing algorithm attempts to fill in holes earlier in the grid if smaller items come up later in the sequence, potentially changing the visual order from the DOM order.',
      order: 2,
    },
    {
      challengeId: c2.id,
      question: 'What is the specificity of `:where(.class)`?',
      options: ['0, 1, 0', '0, 0, 0', '0, 0, 1', 'Depends on the content'],
      answer: '0, 0, 0',
      explanation: 'The `:where()` pseudo-class always has a specificity of 0, regardless of the selectors inside it. `:is()` takes the specificity of its most specific argument.',
      order: 3,
    }
  ]);

  // Challenge 1.3: JS Runtime Quiz
  const [c3] = await db.insert(interviewChallenges).values({
    id: 'quiz-js-runtime',
    moduleId: mod1Id,
    title: 'JavaScript Runtime & Internals',
    description: 'Event Loop phases, Closure traps, Memory Leaks, and Prototype chains.',
    difficulty: 'Hard',
    timeLimit: 20,
    type: 'quiz',
    xp: 100,
    tags: ['JavaScript', 'Event Loop', 'Memory'],
    hints: ['Microtasks run before macrotasks.', 'Closures retain references to outer scopes.'],
    order: 3,
  }).returning({ id: interviewChallenges.id });

  await db.insert(interviewQuizQuestions).values([
    {
      challengeId: c3.id,
      question: 'In which phase of the Event Loop are `requestAnimationFrame` callbacks typically executed?',
      options: [
        'Microtask Queue',
        'Macrotask Queue (Timers)',
        'Before the next repaint (Rendering)',
        'Idle Callback'
      ],
      answer: 'Before the next repaint (Rendering)',
      explanation: 'rAF is scheduled to run right before the browser performs the next repaint/reflow cycle, distinct from the standard micro/macro task queues.',
      order: 1,
    },
    {
      challengeId: c3.id,
      question: 'What happens if you await a Promise that rejects inside a `forEach` loop?',
      options: [
        'The loop stops immediately',
        'The loop continues, and the error is swallowed unless handled',
        'The loop continues, but throws Uncaught Exception at the end',
        'It is a syntax error'
      ],
      answer: 'The loop continues, and the error is swallowed unless handled',
      explanation: '`forEach` expects a synchronous callback. It fires off the async callbacks but does not wait for them. Unhandled rejections inside might crash the process or log an error depending on environment, but `forEach` itself effectively ignores the promise result.',
      order: 2,
    },
    {
      challengeId: c3.id,
      question: 'How can a closure cause a memory leak?',
      options: [
        'By creating too many variables',
        'By referencing a large object from a parent scope that is never garbage collected',
        'By using `var` instead of `let`',
        'Closures automatically prevent memory leaks'
      ],
      answer: 'By referencing a large object from a parent scope that is never garbage collected',
      explanation: 'If a long-lived closure (e.g., in an event listener) holds a reference to a large DOM node or data structure in its lexical scope, that object cannot be garbage collected even if it is detached from the document.',
      order: 3,
    }
  ]);

  // --- Module 2: DSA ---
  const mod2Id = moduleIds[1];

  // Challenge 2.1: Flatten
  await db.insert(interviewChallenges).values({
    id: 'algo-flatten',
    moduleId: mod2Id,
    title: 'Flatten Nested Array',
    description: `
### Objective
Implement a function \`flatten(arr, depth)\` that flattens a nested array up to the specified depth.

### Requirements
- Do not use \`Array.prototype.flat\`.
- Handle arbitrary nesting levels.
- Handle empty arrays.
- **Constraint:** Try to implement it recursively and iteratively.

### Example
\`\`\`js
flatten([1, [2, [3, [4]], 5]], 1) 
// -> [1, 2, [3, [4]], 5]

flatten([1, [2, [3, [4]], 5]], Infinity) 
// -> [1, 2, 3, 4, 5]
\`\`\`
    `,
    difficulty: 'Medium',
    timeLimit: 20,
    type: 'javascript',
    xp: 100,
    tags: ['Arrays', 'Recursion', 'Algorithms'],
    hints: ['Base case is when the element is not an array.', 'Use recursion for nested arrays.'],
    starterCode: `/**
 * @param {Array} arr
 * @param {number} depth
 * @return {Array}
 */
function flatten(arr, depth = 1) {
  // TODO: Implement
  return [];
}

// Test cases
console.log(JSON.stringify(flatten([1, [2, 3], [4, [5]]], 1))); // [1, 2, 3, 4, [5]]
`,
    solutionCode: `function flatten(arr, depth = 1) {
  const result = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      result.push(...flatten(item, depth - 1));
    } else {
      result.push(item);
    }
  }
  return result;
}`,
    testCases: `
if (JSON.stringify(flatten([1, [2, 3]], 1)) !== "[1,2,3]") throw new Error("Failed depth 1");
if (JSON.stringify(flatten([1, [2, [3]]], 1)) !== "[1,2,[3]]") throw new Error("Failed nested depth 1");
if (JSON.stringify(flatten([1, [2, [3]]], 2)) !== "[1,2,3]") throw new Error("Failed depth 2");
console.log("SUCCESS");
`,
    order: 1,
  });

  // Challenge 2.2: DOM Traversal
  await db.insert(interviewChallenges).values({
    id: 'algo-dom-traversal',
    moduleId: mod2Id,
    title: 'DOM Tree Traversal',
    description: `
### Objective
Write a function \`traverse(root)\` that returns an array of all tag names in the DOM tree rooted at \`root\`, in **Pre-order** (DFS).

### Requirements
- Do not use \`querySelectorAll('*')\`.
- Walk the \`children\` property manually.
- Output should be an array of uppercase tag names (e.g., \`['DIV', 'SPAN', 'A']\`).

### Example
\`\`\`html
<div id="root">
  <span>Hello</span>
  <p>World</p>
</div>
\`\`\`
\`traverse(root)\` -> \`['DIV', 'SPAN', 'P']\`
    `,
    difficulty: 'Medium',
    timeLimit: 25,
    type: 'javascript',
    xp: 100,
    tags: ['DOM', 'Recursion', 'Trees'],
    hints: ['Use `element.children` to access child nodes.', 'Pre-order traversal visits the root first.'],
    starterCode: `/**
 * @param {HTMLElement} root
 * @return {string[]}
 */
function traverse(root) {
  // Mock DOM node structure for this environment
  // node = { tagName: 'DIV', children: [ ... ] }
  
  const result = [];
  // TODO: Traversal
  return result;
}

// Mock Data
const root = {
  tagName: 'DIV',
  children: [
    { tagName: 'SPAN', children: [] },
    { tagName: 'P', children: [] }
  ]
};
console.log(traverse(root));
`,
    solutionCode: `function traverse(root) {
  if (!root) return [];
  const result = [root.tagName];
  if (root.children) {
    for (const child of root.children) {
      result.push(...traverse(child));
    }
  }
  return result;
}`,
    testCases: `
const testRoot = { tagName: 'A', children: [{ tagName: 'B', children: [] }, { tagName: 'C', children: [{ tagName: 'D', children: [] }] }] };
const res = traverse(testRoot);
if (JSON.stringify(res) !== '["A","B","C","D"]') throw new Error("Failed traversal");
console.log("SUCCESS");
`,
    order: 2,
  });

  // --- Module 3: Framework Mastery ---
  const mod3Id = moduleIds[2];

  // Challenge 3.1: React Internals Quiz
  const [c4] = await db.insert(interviewChallenges).values({
    id: 'quiz-react-internals',
    moduleId: mod3Id,
    title: 'React Core Internals',
    description: 'Fiber architecture, Reconciliation, and Scheduling.',
    difficulty: 'Hard',
    timeLimit: 15,
    type: 'quiz',
    xp: 125,
    tags: ['React', 'Fiber', 'Internals'],
    hints: ['Fiber allows interrupting rendering work.', 'Commit phase is synchronous.'],
    order: 1,
  }).returning({ id: interviewChallenges.id });

  await db.insert(interviewQuizQuestions).values([
    {
      challengeId: c4.id,
      question: 'What is the primary purpose of the "Fiber" architecture introduced in React 16?',
      options: [
        'To make rendering faster',
        'To enable incremental/interruptible rendering',
        'To support Hooks',
        'To replace Redux'
      ],
      answer: 'To enable incremental/interruptible rendering',
      explanation: 'Fiber allows React to pause work, assign priority to different types of updates, reuse work, and abort work if it is no longer needed. This enables features like Concurrent Mode.',
      order: 1,
    },
    {
      challengeId: c4.id,
      question: 'When does React commit changes to the DOM?',
      options: [
        'During the Render Phase',
        'During the Commit Phase',
        'Immediately when setState is called',
        'In the idle callback'
      ],
      answer: 'During the Commit Phase',
      explanation: 'The Render phase calculates changes (diffing), which can be paused or restarted. The Commit phase is where React actually applies those changes to the DOM and runs layout effects. It is synchronous and cannot be interrupted.',
      order: 2,
    }
  ]);

  // Challenge 3.2: useDebounce
  await db.insert(interviewChallenges).values({
    id: 'react-use-debounce',
    moduleId: mod3Id,
    title: 'Custom Hook: useDebounce',
    description: `
### Objective
Create a custom hook \`useDebounce<T>(value: T, delay: number): T\`
 that delays updating the value until the specified time has elapsed since the last change.

### Requirements
- The hook should return the debounced value.
- It should clear the timeout if the value changes again within the delay window.
- Implement a simple demo input to show it working.
    `,
    difficulty: 'Medium',
    timeLimit: 20,
    type: 'react',
    xp: 150,
    tags: ['React', 'Hooks', 'Custom Hooks'],
    hints: ['Use `setTimeout` to delay execution.', 'Clear the timeout on cleanup.'],
    starterCode: JSON.stringify({
      '/App.tsx': `import React, { useState } from 'react';
import { useDebounce } from './useDebounce';

export default function App() {
  const [text, setText] = useState('');
  const debouncedText = useDebounce(text, 500);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debounce Demo</h1>
      <input 
        type="text" 
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type fast..."
        className="border p-2 rounded w-full bg-gray-800 text-white"
      />
      <div className="mt-8">
        <p className="text-gray-400">Real-time: {text}</p>
        <p className="text-green-400 font-bold">Debounced: {debouncedText}</p>
      </div>
    </div>
  );
}`,
      '/useDebounce.ts': `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  // TODO: Implement
  return value;
}
`
    }),
    solutionCode: JSON.stringify({
      '/App.tsx': `import React, { useState } from 'react';
import { useDebounce } from './useDebounce';

export default function App() {
  const [text, setText] = useState('');
  const debouncedText = useDebounce(text, 500);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debounce Demo</h1>
      <input 
        type="text" 
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type fast..."
        className="border p-2 rounded w-full bg-gray-800 text-white"
      />
      <div className="mt-8">
        <p className="text-gray-400">Real-time: {text}</p>
        <p className="text-green-400 font-bold">Debounced: {debouncedText}</p>
      </div>
    </div>
  );
}`,
      '/useDebounce.ts': `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}`
    }),
    order: 2,
  });

  // --- Module 4: System Design ---
  const mod4Id = moduleIds[3];

  await db.insert(interviewChallenges).values({
    id: 'sys-design-netflix',
    moduleId: mod4Id,
    title: 'Design Netflix Feed',
    description: `
### System Design Scenario
You are asked to design the frontend architecture for the Netflix "Home" feed.

### Requirements to Cover
1.  **Performance:** How to handle thousands of images? (Lazy loading, formats, layout shift).
2.  **Data Fetching:** REST vs GraphQL? How to structure the API response for rows of movies?
3.  **State Management:** How to manage "My List" syncing across devices?
4.  **Reliability:** Offline support? Error boundaries?

**Prompt:** Describe your architectural approach. Focus on trade-offs.
    `,
    difficulty: 'Hard',
    timeLimit: 30,
    type: 'behavioral',
    xp: 200,
    tags: ['System Design', 'Architecture', 'Performance'],
    hints: ['Consider lazy loading for images.', 'Use virtualization for long lists.'],
    order: 1,
  });

  const [c5] = await db.insert(interviewChallenges).values({
    id: 'quiz-web-vitals',
    moduleId: mod4Id,
    title: 'Core Web Vitals & Performance',
    description: 'LCP, CLS, INP, and Critical Rendering Path.',
    difficulty: 'Medium',
    timeLimit: 15,
    type: 'quiz',
    xp: 75,
    tags: ['Performance', 'Web Vitals', 'Metrics'],
    hints: ['CLS measures visual stability.', 'LCP measures loading performance.'],
    order: 2,
  }).returning({ id: interviewChallenges.id });

  await db.insert(interviewQuizQuestions).values([
    {
      challengeId: c5.id,
      question: 'Which metric measures visual stability (unexpected layout shifts)?',
      options: ['LCP (Largest Contentful Paint)', 'CLS (Cumulative Layout Shift)', 'INP (Interaction to Next Paint)', 'TTFB (Time to First Byte)'],
      answer: 'CLS (Cumulative Layout Shift)',
      explanation: 'CLS measures the sum of all individual layout shift scores for every unexpected layout shift that occurs during the entire lifespan of the page.',
      order: 1,
    },
    {
      challengeId: c5.id,
      question: 'Which optimization technique helps improve LCP by loading critical CSS inline?',
      options: ['Code Splitting', 'Critical CSS Extraction', 'Tree Shaking', 'Prefetching'],
      answer: 'Critical CSS Extraction',
      explanation: 'Inlining the Critical CSS required for the above-the-fold content eliminates the network round-trip for the stylesheet, speeding up the first paint and LCP.',
      order: 2,
    }
  ]);

  // --- Module 5: Behavioral ---
  const mod5Id = moduleIds[4];

  await db.insert(interviewChallenges).values({
    id: 'beh-conflict',
    moduleId: mod5Id,
    title: 'Handling Conflict',
    description: `
### Behavioral Prompt
Tell me about a time you disagreed with a Product Manager or Designer about a requirement.

**Framework:** Use the STAR method (Situation, Task, Action, Result).
- **Situation:** What was the feature?
- **Task:** What was the disagreement? (e.g. technical feasibility vs UX).
- **Action:** How did you resolve it? Did you compromise? Did you use data?
- **Result:** What was the outcome? Was the relationship maintained?
    `,
    difficulty: 'Medium',
    timeLimit: 15,
    type: 'behavioral',
    xp: 100,
    tags: ['Behavioral', 'Soft Skills', 'Leadership'],
    hints: ['Focus on the resolution and outcome.', 'Use the STAR method.'],
    order: 1,
  });

  // --- Module 6: Machine Coding ---
  const mod6Id = moduleIds[5];

  await db.insert(interviewChallenges).values({
    id: 'machine-star-rating',
    moduleId: mod6Id,
    title: 'Build a Star Rating Widget',
    description: `
### Objective
Build a reusable Star Rating component.

### Requirements
- Accept 
\`maxStars\`
 (default 5) and 
\`value\`
 props.
- Support hover state (highlight stars up to cursor).
- Support click to select.
- Accessibility: Support keyboard navigation (Tab + Enter/Space).
    `,
    difficulty: 'Easy',
    timeLimit: 20,
    type: 'react',
    xp: 150,
    tags: ['React', 'Components', 'UI'],
    hints: ['Use an array to render stars.', 'Handle hover and click events separately.'],
    starterCode: JSON.stringify({
      '/App.tsx': `import React, { useState } from 'react';
import StarRating from './StarRating';
import './styles.css';

export default function App() {
  const [rating, setRating] = useState(0);

  return (
    <div className="app">
      <h2>Rate this product</h2>
      <StarRating value={rating} onChange={setRating} />
      <p>Current Rating: {rating}</p>
    </div>
  );
}`,
      '/StarRating.tsx': `import React, { useState } from 'react';

interface Props {
  maxStars?: number;
  value: number;
  onChange: (val: number) => void;
}

export default function StarRating({ maxStars = 5, value, onChange }: Props) {
  // TODO: Implement logic
  
  return (
    <div className="star-rating">
      {[...Array(maxStars)].map((_, i) => (
        <span key={i}>★</span>
      ))}
    </div>
  );
}`,
      '/styles.css': `.star-rating {
  font-size: 2rem;
  cursor: pointer;
}
.star-rating span {
  color: #444;
  transition: color 0.2s;
}
.app {
  padding: 2rem;
  color: white;
  font-family: sans-serif;
}`
    }),
    solutionCode: JSON.stringify({
      '/App.tsx': `import React, { useState } from 'react';
import StarRating from './StarRating';
import './styles.css';

export default function App() {
  const [rating, setRating] = useState(0);

  return (
    <div className="app">
      <h2>Rate this product</h2>
      <StarRating value={rating} onChange={setRating} />
      <p>Current Rating: {rating}</p>
    </div>
  );
}`,
      '/StarRating.tsx': `import React, { useState } from 'react';

interface Props {
  maxStars?: number;
  value: number;
  onChange: (val: number) => void;
}

export default function StarRating({ maxStars = 5, value, onChange }: Props) {
  const [hover, setHover] = useState(0);

  return (
    <div className="star-rating">
      {[...Array(maxStars)].map((_, i) => {
        const ratingValue = i + 1;
        return (
          <span 
            key={i}
            className={ratingValue <= (hover || value) ? "active" : ""}
            onClick={() => onChange(ratingValue)}
            onMouseEnter={() => setHover(ratingValue)}
            onMouseLeave={() => setHover(0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    onChange(ratingValue);
                }
            }}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}`,
      '/styles.css': `.star-rating {
  font-size: 2rem;
  cursor: pointer;
}
.star-rating span {
  color: #444;
  transition: color 0.2s;
}
.star-rating span.active {
  color: gold;
}
.app {
  padding: 2rem;
  color: white;
  font-family: sans-serif;
}`
    }),
    order: 1,
  });

  await db.insert(interviewChallenges).values({
    id: 'machine-infinite-scroll',
    moduleId: mod6Id,
    title: 'Infinite Scroll Hook',
    description: `
### Objective
Implement an Infinite Scroll list using 
\`IntersectionObserver\`
.

### Requirements
- Create a 
\`useInfiniteScroll\`
 hook or component.
- Fetch more items when the user scrolls to the bottom sentinel.
- Handle loading states and "end of list" states.
- **Bonus:** Implement data caching to avoid re-fetching.
    `,
    difficulty: 'Hard',
    timeLimit: 45,
    type: 'react',
    xp: 200,
    tags: ['React', 'Hooks', 'IntersectionObserver'],
    hints: ['Use a sentinel element at the bottom of the list.', 'Fetch more items when the sentinel is visible.'],
    starterCode: JSON.stringify({
      '/App.tsx': `import React, { useState, useEffect, useRef } from 'react';
import './styles.css';

// Mock API
const fetchItems = async (page) => {
  await new Promise(r => setTimeout(r, 500));
  return Array.from({ length: 10 }, (_, i) => 
\`Item \${(page - 1) * 10 + i + 1}\`
);
};

export default function InfiniteList() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  
  // TODO: Implement IntersectionObserver logic
  
  return (
    <div className="list">
      <h1>Infinite Scroll</h1>
      <ul>
        {items.map(item => <li key={item}>{item}</li>)}
      </ul>
      <div className="loader">Loading...</div>
    </div>
  );
}`,
      '/styles.css': `.list {
  max-width: 400px;
  margin: 0 auto;
  background: #111;
  color: white;
  height: 400px;
  overflow-y: auto;
  border: 1px solid #333;
}
li {
  padding: 20px;
  border-bottom: 1px solid #222;
}
.loader {
  padding: 20px;
  text-align: center;
  color: #666;
}`
    }),
    solutionCode: JSON.stringify({
      '/App.tsx': `import React, { useState, useEffect, useRef, useCallback } from 'react';
import './styles.css';

// Mock API
const fetchItems = async (page) => {
  await new Promise(r => setTimeout(r, 500));
  return Array.from({ length: 10 }, (_, i) => 
    \`Item \${(page - 1) * 10 + i + 1}\`
  );
};

export default function InfiniteList() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const observer = useRef();

  const lastItemRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setPage(prev => prev + 1);
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading]);

  useEffect(() => {
    setLoading(true);
    fetchItems(page).then(newItems => {
        setItems(prev => [...prev, ...newItems]);
        setLoading(false);
    });
  }, [page]);
  
  return (
    <div className="list">
      <h1>Infinite Scroll</h1>
      <ul>
        {items.map((item, index) => {
            if (items.length === index + 1) {
                return <li ref={lastItemRef} key={item}>{item}</li>;
            } else {
                return <li key={item}>{item}</li>;
            }
        })}
      </ul>
      {loading && <div className="loader">Loading...</div>}
    </div>
  );
}`,
      '/styles.css': `.list {
  max-width: 400px;
  margin: 0 auto;
  background: #111;
  color: white;
  height: 400px;
  overflow-y: auto;
  border: 1px solid #333;
}
li {
  padding: 20px;
  border-bottom: 1px solid #222;
}
.loader {
  padding: 20px;
  text-align: center;
  color: #666;
}`
    }),
    order: 2,
  });

  console.log('✅ Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
