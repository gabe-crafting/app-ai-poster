'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, Plus, X } from 'lucide-react';
import { SettingsPanel } from '@/components/SettingsPanel';
import { PostInput } from '@/components/PostInput';
import { ImprovementOption } from '@/lib/types';
import { UserButton, useAuth, useUser } from '@clerk/nextjs';
import { useAction, useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Doc, Id } from '../../convex/_generated/dataModel';
import { ResponseCard } from '@/components/ResponseCard';
import { useWhisperTranscription } from '@/hooks/useWhisperTranscription';

export default function AppPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reiteratingId, setReiteratingId] = useState<string | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  
  // Load conversations from database
  const conversations = useQuery(api.conversations.listForUser);
  
  // Load posts for selected conversation
  const dbPosts = useQuery(
    api.posts.listForConversation,
    selectedConversationId ? { conversationId: selectedConversationId as Id<'conversations'> } : "skip"
  );
  
  const messages = useMemo(() => {
    if (!dbPosts) return [];
    return dbPosts.map((post) => ({
      id: post.id,
      content: post.content,
      type: post.type as 'user' | 'ai',
    }));
  }, [dbPosts]);
  
  // Auto-select first conversation if available and none selected
  useEffect(() => {
    if (conversations && conversations.length > 0 && !selectedConversationId) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [conversations, selectedConversationId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const updateSidebarState = () => setIsSidebarOpen(mediaQuery.matches);
    updateSidebarState();
    mediaQuery.addEventListener('change', updateSidebarState);
    return () => mediaQuery.removeEventListener('change', updateSidebarState);
  }, []);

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
  const migrateOrphanedPosts = useMutation(api.posts.migrateUserOrphanedPosts);
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const userDisplayName =
    user?.fullName ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress ||
    'Account';
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    // Fire-and-forget; errors are non-fatal to local UI
    ensureDefaults({}).catch(() => {});
    // Try to migrate orphaned posts on mount (fire and forget)
    migrateOrphanedPosts({}).catch(() => {
      // Ignore errors - migration might not be needed
    });
  }, [ensureDefaults, migrateOrphanedPosts, isLoaded, isSignedIn]);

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
  
  // Conversation mutations
  const createConversation = useMutation(api.conversations.create);
  const deleteConversation = useMutation(api.conversations.remove);
  const updateConversationTitle = useMutation(api.conversations.updateTitleFromFirstMessage);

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
    if (!text.trim() || !selectedConversationId) return;
    const enabledOptions = improvementOptions.filter((opt) => opt.enabled);
    setReiteratingId(id);
    try {
      const result = await generatePost({
        text,
        agent: selectedAgent,
        language: selectedLanguage,
        limitPost,
        characterLimit: limitPost ? characterLimit : undefined,
        improvementOptions: enabledOptions.map((opt) => ({
          title: opt.title,
          instruction: opt.instruction,
        })),
      });
      return result.content;
    } catch {
      return 'Error generating response.';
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

  const handleNewConversation = async () => {
    try {
      const conversationId = await createConversation({});
      setSelectedConversationId(conversationId as string);
      setMessage('');
    } catch (err) {
      console.error('Error creating conversation:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      const userMessage = message.trim();
      
      // Create conversation if none selected
      let conversationId = selectedConversationId;
      if (!conversationId) {
        try {
          conversationId = (await createConversation({})) as string;
          setSelectedConversationId(conversationId);
        } catch (err) {
          console.error('Error creating conversation:', err);
          return;
        }
      }

      const enabledOptions = improvementOptions.filter((opt) => opt.enabled);

      setIsLoading(true);
      try {
        // Save user message to database
        await createPost({
          content: userMessage,
          type: 'user',
          conversationId: conversationId as Id<'conversations'>,
        });
        
        // Update conversation title from first message
        if (conversations && conversations.find(c => c.id === conversationId)?.title === "New Conversation") {
          updateConversationTitle({ id: conversationId as Id<'conversations'>, firstMessage: userMessage }).catch(() => {});
        }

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
          conversationId: conversationId as Id<'conversations'>,
        });
      } catch (err) {
        console.error('Error creating post:', err);
        // Try to save error message
        try {
          await createPost({
            content: 'Error generating response.',
            type: 'ai',
            conversationId: conversationId as Id<'conversations'>,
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
  
  const handleDeleteConversation = async (id: string) => {
    if (window.confirm('Delete this conversation? All messages will be lost.')) {
      try {
        await deleteConversation({ id: id as Id<'conversations'> });
        if (selectedConversationId === id) {
          // Select another conversation or clear selection
          if (conversations && conversations.length > 1) {
            const otherConv = conversations.find(c => c.id !== id);
            if (otherConv) {
              setSelectedConversationId(otherConv.id);
            } else {
              setSelectedConversationId(null);
            }
          } else {
            setSelectedConversationId(null);
          }
        }
      } catch (err) {
        console.error('Error deleting conversation:', err);
      }
    }
  };

  const sidebarContent = (
    <div className="flex h-full w-full flex-col bg-background">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Sidebar Header */}
        <div className="border-b p-2">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={handleNewConversation}
          >
            <Plus className="h-4 w-4" />
            New Conversation
          </Button>
        </div>

        {/* Conversation History */}
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {conversations && conversations.length > 0 ? (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`group relative cursor-pointer rounded-md p-2 transition-colors ${
                  selectedConversationId === conv.id
                    ? 'border border-primary/20 bg-primary/10'
                    : 'hover:bg-muted'
                }`}
                onClick={() => {
                  setSelectedConversationId(conv.id);
                  if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    setIsSidebarOpen(false);
                  }
                }}
              >
                <div className="pr-8">
                  <div className="text-sm font-medium truncate">{conv.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(conv.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteConversation(conv.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">
              No conversations yet
            </div>
          )}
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
      <div className="border-t bg-background p-3 sticky bottom-0">
        <div className="flex items-center gap-3">
          <UserButton />
          <div className="flex-1 text-sm font-medium truncate">{userDisplayName}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-full bg-background transition-transform duration-300 ease-in-out overflow-hidden md:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
        onTouchStart={(e) => {
          if (typeof window !== 'undefined' && window.innerWidth < 768 && isSidebarOpen) {
            const touch = e.touches[0];
            setTouchStart({ x: touch.clientX, y: touch.clientY });
          }
        }}
        onTouchEnd={(e) => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) return;
          if (!touchStart || !isSidebarOpen) return;
          
          const touch = e.changedTouches[0];
          const deltaX = touch.clientX - touchStart.x;
          const deltaY = touch.clientY - touchStart.y;
          const absDeltaX = Math.abs(deltaX);
          const absDeltaY = Math.abs(deltaY);
          
          // Swipe left to close (only when sidebar is open)
          if (absDeltaX > absDeltaY && absDeltaX > 50 && deltaX < 0) {
            setIsSidebarOpen(false);
          }
          
          setTouchStart(null);
        }}
      >
        <div className="flex items-center justify-between border-b p-2 md:hidden">
          <h2 className="text-base font-semibold">Menu</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(false)}
            className="h-9 w-9"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        {sidebarContent}
      </div>
      <div
        className={`hidden h-full shrink-0 overflow-hidden transition-[width] duration-300 md:flex ${
          isSidebarOpen ? 'w-[260px] border-r bg-background' : 'w-0'
        }`}
      >
        <div
          className={`h-full w-[260px] ${
            isSidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {sidebarContent}
        </div>
      </div>

      {/* Main Post Area */}
      <div 
        className="flex-1 flex flex-col min-w-0 h-screen"
        onTouchStart={(e) => {
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            const touch = e.touches[0];
            setTouchStart({ x: touch.clientX, y: touch.clientY });
          }
        }}
        onTouchEnd={(e) => {
          if (typeof window !== 'undefined' && window.innerWidth >= 768) return;
          if (!touchStart) return;
          
          const touch = e.changedTouches[0];
          const deltaX = touch.clientX - touchStart.x;
          const deltaY = touch.clientY - touchStart.y;
          const absDeltaX = Math.abs(deltaX);
          const absDeltaY = Math.abs(deltaY);
          
          // Only trigger if horizontal swipe is more significant than vertical
          if (absDeltaX > absDeltaY && absDeltaX > 50) {
            if (deltaX > 0 && !isSidebarOpen) {
              // Swipe right - open sidebar
              setIsSidebarOpen(true);
            } else if (deltaX < 0 && isSidebarOpen) {
              // Swipe left - close sidebar
              setIsSidebarOpen(false);
            }
          }
          
          setTouchStart(null);
        }}
      >
        {/* Top Bar with Menu Toggle */}
        <div className="bg-background p-2 flex items-center gap-2 shrink-0">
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
        </div>

        {/* Posts Area */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          <div className="max-w-3xl mx-auto">
            {!selectedConversationId ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a conversation or create a new one to get started</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Let&apos;s create a post...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) =>
                  msg.type === 'user' ? (
                    <div
                      key={msg.id}
                      className="group relative p-4 border-2 border-primary/30 rounded-md bg-primary/5 whitespace-pre-wrap hover:bg-primary/10 transition-colors"
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                        onClick={() => deleteMessage(msg.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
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

