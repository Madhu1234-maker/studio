"use client";

import React, { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface FacialAnalysisProps {
  onDetect: (photoDataUri: string) => void;
  isDetecting: boolean;
}

export function FacialAnalysis({ onDetect, isDetecting }: FacialAnalysisProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const startCamera = async () => {
    setError(null);
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      let message = "Could not access the camera. Please check permissions in your browser settings.";
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        message = "Camera access was denied. Please allow camera access to use this feature.";
      }
      setError(message);
      toast({
        variant: "destructive",
        title: "Camera Error",
        description: message,
      });
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;
    
    const aspectRatio = video.videoWidth / video.videoHeight;
    canvas.width = 640;
    canvas.height = 640 / aspectRatio;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUri = canvas.toDataURL("image/jpeg");
    
    onDetect(dataUri);
    stopCamera();
  };
  
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full overflow-hidden rounded-lg border bg-muted aspect-video">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cn("h-full w-full object-cover", { "hidden": !stream })}
        />
        {!stream && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <Camera className="h-12 w-12 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              {error || "Start your camera to begin facial analysis."}
            </p>
          </div>
        )}
      </div>

      {stream ? (
        <Button
          onClick={handleCapture}
          className="w-full"
          disabled={isDetecting}
        >
          {isDetecting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Capture & Analyze
        </Button>
      ) : (
        <Button onClick={startCamera} className="w-full" disabled={isDetecting}>
          Start Camera
        </Button>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
