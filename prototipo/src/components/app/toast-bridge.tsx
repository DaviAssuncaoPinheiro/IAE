import { Toaster } from 'sonner';

/** Toaster do Sonner (biblioteca de toast usada pelo Untitled UI). Use useSessao().aviso(texto). */
export function ToastBridge() {
  return (
    <Toaster
      position="bottom-center"
      duration={3200}
      toastOptions={{ className: '!rounded-2xl !bg-primary-solid !text-white !border-0 !shadow-lg !font-body !text-sm !font-semibold' }}
    />
  );
}
