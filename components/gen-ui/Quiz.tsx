import React from 'react';

interface QuizProps {
  question: string;
  options: string[];
  answer: string;
}

const Quiz: React.FC<QuizProps> = ({ question, options, answer }) => {
  return (
    <div className="bg-gray-700 p-4 rounded-lg my-4">
      <p className="text-white text-lg mb-4">{question}</p>
      <div className="space-y-2">
        {options.map((option, index) => (
          <button
            key={index}
            className="block w-full text-left bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded"
          >
            {option}
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-400 mt-4">Answer: {answer}</p>
    </div>
  );
};

export default Quiz;
