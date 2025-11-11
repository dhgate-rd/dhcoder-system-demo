import WorkerBottomNav from '@/components/worker/BottomNav';

export default function WorkerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <WorkerBottomNav />
    </>
  );
}
