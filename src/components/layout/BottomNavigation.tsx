import { Home, Calendar, Plus, BarChart3, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TabId = 'hoje' | 'planejamento' | 'registrar' | 'estatisticas' | 'perfil';

interface BottomNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs = [
  { id: 'hoje' as TabId, label: 'Hoje', icon: Home },
  { id: 'planejamento' as TabId, label: 'Planejar', icon: Calendar },
  { id: 'registrar' as TabId, label: 'Registrar', icon: Plus, isMain: true },
  { id: 'estatisticas' as TabId, label: 'Stats', icon: BarChart3 },
  { id: 'perfil' as TabId, label: 'Perfil', icon: User },
];

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          if (tab.isMain) {
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="flex flex-col items-center justify-center -mt-6"
              >
                <div className={cn(
                  "h-14 w-14 rounded-full flex items-center justify-center shadow-warm transition-all duration-200",
                  "gradient-warm text-primary-foreground",
                  "active:scale-95"
                )}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground mt-1">
                  {tab.label}
                </span>
              </button>
            );
          }
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-2 px-3 rounded-xl transition-all duration-200",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground",
                "active:scale-95"
              )}
            >
              <Icon className={cn(
                "h-5 w-5 transition-transform duration-200",
                isActive && "scale-110"
              )} />
              <span className={cn(
                "text-[10px] font-medium mt-1 transition-colors",
                isActive && "text-primary"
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
