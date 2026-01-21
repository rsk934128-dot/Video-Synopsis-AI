import { YouTubeSummarizerForm } from '@/components/features/youtube-summarizer-form';
import { DashboardLayout } from '@/components/layout/dashboard-layout';

export default function SummarizerPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="flex items-center">
          <h1 className="font-headline text-lg font-semibold md:text-2xl">
            Summarizer
          </h1>
        </div>
        <main className="flex flex-1 flex-col gap-4">
          <YouTubeSummarizerForm />
        </main>
      </div>
    </DashboardLayout>
  );
}
