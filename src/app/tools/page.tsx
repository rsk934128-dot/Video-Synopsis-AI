import { ImageGenerator } from '@/components/features/image-generator';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Film } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';

export default function ToolsPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="flex items-center">
          <h1 className="font-headline text-lg font-semibold md:text-2xl">
            Tools
          </h1>
        </div>
        <main className="grid flex-1 items-start gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2">
              <ImageGenerator />
          </div>
          <div className="grid auto-rows-max items-start gap-4 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Film className="h-6 w-6 text-primary" />
                  AI Slide Video Maker
                </CardTitle>
                <CardDescription>
                  <p>Create a short video from a topic and images. This tool helps you generate a script and organize it into slides.</p>
                  <Link href="/tools/video-maker" className="text-primary font-semibold hover:underline mt-2 inline-block">
                    Open Video Maker
                  </Link>
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </main>
      </div>
    </DashboardLayout>
  );
}
