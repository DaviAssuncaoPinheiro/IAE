import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import { useDemo } from '@/lib/store';

/** Liga o aviso do estado da demonstração ao Sonner (biblioteca de toast usada pelo Untitled UI). */
export function ToastBridge() {
  const { toast: t } = useDemo();
  const { pathname } = useLocation();
  useEffect(() => {
    toast.dismiss();
  }, [pathname]);
  useEffect(() => {
    if (t) toast(t.texto, { id: t.id });
  }, [t]);
  return (
    <Toaster
      position="bottom-right"
      duration={3200}
      toastOptions={{ className: '!rounded-2xl !bg-primary-solid !text-white !border-0 !shadow-lg !font-body !text-sm !font-semibold' }}
    />
  );
}
