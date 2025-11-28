'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const NewPathPage: React.FC = () => {
  const [northStar, setNorthStar] = useState('');
  const [rigour, setRigour] = useState('casual'); // 'casual' or 'deep-dive'
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // In a real application, this would call an API to generate the path
    // For now, we'll simulate a redirect
    console.log('North Star:', northStar);
    console.log('Rigour:', rigour);

    // Simulate API call and redirect to a project ID
    const projectId = '123'; // Placeholder project ID
    router.push(`/project/${projectId}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#020617] text-white p-4">
      <h1 className="text-4xl font-bold mb-8 text-center">What is your North Star?</h1>
      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <textarea
          className="w-full p-4 mb-4 text-lg bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Master Rust for Systems Programming, Learn Python for Data Science"
          rows={4}
          value={northStar}
          onChange={(e) => setNorthStar(e.target.value)}
          required
        ></textarea>
        <div className="mb-6">
          <label htmlFor="rigour" className="block text-lg font-medium mb-2">
            Rigour: <span className="capitalize">{rigour.replace('-', ' ')}</span>
          </label>
          <input
            type="range"
            id="rigour"
            min="0"
            max="1"
            step="1"
            value={rigour === 'casual' ? '0' : '1'}
            onChange={(e) => setRigour(e.target.value === '0' ? 'casual' : 'deep-dive')}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-sm text-gray-400 mt-1">
            <span>Casual</span>
            <span>Deep Dive</span>
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg text-xl transition duration-200"
        >
          Generate Learning Path
        </button>
      </form>
    </div>
  );
};

export default NewPathPage;
