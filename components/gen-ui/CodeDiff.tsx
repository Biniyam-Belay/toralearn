import React from 'react';

interface CodeDiffProps {
  originalCode: string;
  newCode: string;
}

const CodeDiff: React.FC<CodeDiffProps> = ({ originalCode, newCode }) => {
  // In a real application, you would use a proper diffing library
  // For this prototype, we'll just display the two code blocks side-by-side
  return (
    <div className="bg-gray-700 p-4 rounded-lg my-4 grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-sm">
      <div>
        <h3 className="text-white text-md mb-2">Original Code</h3>
        <pre className="bg-gray-800 p-3 rounded overflow-auto text-gray-300">
          {originalCode}
        </pre>
      </div>
      <div>
        <h3 className="text-white text-md mb-2">New Code</h3>
        <pre className="bg-gray-800 p-3 rounded overflow-auto text-gray-300">
          {newCode}
        </pre>
      </div>
    </div>
  );
};

export default CodeDiff;
