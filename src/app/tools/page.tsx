import { ImageGenerator } from '@/components/features/image-generator';

export default function ToolsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center">
        <h1 className="font-headline text-lg font-semibold md:text-2xl">
          Image Generator
        </h1>
      </div>
      <main className="flex flex-1 flex-col gap-4">
        <ImageGenerator />
      </main>
    </div>
  );
}
