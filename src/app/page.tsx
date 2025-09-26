"use client";

import React, { useState, useTransition } from "react";
import {
  Angry,
  BrainCircuit,
  Frown,
  Laugh,
  Leaf,
  Loader2,
  Meh,
  Music,
  PartyPopper,
  Smile,
  Sparkles,
  ThumbsDown,
  TriangleAlert,
} from "lucide-react";
import { detectEmotionFromTextInput } from "@/ai/flows/detect-emotion-from-text-input";
import { detectEmotionFromFacialExpression } from "@/ai/flows/detect-emotion-from-facial-expression";
import { generateMusicForEmotion } from "@/ai/flows/generate-music-from-emotion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { FacialAnalysis } from "@/components/client/FacialAnalysis";
import { Logo } from "@/components/icons";

type Emotion = string | null;

const emotionStyles: {
  [key: string]: { icon: React.ElementType; color: string };
} = {
  happy: { icon: Laugh, color: "text-yellow-400" },
  sad: { icon: Frown, color: "text-blue-400" },
  angry: { icon: Angry, color: "text-red-500" },
  neutral: { icon: Meh, color: "text-gray-400" },
  surprised: { icon: Sparkles, color: "text-purple-400" },
  fearful: { icon: TriangleAlert, color: "text-indigo-400" },
  disgusted: { icon: ThumbsDown, color: "text-green-700" },
  anxious: { icon: BrainCircuit, color: "text-orange-400" },
  calm: { icon: Leaf, color: "text-green-400" },
  excited: { icon: PartyPopper, color: "text-pink-400" },
  default: { icon: Smile, color: "text-foreground" },
};

const getEmotionStyle = (emotion: Emotion) => {
  if (!emotion) return emotionStyles.default;
  return (
    emotionStyles[emotion.toLowerCase()] ||
    emotionStyles.default
  );
};

export default function Home() {
  const [emotion, setEmotion] = useState<Emotion>(null);
  const [musicUrl, setMusicUrl] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");
  const { toast } = useToast();

  const [isDetecting, startDetection] = useTransition();
  const [isGenerating, startGeneration] = useTransition();

  const handleTextSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    setMusicUrl(null);
    setEmotion(null);

    startDetection(async () => {
      try {
        const result = await detectEmotionFromTextInput({ text: textInput });
        if (result.emotion) {
          setEmotion(result.emotion);
        } else {
          toast({
            variant: "destructive",
            title: "Detection Failed",
            description: "Could not detect an emotion from the text.",
          });
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "An Error Occurred",
          description: "Failed to communicate with the AI model.",
        });
      }
    });
  };

  const handleFacialDetection = (photoDataUri: string) => {
    setMusicUrl(null);
    setEmotion(null);

    startDetection(async () => {
      try {
        const result = await detectEmotionFromFacialExpression({
          photoDataUri,
        });
        if (result.emotion) {
          setEmotion(result.emotion);
        } else {
          toast({
            variant: "destructive",
            title: "Detection Failed",
            description: "Could not detect an emotion from the image.",
          });
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "An Error Occurred",
          description: "Failed to analyze the facial expression.",
        });
      }
    });
  };

  const handleGenerateMusic = () => {
    if (!emotion) return;

    setMusicUrl(null);
    startGeneration(async () => {
      try {
        const result = await generateMusicForEmotion({ emotion });
        if (result.musicUrl) {
          setMusicUrl(result.musicUrl);
        } else {
          toast({
            variant: "destructive",
            title: "Generation Failed",
            description: "Could not generate music for the detected emotion.",
          });
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "An Error Occurred",
          description: "Failed to communicate with the music generation model.",
        });
      }
    });
  };

  const EmotionIcon = getEmotionStyle(emotion).icon;

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              TuneFlow
            </h1>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-start p-4 md:p-8">
        <div className="w-full max-w-xl space-y-6">
          <Card className="overflow-hidden shadow-lg">
            <CardHeader>
              <CardTitle>How are you feeling?</CardTitle>
              <CardDescription>
                Tell us your mood with text or your camera.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="text" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="text">From Text</TabsTrigger>
                  <TabsTrigger value="face">From Face</TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-4">
                  <form onSubmit={handleTextSubmit}>
                    <Textarea
                      placeholder="e.g., I'm so excited about my vacation next week!"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      rows={4}
                      className="resize-none"
                      disabled={isDetecting}
                    />
                    <Button
                      type="submit"
                      className="mt-4 w-full"
                      disabled={isDetecting || !textInput.trim()}
                    >
                      {isDetecting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Detect Emotion
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="face" className="mt-4">
                  <FacialAnalysis onDetect={handleFacialDetection} isDetecting={isDetecting} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {isDetecting && (
             <Card className="flex items-center justify-center p-8 shadow-lg">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-4 text-lg text-muted-foreground">Detecting emotion...</p>
             </Card>
          )}

          {emotion && !isDetecting && (
            <Card className="animate-in fade-in-50 slide-in-from-bottom-5 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <EmotionIcon
                    className={cn(
                      "h-8 w-8 transition-colors",
                      getEmotionStyle(emotion).color
                    )}
                  />
                  Detected Emotion
                </CardTitle>
                <CardDescription>
                  We've analyzed your input. Here's the emotion we detected.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold capitalize">{emotion}</p>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleGenerateMusic}
                  className="w-full"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Music className="mr-2 h-4 w-4" />
                  )}
                  Generate Tune
                </Button>
              </CardFooter>
            </Card>
          )}

           {isGenerating && (
             <Card className="flex items-center justify-center p-8 shadow-lg">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-4 text-lg text-muted-foreground">Generating your tune...</p>
             </Card>
          )}

          {musicUrl && !isGenerating && (
            <Card className="animate-in fade-in-50 slide-in-from-bottom-5 shadow-lg">
              <CardHeader>
                <CardTitle>Your Tune is Ready!</CardTitle>
                <CardDescription>
                  Listen to the music generated from your emotion.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <audio controls src={musicUrl} className="w-full">
                  Your browser does not support the audio element.
                </audio>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
