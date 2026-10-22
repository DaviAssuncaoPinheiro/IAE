import { useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { useDemo } from '@/lib/store';

/** Liga o aviso do estado da demonstração ao Sonner (biblioteca de toast usada pelo Untitled UI). */
export function ToastBridge() {
  const { toast: t } = useDemo();
  useEffect(() => {
    if (t) toast(t.texto, { id: t.id });
  }, [t]);
  return (
    <Toaster
      position="bottom-center"
      duration={3200}
      toastOptions={{ className: '!rounded-2xl !bg-primary-solid !text-white !border-0 !shadow-lg !font-body !text-sm !font-semibold' }}
    />
  );
}
