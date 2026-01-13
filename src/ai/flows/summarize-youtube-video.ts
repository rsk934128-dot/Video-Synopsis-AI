'use server';

/**
 * @fileOverview A YouTube video summarization AI agent.
 *
 * - summarizeYouTubeVideo - A function that handles the YouTube video summarization process.
 * - SummarizeYouTubeVideoInput - The input type for the summarizeYouTubeVideo function.
 * - SummarizeYouTubeVideoOutput - The return type for the summarizeYouTubeVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeYouTubeVideoInputSchema = z.object({
  youtubeVideoLink: z.string().describe('The link to the YouTube video to summarize.'),
});
export type SummarizeYouTubeVideoInput = z.infer<typeof SummarizeYouTubeVideoInputSchema>;

const SummarizeYouTubeVideoOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the YouTube video content.'),
  keyTopics: z.array(z.string()).describe('A list of key topics or chapters discussed in the video.'),
  faqs: z.array(z.object({
    question: z.string().describe('A frequently asked question about the video content.'),
    answer: z.string().describe('The answer to the question.'),
  })).describe('A list of frequently asked questions and their answers based on the video content.'),
});
export type SummarizeYouTubeVideoOutput = z.infer<typeof SummarizeYouTubeVideoOutputSchema>;

export async function summarizeYouTubeVideo(input: SummarizeYouTubeVideoInput): Promise<SummarizeYouTubeVideoOutput> {
  return summarizeYouTubeVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeYouTubeVideoPrompt',
  input: {schema: SummarizeYouTubeVideoInputSchema},
  output: {schema: SummarizeYouTubeVideoOutputSchema},
  prompt: `You are an expert at analyzing and summarizing YouTube videos. Your goal is to provide a concise summary, identify the key topics as chapters, and generate a list of frequently asked questions (FAQs) based on the video's content.

  Video Link: {{{youtubeVideoLink}}}
  
  Please provide the following:
  1. A concise summary of the video.
  2. A list of key topics or chapters.
  3. A list of 3-5 frequently asked questions with their answers based on the video.`,
});

const summarizeYouTubeVideoFlow = ai.defineFlow(
  {
    name: 'summarizeYouTubeVideoFlow',
    inputSchema: SummarizeYouTubeVideoInputSchema,
    outputSchema: SummarizeYouTubeVideoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
