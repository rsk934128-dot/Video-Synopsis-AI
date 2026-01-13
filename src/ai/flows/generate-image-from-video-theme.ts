'use server';
/**
 * @fileOverview Generates an image based on the theme of a video.
 *
 * - generateImageFromVideoTheme - A function that generates an image based on the theme of a video.
 * - GenerateImageFromVideoThemeInput - The input type for the generateImageFromVideoTheme function.
 * - GenerateImageFromVideoThemeOutput - The return type for the generateImageFromVideoTheme function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateImageFromVideoThemeInputSchema = z.object({
  videoTheme: z.string().describe('The theme of the video.'),
});
export type GenerateImageFromVideoThemeInput = z.infer<typeof GenerateImageFromVideoThemeInputSchema>;

const GenerateImageFromVideoThemeOutputSchema = z.object({
  imageUrl: z.string().describe('The URL of the generated image.'),
});
export type GenerateImageFromVideoThemeOutput = z.infer<typeof GenerateImageFromVideoThemeOutputSchema>;

export async function generateImageFromVideoTheme(input: GenerateImageFromVideoThemeInput): Promise<GenerateImageFromVideoThemeOutput> {
  return generateImageFromVideoThemeFlow(input);
}

const generateImageFromVideoThemePrompt = ai.definePrompt({
  name: 'generateImageFromVideoThemePrompt',
  input: {schema: GenerateImageFromVideoThemeInputSchema},
  output: {schema: GenerateImageFromVideoThemeOutputSchema},
  prompt: `Generate an image based on the following theme: {{{videoTheme}}}.`,
});

const generateImageFromVideoThemeFlow = ai.defineFlow(
  {
    name: 'generateImageFromVideoThemeFlow',
    inputSchema: GenerateImageFromVideoThemeInputSchema,
    outputSchema: GenerateImageFromVideoThemeOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: input.videoTheme,
    });
    return {imageUrl: media.url!};
  }
);
