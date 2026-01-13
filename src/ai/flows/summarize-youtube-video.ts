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
import { googleAI } from '@genkit-ai/google-genai';

const SummarizeYouTubeVideoInputSchema = z.object({
  youtubeVideoLink: z.string().describe('The link to the YouTube video to summarize.'),
});
export type SummarizeYouTubeVideoInput = z.infer<typeof SummarizeYouTubeVideoInputSchema>;

const SummarizeYouTubeVideoOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the YouTube video content.'),
  keyTopics: z
    .array(
      z.object({
        title: z.string().describe('Short, descriptive title of the topic/chapter.'),
        description: z.string().describe('1-3 sentences describing what is covered in the topic.'),
        startTime: z.string().describe('The start time of the topic in HH:MM:SS format.'),
        endTime: z.string().describe('The end time of the topic in HH:MM:SS format.'),
      })
    )
    .describe('A list of key topics or chapters discussed in the video with their start and end times.'),
  faqs: z
    .array(
      z.object({
        question: z.string().describe('A frequently asked question about the video content.'),
        answer: z.string().describe('The answer to the question.'),
      })
    )
    .describe('A list of frequently asked questions and their answers based on the video content.'),
});
export type SummarizeYouTubeVideoOutput = z.infer<typeof SummarizeYouTubeVideoOutputSchema>;

export async function summarizeYouTubeVideo(input: SummarizeYouTubeVideoInput): Promise<SummarizeYouTubeVideoOutput> {
  return summarizeYouTubeVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeYouTubeVideoPrompt',
  input: {schema: SummarizeYouTubeVideoInputSchema},
  output: {schema: SummarizeYouTubeVideoOutputSchema},
  model: googleAI.model('gemini-2.5-flash'),
  prompt: `You are an expert at analyzing and summarizing YouTube videos. Your goal is to provide a concise summary, identify the key topics as chapters with timestamps, and generate a list of frequently asked questions (FAQs) based on the video's content.

  Video Link: {{{youtubeVideoLink}}}
  
  Please provide the following in a valid JSON object:
  1. "summary": A concise summary of the video.
  2. "keyTopics": An array of objects, where each object has a "title", a "description", a "startTime" and "endTime" in HH:MM:SS format for each key topic.
  3. "faqs": An array of 3-5 objects, where each object has a "question" and its corresponding "answer" based on the video.`,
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
