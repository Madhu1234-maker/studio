'use server';
/**
 * @fileOverview Generates music based on the detected emotion.
 *
 * - generateMusicForEmotion - A function that handles the music generation process based on emotion.
 * - GenerateMusicForEmotionInput - The input type for the generateMusicForEmotion function.
 * - GenerateMusicForEmotionOutput - The return type for the generateMusicForEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateMusicForEmotionInputSchema = z.object({
  emotion: z.string().describe('The emotion to generate music for.'),
});
export type GenerateMusicForEmotionInput = z.infer<typeof GenerateMusicForEmotionInputSchema>;

const GenerateMusicForEmotionOutputSchema = z.object({
  musicUrl: z.string().describe('The URL of the generated music.'),
});
export type GenerateMusicForEmotionOutput = z.infer<typeof GenerateMusicForEmotionOutputSchema>;

export async function generateMusicForEmotion(input: GenerateMusicForEmotionInput): Promise<GenerateMusicForEmotionOutput> {
  return generateMusicForEmotionFlow(input);
}

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const generateMusicForEmotionFlow = ai.defineFlow(
  {
    name: 'generateMusicForEmotionFlow',
    inputSchema: GenerateMusicForEmotionInputSchema,
    outputSchema: GenerateMusicForEmotionOutputSchema,
  },
  async input => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: `Generate a short, instrumental musical piece that captures the feeling of ${input.emotion}. The music should be suitable as a background track. Do not include any speech or vocals.`,
    });

    if (!media || !media.url) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      musicUrl: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);
