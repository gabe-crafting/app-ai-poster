'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, Plus, X } from 'lucide-react';
import { SettingsPanel } from '@/components/SettingsPanel';
import { PostInput } from '@/components/PostInput';
import { ImprovementOption } from '@/lib/types';
import { UserButton, useAuth } from '@clerk/nextjs';
import { useAction, useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Doc, Id } from '../../convex/_generated/dataModel';
import { ResponseCard } from '@/components/ResponseCard';
import { useWhisperTranscription } from '@/hooks/useWhisperTranscription';

export default function AppPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reiteratingId, setReiteratingId] = useState<string | null>(null);
  
  // Load posts from database
  const dbPosts = useQuery(api.posts.listForUser);
  const messages = useMemo(() => {
    if (!dbPosts) return [];
    return dbPosts.map((post) => ({
      id: post.id,
      content: post.content,
      type: post.type as 'user' | 'ai',
    }));
  }, [dbPosts]);

  // Settings state
  const [selectedAgent, setSelectedAgent] = useState('chatgpt');
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [limitPost, setLimitPost] = useState(false);
  const [characterLimit, setCharacterLimit] = useState(280);
  // Load options from server
  const serverOptions = useQuery(api.improvementOptions.listForUser);
  const improvementOptions = useMemo<ImprovementOption[]>(() => {
    const list = serverOptions ?? [];
    return list.map((o: Doc<'improvementOptions'>) => ({
      id: o._id as string,
      title: o.title,
      enabled: o.enabled,
      instruction: o.instruction,
    }));
  }, [serverOptions]);

  // Call server to ensure defaults exist for current user
  const ensureDefaults = useMutation(api.improvementOptions.ensureDefaultsForUser);
  const { isLoaded, isSignedIn } = useAuth();
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    // Fire-and-forget; errors are non-fatal to local UI
    ensureDefaults({}).catch(() => {});
  }, [ensureDefaults, isLoaded, isSignedIn]);

  // Mutations
  const setEnabledMutation = useMutation(api.improvementOptions.setEnabled);
  const updateMutation = useMutation(api.improvementOptions.update);
  const deleteMutation = useMutation(api.improvementOptions.remove);
  const addCustomMutation = useMutation(api.improvementOptions.addCustom);
  const generatePost = useAction(api.ai.generatePost);
  
  // Post mutations
  const createPost = useMutation(api.posts.create);
  const updatePost = useMutation(api.posts.update);
  const deletePost = useMutation(api.posts.remove);

  const updateOption = (id: string, updates: Partial<ImprovementOption>) => {
    if (typeof updates.enabled === 'boolean' && Object.keys(updates).length === 1) {
      setEnabledMutation({ id: id as Id<'improvementOptions'>, enabled: updates.enabled }).catch(() => {});
      return;
    }
    if (updates.title !== undefined && updates.instruction !== undefined) {
      updateMutation({
        id: id as Id<'improvementOptions'>,
        title: updates.title,
        instruction: updates.instruction,
      }).catch(() => {});
    }
  };

  const addCustomOption = (title: string, instruction: string) => {
    addCustomMutation({ title, instruction }).catch(() => {});
  };

  const deleteOption = (id: string) => {
    deleteMutation({ id: id as Id<'improvementOptions'> }).catch(() => {});
  };

  const deleteMessage = (id: string) => {
    deletePost({ id: id as Id<'posts'> }).catch(() => {});
  };

  const updateMessage = (id: string, content: string) => {
    updatePost({ id: id as Id<'posts'>, content }).catch(() => {});
  };

  const reiterateResponse = async (id: string, text: string) => {
    if (!text.trim()) return;
    const enabledOptions = improvementOptions.filter((opt) => opt.enabled);
    setReiteratingId(id);
    try {
      const result = await generatePost({
        text,
        agent: 'chatgpt',
        language: selectedLanguage,
        limitPost,
        characterLimit: limitPost ? characterLimit : undefined,
        improvementOptions: enabledOptions.map((opt) => ({
          title: opt.title,
          instruction: opt.instruction,
        })),
      });
      updateMessage(id, result.content);
      return result.content;
    } catch {
      updateMessage(id, 'Error generating response.');
      return;
    } finally {
      setReiteratingId(null);
    }
  };

  const {
    isRecording,
    isProcessing: isVoiceProcessing,
    startRecording,
    stopRecording,
  } = useWhisperTranscription({
    onTranscription: (text) => setMessage(text),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      const userMessage = message.trim();

      const enabledOptions = improvementOptions.filter((opt) => opt.enabled);

      setIsLoading(true);
      try {
        // Save user message to database
        await createPost({
          content: userMessage,
          type: 'user',
        });

        const result = await generatePost({
          text: userMessage,
          agent: selectedAgent,
          language: selectedLanguage,
          limitPost,
          characterLimit: limitPost ? characterLimit : undefined,
          improvementOptions: enabledOptions.map((opt) => ({
            title: opt.title,
            instruction: opt.instruction,
          })),
        });
        
        // Save AI response to database
        await createPost({
          content: result.content,
          type: 'ai',
        });
      } catch (err) {
        console.error('Error creating post:', err);
        // Try to save error message
        try {
          await createPost({
            content: 'Error generating response.',
            type: 'ai',
          });
        } catch {
          // Ignore error saving error message
        }
      } finally {
        setMessage('');
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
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
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        {/* Top Bar with Menu Toggle */}
        <div className="border-b bg-background p-2 flex items-center justify-between gap-2 shrink-0">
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
            <UserButton />
          </div>
        </div>

        {/* Posts Area */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Let&apos;s create a post...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) =>
                  msg.type === 'user' ? (
                    <div
                      key={msg.id}
                      className="p-4 border-2 border-primary/30 rounded-md bg-primary/5 whitespace-pre-wrap"
                    >
                      {msg.content}
                    </div>
                  ) : (
                    <ResponseCard
                      key={msg.id}
                      response={msg}
                      onDelete={deleteMessage}
                      onUpdate={updateMessage}
                      onReiterate={reiterateResponse}
                      isReiterating={reiteratingId === msg.id}
                    />
                  )
                )}
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <PostInput
          message={message}
          setMessage={setMessage}
          isRecording={isRecording}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          isVoiceProcessing={isVoiceProcessing}
        />
      </div>
    </div>
  );
}

