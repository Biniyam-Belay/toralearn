export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ChallengeType = 'react' | 'python' | 'javascript' | 'quiz' | 'behavioral' | 'java' | 'c++' | 'c' | 'go' | 'rust';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  timeLimit: number;
  type: ChallengeType;
  starterCode?: string;
  solutionCode?: string;
  testCases?: string;
  quizQuestions?: QuizQuestion[];
  behavioralPrompt?: string;
  xp?: number;
  tags?: string[];
  hints?: string[];
}

export interface Module {
  title: string;
  items: Challenge[];
}

export interface Track {
  id: string;
  title: string;
  description: string;
  icon: string;
  modules: Module[];
}

export const INTERVIEW_TRACKS: Track[] = [
  {
    id: 'frontend-master',
    title: 'Frontend Master',
    description: 'The industry-standard path for Senior Engineers. Covers Core, React Internals, System Design, and Leadership.',
    icon: 'Layout',
    modules: [
      {
        title: 'Phase 1: Core Engineering Sanity Check',
        items: [
          {
            id: 'quiz-html-a11y',
            title: 'HTML & Accessibility Architecture',
            difficulty: 'Medium',
            timeLimit: 15,
            type: 'quiz',
            description: 'Prove your understanding of the platform level: DOM construction, Accessibility Tree mapping, and SEO fundamentals.',
            quizQuestions: [
              {
                id: 'q1',
                question: 'How does the browser construct the Render Tree?',
                options: [
                  'DOM Tree + CSSOM Tree',
                  'HTML Source + CSS Source',
                  'DOM Tree only (CSS is applied later)',
                  'Execution Stack + Heap'
                ],
                answer: 'DOM Tree + CSSOM Tree',
                explanation: 'The browser combines the DOM (content) and CSSOM (styles) to create the Render Tree, which contains only the visible nodes needed for layout and painting.'
              },
              {
                id: 'q2',
                question: 'Which ARIA role indicates that an element is a widget that allows users to input data?',
                options: ['role="input"', 'role="form"', 'role="textbox"', 'role="widget"'],
                answer: 'role="textbox"',
                explanation: '`role="textbox"` identifies an element that allows the input of free-form text. `role="form"` is a landmark.'
              },
              {
                id: 'q3',
                question: 'What is the primary purpose of the `<main>` landmark element?',
                options: [
                  'To wrap the entire body content',
                  'To identify the dominant content of the document',
                  'To replace `div#app`',
                  'To improve SEO keyword density only'
                ],
                answer: 'To identify the dominant content of the document',
                explanation: 'The `<main>` element represents the dominant content of the `<body>`. There should generally be only one visible `<main>` element per page. It helps assistive technology navigate directly to the content.'
              }
            ]
          },
          {
            id: 'quiz-css-systems',
            title: 'CSS Visual System Architecture',
            difficulty: 'Hard',
            timeLimit: 15,
            type: 'quiz',
            description: 'Stacking contexts, Grid/Flex algorithms, and maintainable CSS architecture.',
            quizQuestions: [
              {
                id: 'q1',
                question: 'Which of the following properties creates a new Stacking Context?',
                options: [
                  'position: relative; z-index: 0',
                  'opacity: 0.99',
                  'transform: scale(1)',
                  'All of the above'
                ],
                answer: 'All of the above',
                explanation: 'Stacking contexts are formed by opacity < 1, transforms, filters, and positioned elements with z-index (among others like grid children with z-index).'
              },
              {
                id: 'q2',
                question: 'In a Grid layout, what does `grid-auto-flow: dense` do?',
                options: [
                  'Forces items to stay in strict source order',
                  'Attempts to fill holes in the grid with smaller items later in the source order',
                  'Aligns items to the center',
                  'Disables auto-placement'
                ],
                answer: 'Attempts to fill holes in the grid with smaller items later in the source order',
                explanation: 'The `dense` packing algorithm attempts to fill in holes earlier in the grid if smaller items come up later in the sequence, potentially changing the visual order from the DOM order.'
              },
              {
                id: 'q3',
                question: 'What is the specificity of `:where(.class)`?',
                options: ['0, 1, 0', '0, 0, 0', '0, 0, 1', 'Depends on the content'],
                answer: '0, 0, 0',
                explanation: 'The `:where()` pseudo-class always has a specificity of 0, regardless of the selectors inside it. `:is()` takes the specificity of its most specific argument.'
              }
            ]
          },
          {
            id: 'quiz-js-runtime',
            title: 'JavaScript Runtime & Internals',
            difficulty: 'Hard',
            timeLimit: 20,
            type: 'quiz',
            description: 'Event Loop phases, Closure traps, Memory Leaks, and Prototype chains.',
            quizQuestions: [
              {
                id: 'q1',
                question: 'In which phase of the Event Loop are `requestAnimationFrame` callbacks typically executed?',
                options: [
                  'Microtask Queue',
                  'Macrotask Queue (Timers)',
                  'Before the next repaint (Rendering)',
                  'Idle Callback'
                ],
                answer: 'Before the next repaint (Rendering)',
                explanation: 'rAF is scheduled to run right before the browser performs the next repaint/reflow cycle, distinct from the standard micro/macro task queues.'
              },
              {
                id: 'q2',
                question: 'What happens if you await a Promise that rejects inside a `forEach` loop?',
                options: [
                  'The loop stops immediately',
                  'The loop continues, and the error is swallowed unless handled',
                  'The loop continues, but throws Uncaught Exception at the end',
                  'It is a syntax error'
                ],
                answer: 'The loop continues, and the error is swallowed unless handled',
                explanation: '`forEach` expects a synchronous callback. It fires off the async callbacks but does not wait for them. Unhandled rejections inside might crash the process or log an error depending on environment, but `forEach` itself effectively ignores the promise result.'
              },
              {
                id: 'q3',
                question: 'How can a closure cause a memory leak?',
                options: [
                  'By creating too many variables',
                  'By referencing a large object from a parent scope that is never garbage collected',
                  'By using `var` instead of `let`',
                  'Closures automatically prevent memory leaks'
                ],
                answer: 'By referencing a large object from a parent scope that is never garbage collected',
                explanation: 'If a long-lived closure (e.g., in an event listener) holds a reference to a large DOM node or data structure in its lexical scope, that object cannot be garbage collected even if it is detached from the document.'
              }
            ]
          }
        ]
      },
      {
        title: 'Phase 2: Data Structures & Algorithms',
        items: [
          {
            id: 'algo-flatten',
            title: 'Flatten Nested Array',
            difficulty: 'Medium',
            timeLimit: 20,
            type: 'javascript',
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
`
          },
          {
            id: 'algo-dom-traversal',
            title: 'DOM Tree Traversal',
            difficulty: 'Medium',
            timeLimit: 25,
            type: 'javascript',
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
`
          }
        ]
      },
      {
        title: 'Phase 3: Framework Mastery (React 19)',
        items: [
          {
            id: 'quiz-react-internals',
            title: 'React Core Internals',
            difficulty: 'Hard',
            timeLimit: 15,
            type: 'quiz',
            description: 'Fiber architecture, Reconciliation, and Scheduling.',
            quizQuestions: [
              {
                id: 'q1',
                question: 'What is the primary purpose of the "Fiber" architecture introduced in React 16?',
                options: [
                  'To make rendering faster',
                  'To enable incremental/interruptible rendering',
                  'To support Hooks',
                  'To replace Redux'
                ],
                answer: 'To enable incremental/interruptible rendering',
                explanation: 'Fiber allows React to pause work, assign priority to different types of updates, reuse work, and abort work if it is no longer needed. This enables features like Concurrent Mode.'
              },
              {
                id: 'q2',
                question: 'When does React commit changes to the DOM?',
                options: [
                  'During the Render Phase',
                  'During the Commit Phase',
                  'Immediately when setState is called',
                  'In the idle callback'
                ],
                answer: 'During the Commit Phase',
                explanation: 'The Render phase calculates changes (diffing), which can be paused or restarted. The Commit phase is where React actually applies those changes to the DOM and runs layout effects. It is synchronous and cannot be interrupted.'
              }
            ]
          },
          {
            id: 'react-use-debounce',
            title: 'Custom Hook: useDebounce',
            difficulty: 'Medium',
            timeLimit: 20,
            type: 'react',
            description: `
### Objective
Create a custom hook \`useDebounce<T>(value: T, delay: number): T\`
 that delays updating the value until the specified time has elapsed since the last change.

### Requirements
- The hook should return the debounced value.
- It should clear the timeout if the value changes again within the delay window.
- Implement a simple demo input to show it working.
            `,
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
            solutionCode: "// Solution hidden"
          }
        ]
      },
      {
        title: 'Phase 4: Frontend System Design',
        items: [
          {
            id: 'sys-design-netflix',
            title: 'Design Netflix Feed',
            difficulty: 'Hard',
            timeLimit: 30,
            type: 'behavioral',
            description: `
### System Design Scenario
You are asked to design the frontend architecture for the Netflix "Home" feed.

### Requirements to Cover
1.  **Performance:** How to handle thousands of images? (Lazy loading, formats, layout shift).
2.  **Data Fetching:** REST vs GraphQL? How to structure the API response for rows of movies?
3.  **State Management:** How to manage "My List" syncing across devices?
4.  **Reliability:** Offline support? Error boundaries?

**Prompt:** Describe your architectural approach. Focus on trade-offs.
            `
          },
          {
            id: 'quiz-web-vitals',
            title: 'Core Web Vitals & Performance',
            difficulty: 'Medium',
            timeLimit: 15,
            type: 'quiz',
            description: 'LCP, CLS, INP, and Critical Rendering Path.',
            quizQuestions: [
              {
                id: 'q1',
                question: 'Which metric measures visual stability (unexpected layout shifts)?',
                options: ['LCP (Largest Contentful Paint)', 'CLS (Cumulative Layout Shift)', 'INP (Interaction to Next Paint)', 'TTFB (Time to First Byte)'],
                answer: 'CLS (Cumulative Layout Shift)',
                explanation: 'CLS measures the sum of all individual layout shift scores for every unexpected layout shift that occurs during the entire lifespan of the page.'
              },
              {
                id: 'q2',
                question: 'Which optimization technique helps improve LCP by loading critical CSS inline?',
                options: ['Code Splitting', 'Critical CSS Extraction', 'Tree Shaking', 'Prefetching'],
                answer: 'Critical CSS Extraction',
                explanation: 'Inlining the Critical CSS required for the above-the-fold content eliminates the network round-trip for the stylesheet, speeding up the first paint and LCP.'
              }
            ]
          }
        ]
      },
      {
        title: 'Phase 5: Behavioral & Leadership',
        items: [
          {
            id: 'beh-conflict',
            title: 'Handling Conflict',
            difficulty: 'Medium',
            timeLimit: 15,
            type: 'behavioral',
            description: `
### Behavioral Prompt
Tell me about a time you disagreed with a Product Manager or Designer about a requirement.

**Framework:** Use the STAR method (Situation, Task, Action, Result).
- **Situation:** What was the feature?
- **Task:** What was the disagreement? (e.g. technical feasibility vs UX).
- **Action:** How did you resolve it? Did you compromise? Did you use data?
- **Result:** What was the outcome? Was the relationship maintained?
            `
          }
        ]
      },
      {
        title: 'Phase 6: Practical Machine Coding',
        items: [
          {
            id: 'machine-star-rating',
            title: 'Build a Star Rating Widget',
            difficulty: 'Easy',
            timeLimit: 20,
            type: 'react',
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
            solutionCode: "// Hidden"
          },
          {
            id: 'machine-infinite-scroll',
            title: 'Infinite Scroll Hook',
            difficulty: 'Hard',
            timeLimit: 45,
            type: 'react',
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
            solutionCode: "// Hidden"
          }
        ]
      }
    ]
  }
];
