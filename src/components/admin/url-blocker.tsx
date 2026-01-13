'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Trash2 } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
});

const initialBlockedUrls = [
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://www.youtube.com/watch?v=some-other-video',
];

export function UrlBlocker() {
  const [blockedUrls, setBlockedUrls] = useState(initialBlockedUrls);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: '' },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!blockedUrls.includes(values.url)) {
      setBlockedUrls([...blockedUrls, values.url]);
    }
    form.reset();
  }

  function removeUrl(urlToRemove: string) {
    setBlockedUrls(blockedUrls.filter(url => url !== urlToRemove));
  }

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
          <FormField
            control={form.control}
            name="url"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input placeholder="Enter a YouTube URL to block" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit">Block URL</Button>
        </form>
      </Form>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Blocked URL</TableHead>
              <TableHead className="w-[100px] text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {blockedUrls.map((url) => (
              <TableRow key={url}>
                <TableCell className="font-medium truncate max-w-sm">{url}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => removeUrl(url)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Remove URL</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
