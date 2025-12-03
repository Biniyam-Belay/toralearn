import { PistonResponse } from "@/types/piston"; // We'll define this type or just use any for now if lazy, but let's be safe

export async function executeCode(language: string, code: string, tests: string) {
  const PISTON_API = 'https://emkc.org/api/v2/piston/execute';

  let version = '18.15.0';
  let lang = 'javascript';
  let filename = 'index.js';

  // Language Configuration
  switch (language) {
    case 'python':
    case 'python3':
      lang = 'python';
      version = '3.10.0';
      filename = 'main.py';
      break;
    case 'typescript':
    case 'ts':
      lang = 'typescript';
      version = '5.0.3';
      filename = 'index.tsx';
      break;
    case 'java':
      lang = 'java';
      version = '15.0.2';
      filename = 'Main.java'; // User code must use 'class Main'
      break;
    case 'c++':
    case 'cpp':
      lang = 'c++';
      version = '10.2.0';
      filename = 'main.cpp';
      break;
    case 'c':
      lang = 'c';
      version = '10.2.0';
      filename = 'main.c';
      break;
    case 'go':
      lang = 'go';
      version = '1.16.2';
      filename = 'main.go';
      break;
    case 'rust':
      lang = 'rust';
      version = '1.68.2';
      filename = 'main.rs';
      break;
    default:
      // Default to Node.js
      lang = 'javascript';
      version = '18.15.0';
      filename = 'index.js';
  }

  // Combine code and tests
  // For Java/C++/Go/Rust, appending tests is trickier than JS/Python.
  // We'll assume the 'tests' string passed in contains the FULL new main file 
  // or a wrapper if the language requires compilation.
  // For now, we simply append, but the Prompt Engineer (in actions.ts) must handle the structure.
  const combinedCode = `${code}\n\n${tests}`;

  try {
    const response = await fetch(PISTON_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        language: lang,
        version: version,
        files: [
          {
            name: filename,
            content: combinedCode,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Piston API failed: ${response.statusText}`);
    }

    const result = await response.json();
    return {
      stdout: result.run.stdout,
      stderr: result.run.stderr,
      exitCode: result.run.code, // 0 usually means success
    };
  } catch (error) {
    console.error("Code execution error:", error);
    throw error;
  }
}
