import { NextRequest, NextResponse } from 'next/server';

interface PistonResponse {
  run: {
    stdout: string;
    stderr: string;
    output: string;
    code: number;
    signal: string | null;
  };
  language: string;
  version: string;
}

import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { language, fileContents, testContents } = await req.json();

    if (!language || !fileContents) {
      return NextResponse.json({ error: 'Missing language or fileContents' }, { status: 400 });
    }

    // Piston Configuration
    const PISTON_API = 'https://emkc.org/api/v2/piston/execute';

    let version = '18.15.0'; // Default to Node 18 for JS
    let lang = 'javascript';

    if (language === 'python') {
      lang = 'python';
      version = '3.10.0';
    } else if (language === 'typescript') {
      lang = 'typescript';
      version = '5.0.3';
    }

    // Combine user code and test code
    // We wrap them to ensure tests run after code definitions
    let combinedCode = fileContents;
    if (testContents) {
      combinedCode = `${fileContents}\n\n// --- TESTS ---\n${testContents}`;
    }

    const payload = {
      language: lang,
      version: version,
      files: [
        {
          name: lang === 'python' ? 'main.py' : 'index.js',
          content: combinedCode,
        },
      ],
    };

    const response = await fetch(PISTON_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Piston API Error:', errorText);
      return NextResponse.json({ error: `Execution failed: ${response.statusText}` }, { status: response.status });
    }

    const result: PistonResponse = await response.json();

    return NextResponse.json({
      stdout: result.run.stdout,
      stderr: result.run.stderr,
      exitCode: result.run.code,
    });

  } catch (error: any) {
    console.error('Error in execute-code API:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
