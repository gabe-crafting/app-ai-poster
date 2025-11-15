'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, Plus, X, LogIn, UserPlus } from 'lucide-react';
import { SettingsPanel } from '@/components/SettingsPanel';
import { PostInput } from '@/components/PostInput';
import { ImprovementOption } from '@/lib/types';
import { defaultImprovementOptions } from '@/lib/defaultOptions';
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs';

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  // Settings state
  const [selectedAgent, setSelectedAgent] = useState('chatgpt');
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [limitPost, setLimitPost] = useState(false);
  const [characterLimit, setCharacterLimit] = useState(280);
  const [improvementOptions, setImprovementOptions] = useState<ImprovementOption[]>(
    defaultImprovementOptions
  );

  const updateOption = (id: string, updates: Partial<ImprovementOption>) => {
    setImprovementOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, ...updates } : opt))
    );
  };

  const addCustomOption = (title: string, instruction: string) => {
    const newOption: ImprovementOption = {
      id: `custom-${Date.now()}`,
      title,
      enabled: true,
      instruction,
    };
    setImprovementOptions((prev) => [...prev, newOption]);
  };

  const deleteOption = (id: string) => {
    setImprovementOptions((prev) => prev.filter((opt) => opt.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      const enabledOptions = improvementOptions.filter((opt) => opt.enabled);
      
      console.log('Sending post:', {
        text: message,
        settings: {
          agent: selectedAgent,
          language: selectedLanguage,
          limitPost,
          characterLimit: limitPost ? characterLimit : null,
          improvementOptions: enabledOptions.map((opt) => ({
            title: opt.title,
            instruction: opt.instruction,
          })),
        }
      });
      // TODO: Implement post sending logic with settings
      setMessage('');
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
          <SettingsPanel
            selectedAgent={selectedAgent}
            setSelectedAgent={setSelectedAgent}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            limitPost={limitPost}
            setLimitPost={setLimitPost}
            characterLimit={characterLimit}
            setCharacterLimit={setCharacterLimit}
            improvementOptions={improvementOptions}
            updateOption={updateOption}
            addCustomOption={addCustomOption}
            deleteOption={deleteOption}
          />
        </div>
      </div>

      {/* Main Post Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Menu Toggle */}
        <div className="border-b bg-background p-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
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
          <div className="flex items-center gap-2">
            <SignedOut>
              <SignInButton>
                <Button variant="outline" size="sm" className="gap-2">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button variant="default" size="sm" className="gap-2">
                  <UserPlus className="h-3.5 w-3.5" />
                  Sign Up
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </div>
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
        <PostInput
          message={message}
          setMessage={setMessage}
          isRecording={isRecording}
          setIsRecording={setIsRecording}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
