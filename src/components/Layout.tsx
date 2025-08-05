import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Home,
  Calendar,
  Heart,
  MessageCircle,
  User,
  LogOut,
  Settings,
  FileText,
  Wifi,
  WifiOff,
  Users,
  BarChart3,
  Clock,
  CheckSquare,
  UserPlus,
  Shield
} from "lucide-react";
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore, useUserStore } from '@/store';
import { useNetworkStatus } from '@/store';
import { Badge } from '@/components/ui/badge';
import { NotificationCenter } from './NotificationSystem';
import { useAuth } from '@/contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isOnline = useNetworkStatus();
  const { logout, user } = useAuth();

  const {
    sidebarOpen,
    setSidebarOpen,
  } = useAppStore();

  const userType = user?.type || 'servidor';

  const getMenuItems = () => {
    const baseItems = [
      { icon: Home, label: 'Dashboard', path: `/app/dashboard/${userType}` },
    ];

    switch (userType) {
      case 'servidor':
        return [
          ...baseItems,
          { icon: Calendar, label: 'Meus Agendamentos', path: '/app/agendamentos' },
          { icon: Heart, label: 'Termômetro', path: '/app/termometro' },
          { icon: MessageCircle, label: 'Chat Viva', path: '/app/chat-viva' },
        ];

      case 'psicologo':
      case 'medico':
        return [
          ...baseItems,
          { icon: Users, label: 'Pacientes', path: '/app/pacientes' },
          // { icon: FileText, label: 'Prontuários', path: '/app/prontuarios' },
          { icon: Calendar, label: 'Agendamentos', path: '/app/agendamentos' },
          { icon: BarChart3, label: 'Relatórios', path: '/app/relatorios' },
          { icon: Settings, label: 'Configurações', path: '/app/configuracoes' },
        ];

      case 'admin':
        return [
          ...baseItems,
          { icon: Users, label: 'Usuários', path: '/app/usuarios' },
          { icon: Users, label: 'Pacientes', path: '/app/pacientes' },
          { icon: Shield, label: 'Sistema', path: '/app/sistema' },
          { icon: BarChart3, label: 'Relatórios', path: '/app/relatorios' },
          { icon: Calendar, label: 'Agendamentos', path: '/app/agendamentos' },
          { icon: MessageCircle, label: 'Chat Viva', path: '/app/chat-viva' },
          { icon: Settings, label: 'Configurações', path: '/app/configuracoes' },
        ];

      default:
        return baseItems;
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getUserTypeName = () => {
    switch (userType) {
      case 'servidor': return 'Servidor';
      case 'psicologo': return 'Psicólogo';
      case 'medico': return 'Médico';
      case 'admin': return 'Administrador';
      default: return 'Usuário';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/40 flex relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl"></div>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-white/95 via-purple-50/80 to-blue-50/80 backdrop-blur-xl border-r border-purple-200/50 shadow-2xl shadow-purple-500/10 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-all duration-500 ease-out lg:translate-x-0 lg:static lg:inset-0 relative overflow-hidden`}>

        {/* Sidebar decorative gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-transparent opacity-50"></div>

        <div className="flex items-center justify-between h-16 px-6 border-b border-gradient-to-r from-purple-200/40 to-blue-200/40 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-indigo-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
              <span className="text-white font-bold text-lg drop-shadow-sm">V+</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Viva+</span>
              <span className="text-xs text-slate-600 font-medium">{getUserTypeName()}</span>
            </div>
            {!isOnline && (
              <Badge variant="destructive" className="text-xs bg-gradient-to-r from-red-500 to-pink-500 border-0 shadow-md">
                Offline
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden hover:bg-purple-100/80 hover:text-purple-700 transition-all duration-200"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 relative z-10">
          {getMenuItems().map((item) => (
            <Button
              key={item.path}
              variant={location.pathname === item.path ? "default" : "ghost"}
              className={`w-full justify-start transition-all duration-300 group relative overflow-hidden ${location.pathname === item.path
                  ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 "
                  : "hover:bg-gradient-to-r hover:from-purple-100/80 hover:to-blue-100/80 hover:text-purple-700 hover:shadow-md hover:scale-[1.01] text-slate-700"
                }`}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
            >
              <item.icon className={`w-5 h-5 mr-3 transition-all duration-300 ${location.pathname === item.path ? "drop-shadow-sm" : "group-hover:scale-110"
                }`} />
              <span className="font-medium">{item.label}</span>
              {location.pathname === item.path && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              )}
            </Button>
          ))}
        </nav>

        <div className="p-4 border-t border-gradient-to-r from-purple-200/40 to-blue-200/40 relative z-10">
          {user && (
            <div className="mb-4 p-3 bg-gradient-to-r from-purple-50/80 to-blue-50/80 backdrop-blur-sm rounded-xl border border-purple-200/30 shadow-sm hover:shadow-md transition-all duration-300">
              <p className="text-sm font-semibold text-slate-800">{user.name}</p>
              <p className="text-xs text-slate-600">{user.email}</p>
            </div>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start mb-2 hover:bg-gradient-to-r hover:from-purple-100/80 hover:to-blue-100/80 hover:text-purple-700 hover:scale-[1.01] transition-all duration-300 text-slate-700 font-medium"
            onClick={() => {
              navigate('/app/perfil');
              setSidebarOpen(false);
            }}
          >
            <User className="w-5 h-5 mr-3" />
            Perfil
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 hover:scale-[1.01] transition-all duration-300 font-medium"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gradient-to-br from-black/60 via-purple-900/20 to-blue-900/20 backdrop-blur-sm z-40 lg:hidden transition-all duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 relative z-10">
        {/* Top Bar */}
        <div className="bg-white/80 backdrop-blur-xl shadow-lg shadow-purple-500/5 border-b border-purple-200/30 h-16 flex items-center justify-between px-6 relative overflow-hidden">
          {/* Top bar decorative gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-50"></div>

          <div className="flex items-center space-x-4 relative z-10">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden hover:bg-gradient-to-r hover:from-purple-100 hover:to-blue-100 hover:text-purple-700 transition-all duration-300"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>

            {/* Status de conectividade */}
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-slate-100/80 to-purple-100/80 backdrop-blur-sm border border-purple-200/30 shadow-sm">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-500 drop-shadow-sm" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500 drop-shadow-sm" />
              )}
              <span className="text-sm text-slate-700 font-medium hidden sm:inline">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4 relative z-10">
            <NotificationCenter />
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
