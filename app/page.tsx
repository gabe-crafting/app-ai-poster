'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogIn, UserPlus, Sparkles, Zap, Shield } from 'lucide-react';
import { SignInButton, SignUpButton, useAuth } from '@clerk/nextjs';

export default function LandingPage() {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.push('/app');
    }
  }, [isSignedIn, router]);

  // Show nothing while checking or redirecting
  if (isSignedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Poster AI</h1>
          </div>
          <div className="flex items-center gap-2">
            <SignInButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="outline" size="sm" className="gap-2">
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="default" size="sm" className="gap-2">
                <UserPlus className="h-3.5 w-3.5" />
                Sign Up
              </Button>
            </SignUpButton>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold tracking-tight">
              Transform Your Ideas Into Perfect Social Media Posts
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Poster AI uses advanced AI to help you create, improve, and optimize your social media content with just a few clicks.
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 pt-4">
            <SignUpButton mode="redirect" forceRedirectUrl="/app">
              <Button size="lg" className="gap-2">
                Get Started
                <Zap className="h-4 w-4" />
              </Button>
            </SignUpButton>
            <SignInButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="outline" size="lg" className="gap-2">
                Sign In
                <LogIn className="h-4 w-4" />
              </Button>
            </SignInButton>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto mt-24 grid md:grid-cols-3 gap-8">
          <div className="space-y-3 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold">AI-Powered</h3>
            <p className="text-muted-foreground">
              Leverage cutting-edge AI to generate and refine your content with intelligent suggestions.
            </p>
          </div>

          <div className="space-y-3 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold">Lightning Fast</h3>
            <p className="text-muted-foreground">
              Create and edit posts in seconds, not minutes. Get your content ready to publish instantly.
            </p>
          </div>

          <div className="space-y-3 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold">Customizable</h3>
            <p className="text-muted-foreground">
              Tailor your content with multiple AI agents, languages, and improvement options.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
