import { LayoutDashboard, BookOpen, History, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TabId = 'resumo' | 'diario' | 'historico' | 'perfil';

interface BottomNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs = [
  { id: 'resumo' as TabId, label: 'Resumo', icon: LayoutDashboard },
  { id: 'diario' as TabId, label: 'Diário', icon: BookOpen, isMain: true },
  { id: 'historico' as TabId, label: 'Histórico', icon: History },
  { id: 'perfil' as TabId, label: 'Perfil', icon: User },
];

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border safe-area-bottom"
      role="navigation"
      aria-label="Menu principal"
    >
      <div className="flex items-end justify-around h-20 max-w-lg mx-auto px-4">
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          // Diário (central item) - RF-11, RF-12
          if (tab.isMain) {
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "flex flex-col items-center justify-center -mt-4 transition-transform duration-200",
                  "min-w-[72px] min-h-[72px]", // RF-14: Touch target
                  "active:scale-95"
                )}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className={cn(
                  "h-14 w-14 rounded-full flex items-center justify-center transition-all duration-200",
                  "gradient-warm text-primary-foreground shadow-warm",
                  isActive && "ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
                )}>
                  <Icon className="h-6 w-6" strokeWidth={2} />
                </div>
                <span className={cn(
                  "text-[11px] font-semibold mt-1.5 transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {tab.label}
                </span>
              </button>
            );
          }
          
          // Other menu items - RF-13, RF-14, RF-15
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center transition-all duration-200",
                "min-w-[64px] min-h-[56px] py-2 px-3", // RF-14: Touch target (min 48x48)
                "rounded-xl",
                "active:scale-95"
              )}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon 
                className={cn(
                  "h-5 w-5 transition-all duration-200",
                  isActive 
                    ? "text-primary scale-110" 
                    : "text-muted-foreground"
                )} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={cn(
                "text-[10px] font-medium mt-1 transition-colors duration-200",
                isActive 
                  ? "text-primary font-semibold" 
                  : "text-muted-foreground"
              )}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
