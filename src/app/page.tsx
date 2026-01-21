'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BotMessageSquare, BrainCircuit, ListTree, Film, Sparkles, Youtube } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const banners = [
  {
    src: 'https://images.unsplash.com/photo-1696258686454-332924f18b3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw3fHxhJTIwYWJzdHJhY3QlMjBpbWFnZSUyMG9mJTIwYSUyMGJyYWluJTIwbGlnaHRpbmclMjB1cHxlbnwwfHx8fDE3MTc2MTE2NTZ8MA&ixlib=rb-4.0.3&q=80&w=1080',
    alt: 'Abstract image of a brain lighting up',
    'data-ai-hint': 'abstract brain technology',
  },
  {
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxkYXRhJTIwYW5hbHlzaXN8ZW58MHx8fHwxNzE4NzMxNTA5fDA&ixlib=rb-4.0.3&q=80&w=1080',
    alt: 'Graphs and charts on a screen',
    'data-ai-hint': 'data analysis charts',
  },
  {
    src: 'https://images.unsplash.com/photo-1591696205602-2f950c417cb9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHx5b3V0dWJlfGVufDB8fHx8MTcxODczMTU0NHww&ixlib=rb-4.0.3&q=80&w=1080',
    alt: 'YouTube logo on a phone screen',
    'data-ai-hint': 'youtube logo mobile',
  },
];


export default function LandingPage() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000); // Change image every 5 seconds
    return () => clearTimeout(timer);
  }, [currentIndex]);


  const features = [
    {
      icon: <Youtube className="h-8 w-8 text-primary" />,
      title: 'AI Video Summarizer',
      description: 'Paste any YouTube URL and get a concise, easy-to-read summary in seconds.',
    },
    {
      icon: <ListTree className="h-8 w-8 text-primary" />,
      title: 'Key Topics & Timestamps',
      description: 'Automatically identify key topics with timestamps so you can jump to the most important parts.',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-primary" />,
      title: 'Interactive AI Chat & Quiz',
      description: 'Ask questions about the video content and test your knowledge with an AI-generated quiz.',
    },
    {
      icon: <Film className="h-8 w-8 text-primary" />,
      title: 'AI-Powered Tools',
      description: 'Generate images from themes or create video scripts for your own content.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <BotMessageSquare className="h-6 w-6 mr-2 text-primary" />
            <span className="font-bold font-headline">Video Synopsis AI</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button asChild>
              <Link href="/summarizer">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Unlock Video Knowledge with AI
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Our platform uses advanced AI to summarize YouTube videos, identify key topics, and generate interactive quizzes. Learn faster and smarter.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/summarizer">
                      Summarize Your First Video
                    </Link>
                  </Button>
                </div>
              </div>
               <div className="relative mx-auto aspect-video overflow-hidden rounded-xl sm:w-full lg:order-last">
                {banners.map((banner, index) => (
                  <Image
                    key={index}
                    src={banner.src}
                    width="600"
                    height="400"
                    alt={banner.alt}
                    className={cn(
                      'absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out',
                      index === currentIndex ? 'opacity-100' : 'opacity-0'
                    )}
                    data-ai-hint={banner['data-ai-hint']}
                    priority={index === 0}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">Key Features</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need to Learn Faster</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From instant summaries to AI-powered tools, we provide a complete suite for video-based learning and content creation.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-4 mt-12">
              {features.map((feature, index) => (
                <div key={index} className="grid gap-1 text-center">
                    <div className="flex justify-center items-center mb-2">
                        {feature.icon}
                    </div>
                  <h3 className="text-lg font-bold font-headline">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Video Synopsis AI. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
