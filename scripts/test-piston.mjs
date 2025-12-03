// Native fetch is available in Node.js 18+

async function testPiston(language, version, code) {
  console.log(`\n--- Testing ${language} (${version}) ---`);
  const PISTON_API = 'https://emkc.org/api/v2/piston/execute';

  try {
    const response = await fetch(PISTON_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: language,
        version: version,
        files: [{ content: code }]
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('Output:', result.run.stdout.trim());
    
    if (result.run.stderr) {
      console.error('Stderr:', result.run.stderr);
    }
    
    if (result.run.stdout.includes('Success')) {
      console.log('✅ Test Passed');
    } else {
      console.log('❌ Test Failed (Unexpected Output)');
    }

  } catch (error) {
    console.error('🚨 Execution Failed:', error.message);
  }
}

async function run() {
  // Test 1: JavaScript
  await testPiston('javascript', '18.15.0', 'console.log("Success: JS is working");');

  // Test 2: Python
  await testPiston('python', '3.10.0', 'print("Success: Python is working")');
}

run();
