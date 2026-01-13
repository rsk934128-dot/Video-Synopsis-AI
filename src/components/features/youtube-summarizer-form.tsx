'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { SummarizeYouTubeVideoOutput, summarizeYouTubeVideo } from '@/ai/flows/summarize-youtube-video';
import { answerVideoQuestions } from '@/ai/flows/answer-video-questions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Bot, User, CornerDownLeft, Loader2, Sparkles, Edit, Save, X, HelpCircle, ListTree, FileText, PlayCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Avatar, AvatarFallback } from '../ui/avatar';
import ReactPlayer from 'react-player/youtube';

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

const timeToSeconds = (time: string): number => {
  const parts = time.split(':').map(Number);
  if (parts.length === 3) { // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) { // MM:SS
    return parts[0] * 60 + parts[1];
  }
  return 0;
};

export function YouTubeSummarizerForm() {
  const [summaryResult, setSummaryResult] = useState<SummarizeYouTubeVideoOutput | null>(null);
  const [editedSummary, setEditedSummary] = useState<string>("");
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const { toast } = useToast();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<ReactPlayer>(null);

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
    setSummaryResult(null);
    setChatHistory([]);
    setIsEditingSummary(false);
    try {
      const result = await summarizeYouTubeVideo({ youtubeVideoLink: values.url });
      setSummaryResult(result);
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
    if (!summaryResult) return;

    const userMessage: ChatMessage = { role: 'user', content: values.message };
    setChatHistory(prev => [...prev, userMessage]);
    setIsChatting(true);
    chatForm.reset();

    try {
      const result = await answerVideoQuestions({
        videoSummary: summaryResult.summary,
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
    if (!summaryResult) return;
    const content = `
# YouTube Video Synopsis

## Summary
${summaryResult.summary}

## Key Topics
${summaryResult.keyTopics.map(topic => `### ${topic.title} (${topic.startTime})\n${topic.description}`).join('\n\n')}

## FAQs
${summaryResult.faqs.map(faq => `### ${faq.question}\n${faq.answer}`).join('\n\n')}
    `;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtube-summary.md';
    document.body.appendChild(a);
a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleSaveEdit = () => {
    if (summaryResult) {
      setSummaryResult({...summaryResult, summary: editedSummary});
    }
    setIsEditingSummary(false);
    toast({
      title: 'Success',
      description: 'Your changes have been saved.',
    });
  };

  const handleCancelEdit = () => {
    if (summaryResult) {
      setEditedSummary(summaryResult.summary);
    }
    setIsEditingSummary(false);
  };

  const handleSeek = (time: string) => {
    const seconds = timeToSeconds(time);
    playerRef.current?.seekTo(seconds, 'seconds');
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

      {summaryResult && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col gap-4">
            <div className='aspect-video rounded-lg overflow-hidden border'>
              <ReactPlayer
                ref={playerRef}
                url={form.getValues('url')}
                width="100%"
                height="100%"
                controls
              />
            </div>
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline">AI Chat</CardTitle>
                <CardDescription>Ask questions about the video content.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ScrollArea className="h-64 rounded-md border p-4" ref={chatContainerRef}>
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
          <Card className="flex flex-col">
            <Tabs defaultValue="summary" className="w-full h-full flex flex-col">
              <CardHeader className='flex flex-row items-center justify-between pb-2'>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="summary">
                    <FileText className="mr-2 h-4 w-4" /> Summary
                  </TabsTrigger>
                  <TabsTrigger value="topics">
                    <ListTree className="mr-2 h-4 w-4" /> Key Topics
                  </TabsTrigger>
                  <TabsTrigger value="faq">
                    <HelpCircle className="mr-2 h-4 w-4" /> FAQs
                  </TabsTrigger>
                </TabsList>
                <div className="flex items-center gap-1 ml-2">
                  <TooltipProvider>
                  {isEditingSummary ? (
                    <>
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
                    </>
                  ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setIsEditingSummary(true)} disabled={isEditingSummary}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit Summary</p>
                        </TooltipContent>
                      </Tooltip>
                  )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={downloadSummary} disabled={isEditingSummary}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Download</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
              </div>
              </CardHeader>
              <CardContent className="flex-1 pt-4">
                <ScrollArea className="h-[480px] pr-4">
                  <TabsContent value="summary">
                    {isEditingSummary ? (
                      <Textarea
                        value={editedSummary}
                        onChange={(e) => setEditedSummary(e.target.value)}
                        className="h-[460px] whitespace-pre-wrap leading-relaxed"
                      />
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{summaryResult.summary}</p>
                    )}
                  </TabsContent>
                  <TabsContent value="topics">
                    <Accordion type="single" collapsible className="w-full">
                      {summaryResult.keyTopics.map((topic, index) => (
                         <AccordionItem value={`item-${index}`} key={index}>
                           <AccordionTrigger>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); handleSeek(topic.startTime); }}>
                                <PlayCircle className="h-4 w-4" />
                              </Button>
                              <span>{topic.title} ({topic.startTime})</span>
                             </div>
                           </AccordionTrigger>
                           <AccordionContent className="whitespace-pre-wrap leading-relaxed pl-10">
                             {topic.description}
                           </AccordionContent>
                         </AccordionItem>
                      ))}
                    </Accordion>
                  </TabsContent>
                  <TabsContent value="faq">
                    <Accordion type="single" collapsible className="w-full">
                      {summaryResult.faqs.map((faq, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                          <AccordionTrigger>{faq.question}</AccordionTrigger>
                          <AccordionContent className="whitespace-pre-wrap leading-relaxed">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </TabsContent>
                </ScrollArea>
              </CardContent>
            </Tabs>
          </Card>

        </div>
      )}
    </div>
  );
}
