'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Mic, MicOff, Menu, Plus, X, Send } from 'lucide-react';
import US from 'country-flag-icons/react/3x2/US';
import RO from 'country-flag-icons/react/3x2/RO';
import DE from 'country-flag-icons/react/3x2/DE';
import FR from 'country-flag-icons/react/3x2/FR';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [message, setMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Settings state
  const [selectedAgent, setSelectedAgent] = useState('chatgpt');
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [correctSpelling, setCorrectSpelling] = useState(true);
  const [improveLanguage, setImproveLanguage] = useState(false);
  const [limitPost, setLimitPost] = useState(false);
  const [characterLimit, setCharacterLimit] = useState(280);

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
      console.log('Sending post:', {
        text: message,
        settings: {
          agent: selectedAgent,
          language: selectedLanguage,
          correctSpelling,
          improveLanguage,
          limitPost,
          characterLimit: limitPost ? characterLimit : null,
        }
      });
      // TODO: Implement post sending logic with settings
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
      {/* Left Sidebar - Poster AI Style */}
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
                console.log('New post');
                // TODO: Implement new post logic
              }}
            >
              <Plus className="h-4 w-4" />
              New post
            </Button>
          </div>

          {/* Post History */}
          <div className="flex-1 overflow-y-auto p-2">
            {/* Post history will be populated here */}
          </div>

          {/* Settings Panel */}
          <div className="p-3 border-t space-y-4">
            <div className="text-sm font-semibold">Settings</div>
            
            {/* AI Agent Selector */}
            <div className="space-y-2">
              <Label htmlFor="agent-select" className="text-xs">
                Select Agent
              </Label>
              <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                <SelectTrigger id="agent-select" className="h-9 w-full">
                  <SelectValue placeholder="Select AI" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grok">Grok</SelectItem>
                  <SelectItem value="chatgpt">ChatGPT</SelectItem>
                  <SelectItem value="deepseek">DeepSeek</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Language Selector */}
            <div className="space-y-2">
              <Label htmlFor="language-select" className="text-xs">
                Preferred Language
              </Label>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger id="language-select" className="h-9 w-full">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      {selectedLanguage === 'english' && (
                        <>
                          <US className="w-4 h-3" />
                          <span>English</span>
                        </>
                      )}
                      {selectedLanguage === 'romanian' && (
                        <>
                          <RO className="w-4 h-3" />
                          <span>Romanian</span>
                        </>
                      )}
                      {selectedLanguage === 'german' && (
                        <>
                          <DE className="w-4 h-3" />
                          <span>German</span>
                        </>
                      )}
                      {selectedLanguage === 'french' && (
                        <>
                          <FR className="w-4 h-3" />
                          <span>French</span>
                        </>
                      )}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">
                    <div className="flex items-center gap-2">
                      <US className="w-4 h-3" />
                      <span>English</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="romanian">
                    <div className="flex items-center gap-2">
                      <RO className="w-4 h-3" />
                      <span>Romanian</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="german">
                    <div className="flex items-center gap-2">
                      <DE className="w-4 h-3" />
                      <span>German</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="french">
                    <div className="flex items-center gap-2">
                      <FR className="w-4 h-3" />
                      <span>French</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Improvement Options */}
            <div className="space-y-3">
              <div className="text-sm font-semibold">Improvement Options</div>
              
              {/* Correct Spelling */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="correct-spelling"
                  checked={correctSpelling}
                  onCheckedChange={(checked) => setCorrectSpelling(checked as boolean)}
                />
                <Label
                  htmlFor="correct-spelling"
                  className="text-sm font-normal cursor-pointer"
                >
                  Correct spelling mistakes
                </Label>
              </div>

              {/* Improve Language */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="improve-language"
                  checked={improveLanguage}
                  onCheckedChange={(checked) => setImproveLanguage(checked as boolean)}
                />
                <Label
                  htmlFor="improve-language"
                  className="text-sm font-normal cursor-pointer"
                >
                  Improve language of the post
                </Label>
              </div>

              {/* Limit Post */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="limit-post"
                    checked={limitPost}
                    onCheckedChange={(checked) => setLimitPost(checked as boolean)}
                  />
                  <Label
                    htmlFor="limit-post"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Limit post
                  </Label>
                </div>
                {limitPost && (
                  <div className="ml-6 space-y-1">
                    <Label htmlFor="char-limit" className="text-xs text-muted-foreground">
                      Character limit
                    </Label>
                    <Input
                      id="char-limit"
                      type="number"
                      value={characterLimit}
                      onChange={(e) => setCharacterLimit(Number(e.target.value))}
                      className="h-8"
                      min={1}
                      max={10000}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Post Area */}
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
          <h1 className="text-lg font-semibold">Poster AI</h1>
        </div>

        {/* Posts Area */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto">
            {/* Posts will go here */}
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Let&apos;s create a post...</p>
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
