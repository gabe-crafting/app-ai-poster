'use client';

import { Button } from '@/components/ui/button';
import { LogIn, UserPlus, Sparkles, Zap, Shield } from 'lucide-react';
import { SignInButton, SignUpButton } from '@clerk/nextjs';
import landingContent from '@/content/landing.json';

export default function LandingPage() {
  const iconComponents = {
    Sparkles,
    Zap,
    Shield,
  } as const;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">{landingContent.brand.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <SignInButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="outline" size="sm" className="gap-2">
                <LogIn className="h-3.5 w-3.5" />
                {landingContent.auth.signIn}
              </Button>
            </SignInButton>
            <SignUpButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="default" size="sm" className="gap-2">
                <UserPlus className="h-3.5 w-3.5" />
                {landingContent.auth.signUp}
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
              {landingContent.hero.title}
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {landingContent.hero.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 pt-4">
            <SignUpButton mode="redirect" forceRedirectUrl="/app">
              <Button size="lg" className="gap-2">
                {landingContent.hero.primaryCta}
                <Zap className="h-4 w-4" />
              </Button>
            </SignUpButton>
            <SignInButton mode="redirect" forceRedirectUrl="/app">
              <Button variant="outline" size="lg" className="gap-2">
                {landingContent.hero.secondaryCta}
                <LogIn className="h-4 w-4" />
              </Button>
            </SignInButton>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto mt-24 grid md:grid-cols-3 gap-8">
          {landingContent.features.map((feature, index) => {
            const IconComponent = iconComponents[feature.icon as keyof typeof iconComponents] ?? Sparkles;
            return (
              <div key={feature.title + index} className="space-y-3 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
                  <IconComponent className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
