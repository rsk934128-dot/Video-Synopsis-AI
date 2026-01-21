'use server';

/**
 * @fileOverview Generates a script for a slide-based video.
 *
 * - generateSlideVideoScript - A function that generates a video script.
 * - GenerateSlideVideoScriptInput - The input type for the generateSlideVideoScript function.
 * - GenerateSlideVideoScriptOutput - The return type for the generateSlideVideoScript function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const SlideSchema = z.object({
  title: z.string().describe('The title of the slide.'),
  text: z.string().describe('The content/text for the slide.'),
  durationSec: z.number().describe('The approximate duration in seconds this slide should be shown.'),
});

const GenerateSlideVideoScriptInputSchema = z.object({
  topic: z.string().describe('The topic for the video script (e.g., "Guide to growing rice").'),
  durationInSeconds: z.number().describe('The desired total duration of the video in seconds (e.g., 60).'),
  audience: z.string().describe('The target audience for the video (e.g., "students", "farmers").'),
});
export type GenerateSlideVideoScriptInput = z.infer<typeof GenerateSlideVideoScriptInputSchema>;

const GenerateSlideVideoScriptOutputSchema = z.object({
  slides: z.array(SlideSchema).describe('An array of slides that make up the video script.'),
});
export type GenerateSlideVideoScriptOutput = z.infer<typeof GenerateSlideVideoScriptOutputSchema>;


export async function generateSlideVideoScript(input: GenerateSlideVideoScriptInput): Promise<GenerateSlideVideoScriptOutput> {
    return generateSlideVideoScriptFlow(input);
}


const prompt = ai.definePrompt({
    name: 'generateSlideVideoScriptPrompt',
    input: { schema: GenerateSlideVideoScriptInputSchema },
    output: { schema: GenerateSlideVideoScriptOutputSchema },
    model: googleAI.model('gemini-2.5-flash'),
    prompt: `You are an expert scriptwriter for short, engaging videos. Create a video script based on the provided topic, duration, and target audience.

Topic: {{{topic}}}
Target Audience: {{{audience}}}
Desired Video Duration: {{{durationInSeconds}}} seconds

Instructions:
1.  Break down the topic into a series of clear, concise slides.
2.  For each slide, provide a "title", a "text" content, and an estimated "durationSec".
3.  The sum of all "durationSec" should be approximately equal to the desired video duration.
4.  The language and tone should be appropriate for the target audience.
5.  Return the output as a single, valid JSON object containing a "slides" array. Do not include any other text or markdown.
`,
});


const generateSlideVideoScriptFlow = ai.defineFlow(
    {
        name: 'generateSlideVideoScriptFlow',
        inputSchema: GenerateSlideVideoScriptInputSchema,
        outputSchema: GenerateSlideVideoScriptOutputSchema,
    },
    async (input) => {
        const { output } = await prompt(input);
        return output!;
    }
);
