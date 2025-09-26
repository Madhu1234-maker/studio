'use server';
/**
 * @fileOverview Detects emotion from a facial expression using the device's camera.
 *
 * - detectEmotionFromFacialExpression - A function that handles the emotion detection process from facial expressions.
 * - DetectEmotionFromFacialExpressionInput - The input type for the detectEmotionFromFacialExpression function.
 * - DetectEmotionFromFacialExpressionOutput - The return type for the detectEmotionFromFacialExpression function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectEmotionFromFacialExpressionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectEmotionFromFacialExpressionInput = z.infer<typeof DetectEmotionFromFacialExpressionInputSchema>;

const DetectEmotionFromFacialExpressionOutputSchema = z.object({
  emotion: z.string().describe('The detected emotion from the facial expression. Possible values: Happy, Sad, Angry, Neutral, Surprised, Fearful, Disgusted'),
});
export type DetectEmotionFromFacialExpressionOutput = z.infer<typeof DetectEmotionFromFacialExpressionOutputSchema>;

export async function detectEmotionFromFacialExpression(input: DetectEmotionFromFacialExpressionInput): Promise<DetectEmotionFromFacialExpressionOutput> {
  return detectEmotionFromFacialExpressionFlow(input);
}

const detectEmotionFromFacialExpressionPrompt = ai.definePrompt({
  name: 'detectEmotionFromFacialExpressionPrompt',
  input: {schema: DetectEmotionFromFacialExpressionInputSchema},
  output: {schema: DetectEmotionFromFacialExpressionOutputSchema},
  prompt: `Analyze the facial expression in the image and determine the emotion expressed.  The emotion MUST be one of the following values: Happy, Sad, Angry, Neutral, Surprised, Fearful, Disgusted.

   Image: {{media url=photoDataUri}}`,
});

const detectEmotionFromFacialExpressionFlow = ai.defineFlow(
  {
    name: 'detectEmotionFromFacialExpressionFlow',
    inputSchema: DetectEmotionFromFacialExpressionInputSchema,
    outputSchema: DetectEmotionFromFacialExpressionOutputSchema,
  },
  async input => {
    const {output} = await detectEmotionFromFacialExpressionPrompt(input);
    return output!;
  }
);
