'use client';

interface Props {
  text?: string;
}

export default function LoadingSpinner({ text = 'Loading...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-500 border-t-transparent" />
      <p className="mt-4 text-sm text-zinc-500">{text}</p>
    </div>
  );
}
