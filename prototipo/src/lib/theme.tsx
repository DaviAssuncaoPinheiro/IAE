import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Tema = 'light' | 'dark';
const CHAVE = 'agentlab-tema';

function inicial(): Tema {
  try {
    const salvo = window.localStorage.getItem(CHAVE);
    if (salvo === 'dark' || salvo === 'light') return salvo;
  } catch {
    /* armazenamento indisponível */
  }
  return 'light'; // tema claro por padrão
}

const Ctx = createContext<{ theme: Tema; setTheme: (t: Tema) => void; alternar: () => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Tema>(inicial);
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.toggle('dark-mode', theme === 'dark');
    raiz.style.colorScheme = theme;
    try { window.localStorage.setItem(CHAVE, theme); } catch { /* ignora */ }
  }, [theme]);
  const setTheme = useCallback((t: Tema) => setThemeState(t), []);
  const alternar = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), []);
  return <Ctx.Provider value={{ theme, setTheme, alternar }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTheme fora do ThemeProvider');
  return c;
}
