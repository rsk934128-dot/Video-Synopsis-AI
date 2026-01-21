'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { generateSlideVideoScript, type GenerateSlideVideoScriptOutput } from '@/ai/flows/generate-slide-video-script';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Upload, Video } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

const formSchema = z.object({
  topic: z.string().min(5, { message: 'Topic must be at least 5 characters long.' }),
  durationInSeconds: z.coerce.number().min(10).max(180),
  audience: z.string().min(3, { message: 'Audience must be at least 3 characters.' }),
});

export function SlideVideoMaker() {
  const [script, setScript] = useState<GenerateSlideVideoScriptOutput | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: 'The 5 steps of growing rice',
      durationInSeconds: 60,
      audience: 'farmers in Bangladesh'
    },
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      const imageUrls = files.map(file => URL.createObjectURL(file));
      setImages(prevImages => [...prevImages, ...imageUrls]);
    }
  };

  const handleGenerate = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setScript(null);
    try {
      const result = await generateSlideVideoScript(values);
      setScript(result);
    } catch (error: any) {
      console.error('Error generating script:', error);
      let description = 'Failed to generate the script. Please try again.';
      if (error.message && error.message.includes('429')) {
        description = 'API rate limit exceeded. Please check your plan and billing details, then try again later.';
      }
      toast({
        variant: 'destructive',
        title: 'Error',
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              Video Script Details
            </CardTitle>
            <CardDescription>Provide a topic and some images to generate a video script.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="image-upload" className="mb-2 block">Upload Images</Label>
              <div className="flex items-center justify-center w-full">
                <label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                    <p className="mb-1 text-sm text-muted-foreground">Click to upload or drag and drop</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, WEBP</p>
                  </div>
                  <Input id="image-upload" type="file" className="hidden" multiple onChange={handleImageUpload} accept="image/*" />
                </label>
              </div>
              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {images.map((src, index) => (
                    <div key={index} className="relative aspect-square">
                      <Image src={src} alt={`Uploaded image ${index + 1}`} fill objectFit="cover" className="rounded-md" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Video Topic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 'A guide to growing rice'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="durationInSeconds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Desired Duration (seconds)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="audience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 'students', 'farmers'" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Script...
                    </>
                  ) : (
                    'Generate Script'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="min-h-full">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <Video className="h-6 w-6 text-primary" />
                Generated Script & Slides
            </CardTitle>
            <CardDescription>Review the generated slides. The final video will be created from these.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex justify-center items-center rounded-lg border bg-card p-8 shadow-sm min-h-[400px]">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p>Generating your video script...</p>
                </div>
              </div>
            )}
            {script && script.slides.length > 0 && (
              <Carousel className="w-full">
                <CarouselContent>
                  {script.slides.map((slide, index) => (
                    <CarouselItem key={index}>
                      <div className="p-1">
                        <Card>
                          <CardContent className="relative flex aspect-video items-center justify-center p-6 rounded-lg overflow-hidden">
                            {images[index % images.length] && (
                              <Image
                                src={images[index % images.length]}
                                alt={`Background for slide ${index + 1}`}
                                fill
                                objectFit="cover"
                                className="brightness-50"
                              />
                            )}
                            <div className="relative z-10 text-center text-white p-4 bg-black/50 rounded-lg">
                                <h3 className="text-2xl font-bold font-headline">{slide.title}</h3>
                                <p className="mt-2 text-lg">{slide.text}</p>
                                <p className="text-sm text-gray-300 mt-4">({slide.durationSec} seconds)</p>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            )}
            {!isLoading && !script && (
                 <div className="flex flex-col justify-center items-center rounded-lg border-2 border-dashed bg-card p-8 shadow-sm min-h-[400px] text-center">
                    <Video className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Your generated video slides will appear here.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
