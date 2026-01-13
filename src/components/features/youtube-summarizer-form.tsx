'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { summarizeYouTubeVideo } from '@/ai/flows/summarize-youtube-video';
import { answerVideoQuestions } from '@/ai/flows/answer-video-questions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Bot, User, CornerDownLeft, Loader2, Sparkles, Edit, Save, X } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Textarea } from '../ui/textarea';

const formSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid YouTube URL.' }),
});

const chatSchema = z.object({
  message: z.string().min(1, { message: 'Message cannot be empty.' }),
});

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export function YouTubeSummarizerForm() {
  const [summary, setSummary] = useState<string | null>(null);
  const [editedSummary, setEditedSummary] = useState<string>("");
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const { toast } = useToast();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: '' },
  });

  const chatForm = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: { message: '' },
  });

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSummarize = async (values: z.infer<typeof formSchema>) => {
    setIsLoadingSummary(true);
    setSummary(null);
    setChatHistory([]);
    setIsEditingSummary(false);
    try {
      const result = await summarizeYouTubeVideo({ youtubeVideoLink: values.url });
      setSummary(result.summary);
      setEditedSummary(result.summary);
      setChatHistory([
        { role: 'assistant', content: "I've summarized the video for you. Feel free to ask any questions about it!" },
      ]);
    } catch (error) {
      console.error('Error summarizing video:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to summarize the video. Please check the URL and try again.',
      });
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleChatSubmit = async (values: z.infer<typeof chatSchema>) => {
    if (!summary) return;

    const userMessage: ChatMessage = { role: 'user', content: values.message };
    setChatHistory(prev => [...prev, userMessage]);
    setIsChatting(true);
    chatForm.reset();

    try {
      const result = await answerVideoQuestions({
        videoSummary: summary,
        question: values.message,
      });
      const assistantMessage: ChatMessage = { role: 'assistant', content: result.answer };
      setChatHistory(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error in chat:', error);
      const errorMessage: ChatMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsChatting(false);
    }
  };

  const downloadSummary = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtube-summary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleSaveEdit = () => {
    setSummary(editedSummary);
    setIsEditingSummary(false);
    toast({
      title: 'Success',
      description: 'Your changes have been saved.',
    });
  };

  const handleCancelEdit = () => {
    if (summary) {
      setEditedSummary(summary);
    }
    setIsEditingSummary(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Video Summarizer
          </CardTitle>
          <CardDescription>Paste a YouTube URL below to generate a summary and start a conversation with our AI assistant.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSummarize)} className="flex w-full items-start gap-2">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input placeholder="https://www.youtube.com/watch?v=..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoadingSummary}>
                {isLoadingSummary ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Summarizing...
                  </>
                ) : (
                  'Summarize'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoadingSummary && (
        <div className="flex items-center justify-center rounded-lg border bg-card p-8 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-4 text-lg">Analyzing video and generating summary...</p>
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
          <Card className="flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-headline">Video Summary</CardTitle>
              <div className="flex items-center gap-1">
                {isEditingSummary ? (
                  <>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Button variant="ghost" size="icon" onClick={handleSaveEdit}>
                            <Save className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Save Changes</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={handleCancelEdit}>
                            <X className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Cancel</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </>
                ) : (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setIsEditingSummary(true)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit Summary</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={downloadSummary} disabled={isEditingSummary}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Download Summary</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ScrollArea className="h-[480px] pr-4">
                {isEditingSummary ? (
                   <Textarea
                    value={editedSummary}
                    onChange={(e) => setEditedSummary(e.target.value)}
                    className="h-[460px] whitespace-pre-wrap leading-relaxed"
                  />
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{summary}</p>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="font-headline">AI Chat</CardTitle>
              <CardDescription>Ask questions about the video content.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <ScrollArea className="h-96 rounded-md border p-4" ref={chatContainerRef}>
                <div className="space-y-4">
                  {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                      {msg.role === 'assistant' && <Avatar className="h-8 w-8"><AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback></Avatar>}
                      <div className={`rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p>{msg.content}</p>
                      </div>
                      {msg.role === 'user' && <Avatar className="h-8 w-8"><AvatarFallback><User className="h-5 w-5"/></AvatarFallback></Avatar>}
                    </div>
                  ))}
                   {isChatting && (
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback></Avatar>
                      <div className="rounded-lg p-3 text-sm bg-muted flex items-center">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <Form {...chatForm}>
                <form onSubmit={chatForm.handleSubmit(handleChatSubmit)} className="flex w-full items-center gap-2">
                  <FormField
                    control={chatForm.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Ask a question..." {...field} disabled={isChatting} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="icon" disabled={isChatting}>
                    <CornerDownLeft className="h-4 w-4" />
                  </Button>
                </form>
              </Form>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}

    