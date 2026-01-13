'use server';

/**
 * @fileOverview Answers questions about a video given a summary of the video.
 *
 * - answerVideoQuestions - A function that answers questions about a video.
 * - AnswerVideoQuestionsInput - The input type for the answerVideoQuestions function.
 * - AnswerVideoQuestionsOutput - The return type for the answerVideoQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerVideoQuestionsInputSchema = z.object({
  videoSummary: z.string().describe('The summary of the video content.'),
  question: z.string().describe('The question to be answered about the video.'),
});
export type AnswerVideoQuestionsInput = z.infer<typeof AnswerVideoQuestionsInputSchema>;

const AnswerVideoQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the video.'),
});
export type AnswerVideoQuestionsOutput = z.infer<typeof AnswerVideoQuestionsOutputSchema>;

export async function answerVideoQuestions(input: AnswerVideoQuestionsInput): Promise<AnswerVideoQuestionsOutput> {
  return answerVideoQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerVideoQuestionsPrompt',
  input: {schema: AnswerVideoQuestionsInputSchema},
  output: {schema: AnswerVideoQuestionsOutputSchema},
  prompt: `You are an AI chatbot that answers questions about a video based on its summary.\n\nVideo Summary: {{{videoSummary}}}\n\nQuestion: {{{question}}}\n\nAnswer: `,
});

const answerVideoQuestionsFlow = ai.defineFlow(
  {
    name: 'answerVideoQuestionsFlow',
    inputSchema: AnswerVideoQuestionsInputSchema,
    outputSchema: AnswerVideoQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
