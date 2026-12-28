/**
 * (app) route group layout — authenticated shell with mobile navigation.
 */
import BottomNav from '@/components/ui/BottomNav';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <BottomNav />
    </>
  );
}