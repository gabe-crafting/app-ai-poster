'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mic, MicOff, Menu, Plus, X, Send } from 'lucide-react';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [message, setMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  const handleMicToggle = () => {
    setIsRecording(!isRecording);
    // TODO: Implement actual voice recording logic
    if (!isRecording) {
      console.log('Start recording...');
    } else {
      console.log('Stop recording...');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      console.log('Sending message:', message);
      // TODO: Implement message sending logic
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Sidebar - ChatGPT Style */}
      <div
        className={`${
          isSidebarOpen ? 'w-[260px]' : 'w-0'
        } transition-all duration-300 ease-in-out overflow-hidden border-r bg-background shrink-0`}
      >
        <div className="flex flex-col h-full w-[260px]">
          {/* Sidebar Header */}
          <div className="p-2 border-b">
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => {
                console.log('New chat');
                // TODO: Implement new chat logic
              }}
            >
              <Plus className="h-4 w-4" />
              New chat
            </Button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-2">
            {/* Chat history will be populated here */}
          </div>

          {/* Sidebar Footer */}
          <div className="p-2 border-t">
            <div className="text-xs text-muted-foreground px-3 py-2">
              User Settings
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Menu Toggle */}
        <div className="border-b bg-background p-2 flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="h-10 w-10"
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
          <h1 className="text-lg font-semibold">ChatGPT</h1>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto">
            {/* Messages will go here */}
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Start a conversation...</p>
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t bg-background">
          <div className="max-w-3xl mx-auto p-4">
            <form onSubmit={handleSubmit} className="relative">
              <div className="flex gap-2">
                {/* Text Input */}
                <div className="flex-1 relative min-w-0">
                  <Textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Message ChatGPT..."
                    className="min-h-[52px] max-h-[200px] resize-none pr-12 w-full whitespace-pre-wrap wrap-break-word"
                    rows={1}
                  />
                </div>

                {/* Send Button */}
                <div className="flex flex-col items-center gap-1 self-start">
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!message.trim()}
                    className="h-[52px] w-[52px] shrink-0"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    Send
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
                  {!isRecording && (
                    <span className="text-xs text-muted-foreground">
                      Voice
                    </span>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
