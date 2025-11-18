'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseWhisperTranscriptionOptions {
  onTranscription: (text: string) => void;
}

export function useWhisperTranscription({ onTranscription }: UseWhisperTranscriptionOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const cleanupStream = useCallback(() => {
    const tracks = mediaRecorderRef.current?.stream?.getTracks() ?? [];
    tracks.forEach((track) => track.stop());
  }, []);

  const handleTranscription = useCallback(
    async (blob: Blob) => {
      const formData = new FormData();
      formData.append('audio', blob, 'speech.webm');

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to transcribe audio');
      }

      const data = (await response.json()) as { text?: string };
      if (data.text) {
        onTranscription(data.text);
      }
    },
    [onTranscription]
  );

  const stopRecording = useCallback(() => {
    if (!mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording || isProcessing) return;
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      });

      mediaRecorder.addEventListener('stop', async () => {
        cleanupStream();
        mediaRecorderRef.current = null;
        setIsRecording(false);

        if (!chunksRef.current.length) return;

        setIsProcessing(true);
        try {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
          await handleTranscription(audioBlob);
        } catch (err) {
          console.error(err);
          setError('Unable to transcribe audio.');
        } finally {
          setIsProcessing(false);
          chunksRef.current = [];
        }
      });

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      setError('Microphone access denied.');
    }
  }, [cleanupStream, handleTranscription, isProcessing, isRecording]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      cleanupStream();
    };
  }, [cleanupStream]);

  return {
    isRecording,
    isProcessing,
    error,
    startRecording,
    stopRecording,
    resetError: () => setError(null),
  };
}


