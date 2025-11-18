'use client';

import { useRef, useEffect, Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mic, MicOff, Send } from 'lucide-react';

interface PostInputProps {
  message: string;
  setMessage: Dispatch<SetStateAction<string>>;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading?: boolean;
  isVoiceProcessing?: boolean;
}

export function PostInput({
  message,
  setMessage,
  isRecording,
  onStartRecording,
  onStopRecording,
  onSubmit,
  isLoading = false,
  isVoiceProcessing = false,
}: PostInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  const handleMicToggle = () => {
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  return (
    <div className="border-t bg-background">
      <div className="max-w-3xl mx-auto p-4">
        <form onSubmit={onSubmit} className="relative">
          <div className="flex gap-2">
            {/* Text Input */}
            <div className="flex-1 relative min-w-0">
              <Textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Write your post..."
                className="min-h-[52px] max-h-[200px] resize-none pr-12 w-full whitespace-pre-wrap wrap-break-word"
                rows={1}
              />
            </div>

            {/* Send Button */}
            <div className="flex flex-col items-center gap-1 self-start">
              <Button
                type="submit"
                size="icon"
                disabled={!message.trim() || isLoading}
                className="h-[52px] w-[52px] shrink-0"
              >
                <Send className="h-5 w-5" />
              </Button>
              <span className="text-xs text-muted-foreground">
                {isLoading ? 'Sending' : 'Send'}
              </span>
            </div>

            {/* Microphone Button */}
            <div className="flex flex-col items-center gap-1 self-start">
              <Button
                type="button"
                size="icon"
                variant={isRecording ? 'destructive' : 'outline'}
                onClick={handleMicToggle}
                className={`h-[52px] w-[52px] shrink-0 relative ${
                  isRecording ? 'animate-pulse' : ''
                }`}
                disabled={isVoiceProcessing}
              >
                {isRecording ? (
                  <>
                    <div className="absolute inset-0 rounded-md bg-destructive/20 animate-ping" />
                    <MicOff className="h-5 w-5 relative z-10" />
                  </>
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </Button>
              {isRecording && (
                <span className="text-xs text-destructive font-medium animate-pulse">
                  Recording...
                </span>
              )}
              {!isRecording && isVoiceProcessing && (
                <span className="text-xs text-muted-foreground animate-pulse">
                  Transcribing...
                </span>
              )}
              {!isRecording && !isVoiceProcessing && (
                <span className="text-xs text-muted-foreground">
                  Voice
                </span>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

