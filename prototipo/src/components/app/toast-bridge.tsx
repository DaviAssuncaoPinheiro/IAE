import { useEffect } from 'react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { useDemo } from '@/lib/store';

/** Liga o toast do estado da demonstração ao Sonner (componente de toast do shadcn/ui). */
export function ToastBridge() {
  const { toast: t } = useDemo();
  useEffect(() => {
    if (t) toast.success(t.texto, { id: t.id });
  }, [t]);
  return <Toaster position="bottom-center" duration={3200} />;
}
