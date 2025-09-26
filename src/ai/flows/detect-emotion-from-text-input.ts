'use server';
/**
 * @fileOverview Detects the emotion in user-provided text using an LLM.
 *
 * - detectEmotionFromTextInput - A function that takes text as input and returns the detected emotion.
 * - DetectEmotionFromTextInputInput - The input type for the detectEmotionFromTextInput function.
 * - DetectEmotionFromTextInputOutput - The return type for the detectEmotionFromTextInput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectEmotionFromTextInputInputSchema = z.object({
  text: z.string().describe('The text to analyze for emotion.'),
});
export type DetectEmotionFromTextInputInput = z.infer<
  typeof DetectEmotionFromTextInputInputSchema
>;

const DetectEmotionFromTextInputOutputSchema = z.object({
  emotion: z
    .string()
    .describe(
      'The detected emotion in the text.  Must be one of: Happy, Sad, Anxious, Angry, Calm, Excited.'
    ),
});
export type DetectEmotionFromTextInputOutput = z.infer<
  typeof DetectEmotionFromTextInputOutputSchema
>;

export async function detectEmotionFromTextInput(
  input: DetectEmotionFromTextInputInput
): Promise<DetectEmotionFromTextInputOutput> {
  return detectEmotionFromTextInputFlow(input);
}

const detectEmotionFromTextInputPrompt = ai.definePrompt({
  name: 'detectEmotionFromTextInputPrompt',
  input: {schema: DetectEmotionFromTextInputInputSchema},
  output: {schema: DetectEmotionFromTextInputOutputSchema},
  prompt: `Determine the emotion expressed in the following text. The emotion must be one of: Happy, Sad, Anxious, Angry, Calm, Excited. Return ONLY the emotion as a string. 

Text: {{{text}}}`,
});

const detectEmotionFromTextInputFlow = ai.defineFlow(
  {
    name: 'detectEmotionFromTextInputFlow',
    inputSchema: DetectEmotionFromTextInputInputSchema,
    outputSchema: DetectEmotionFromTextInputOutputSchema,
  },
  async input => {
    const {output} = await detectEmotionFromTextInputPrompt(input);
    return output!;
  }
);
