'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { generateImageFromVideoTheme } from '@/ai/flows/generate-image-from-video-theme';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Sparkles } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const formSchema = z.object({
  theme: z.string().min(3, { message: 'Theme must be at least 3 characters long.' }),
});

export function ImageGenerator() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const placeholder = PlaceHolderImages.find(p => p.id === 'ai-generated-image');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { theme: '' },
  });

  const handleGenerate = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setImageUrl(null);
    try {
      const result = await generateImageFromVideoTheme({ videoTheme: values.theme });
      setImageUrl(result.imageUrl);
    } catch (error: any) {
      console.error('Error generating image:', error);
      let description = 'Failed to generate the image. Please try again.';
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
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Image Generator
        </CardTitle>
        <CardDescription>Describe a theme or concept, and let AI create a unique image for you.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleGenerate)} className="flex w-full items-start gap-2">
            <FormField
              control={form.control}
              name="theme"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input placeholder="e.g., 'A futuristic cityscape at sunset'" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate'
              )}
            </Button>
          </form>
        </Form>
        <div className="flex justify-center items-center rounded-lg border bg-card p-8 shadow-sm min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p>Creating your image... this may take a moment.</p>
            </div>
          ) : (
            <Image
              src={imageUrl || placeholder?.imageUrl || '/placeholder.svg'}
              alt={form.getValues('theme') || 'AI generated image'}
              width={512}
              height={512}
              className="rounded-lg object-cover"
              data-ai-hint={placeholder?.imageHint || 'abstract art'}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
