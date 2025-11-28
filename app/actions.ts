'use server';

import { streamUI, createStreamableUI, createStreamableValue } from 'ai/rsc';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import Quiz from '@/components/gen-ui/Quiz';

export async function generate(input: string, cacheName?: string) {
  const ui = createStreamableUI();
  const text = createStreamableValue('');

  try {
    const result = await streamUI({
      model: google('models/gemini-pro', {
        // Pass the cacheName to the model configuration if provided
        // The exact parameter name might vary based on Vercel AI SDK's implementation
        // For now, we'll assume a 'cache' property.
        cache: cacheName,
      }),
      messages: [{ role: 'user', content: input }],
      tools: {
        giveQuiz: {
          description: 'Give a multiple choice quiz to the user.',
          parameters: z.object({
            question: z.string().describe('The question for the quiz.'),
            options: z.array(z.string()).describe('An array of possible answers.'),
            answer: z.string().describe('The correct answer to the quiz.'),
          }),
          render: async function* ({ question, options, answer }) {
            ui.update(<Quiz question={question} options={options} answer={answer} />);
            return `Quiz given: Question: ${question}, Options: ${options.join(', ')}, Answer: ${answer}`;
          },
        },
      },
      onFinishGenerate: () => {
        ui.done();
        text.done();
      },
      render: ({ modelResponse, toolResults }) => {
        return ui.value;
      },
    });

    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  } catch (error: any) {
    console.error('Error in generate function:', error);
    ui.error(<div>Error: {error.message}</div>);
    text.error(error.message);
    return {
      id: Date.now(),
      ui: ui.value,
      text: text.value,
    };
  }
}