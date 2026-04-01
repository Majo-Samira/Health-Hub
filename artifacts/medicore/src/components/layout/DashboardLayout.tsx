import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, Users, Calendar, 
  FileText, CreditCard, Activity, LogOut, 
  Menu, X, HeartPulse, UserCircle
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

interface NavItem {
  title: string;
  href: string;
  icon: ReactNode;
}

const roleNavMap: Record<string, NavItem[]> = {
  admin: [
    { title: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard size={20} /> },
    { title: "Receptionists", href: "/admin/receptionists", icon: <UserCircle size={20} /> },
    { title: "Doctors", href: "/admin/doctors", icon: <Activity size={20} /> },
    { title: "Patients", href: "/admin/patients", icon: <Users size={20} /> },
    { title: "Appointments", href: "/admin/appointments", icon: <Calendar size={20} /> },
    { title: "Prescriptions", href: "/admin/prescriptions", icon: <FileText size={20} /> },
    { title: "Billing", href: "/admin/billing", icon: <CreditCard size={20} /> },
    { title: "Reports", href: "/admin/reports", icon: <FileText size={20} /> },
    { title: "Contact Messages", href: "/admin/contact", icon: <FileText size={20} /> },
  ],
  doctor: [
    { title: "Dashboard", href: "/doctor/dashboard", icon: <LayoutDashboard size={20} /> },
    { title: "Appointments", href: "/doctor/appointments", icon: <Calendar size={20} /> },
    { title: "Prescriptions", href: "/doctor/prescriptions", icon: <FileText size={20} /> },
    { title: "Billing", href: "/doctor/billing", icon: <CreditCard size={20} /> },
    { title: "Profile", href: "/doctor/profile", icon: <UserCircle size={20} /> },
  ],
  receptionist: [
    { title: "Dashboard", href: "/receptionist/dashboard", icon: <LayoutDashboard size={20} /> },
    { title: "Patients", href: "/receptionist/patients", icon: <Users size={20} /> },
    { title: "Appointments", href: "/receptionist/appointments", icon: <Calendar size={20} /> },
    { title: "Billing", href: "/receptionist/billing", icon: <CreditCard size={20} /> },
  ],
  patient: [
    { title: "Dashboard", href: "/patient/dashboard", icon: <LayoutDashboard size={20} /> },
    { title: "Book Appointment", href: "/patient/appointments/new", icon: <Calendar size={20} /> },
    { title: "My Appointments", href: "/patient/appointments", icon: <FileText size={20} /> },
    { title: "Prescriptions", href: "/patient/prescriptions", icon: <FileText size={20} /> },
    { title: "My Bills", href: "/patient/billing", icon: <CreditCard size={20} /> },
    { title: "Profile", href: "/patient/profile", icon: <UserCircle size={20} /> },
  ]
};

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  if (!user) {
    window.location.href = "/login";
    return null;
  }

  const navItems = roleNavMap[user.role] || [];

  const toggleMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  return (
    <div className="min-h-screen bg-muted/40 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2">
          <HeartPulse className="text-white" size={24} />
          <span className="font-display font-bold text-xl">MediCore</span>
        </div>
        <button onClick={toggleMenu} className="p-2">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "bg-sidebar text-sidebar-foreground w-64 flex-shrink-0 flex-col transition-transform duration-300 ease-in-out fixed inset-y-0 z-50 md:relative md:translate-x-0",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 hidden md:flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl">
            <HeartPulse className="text-white" size={28} />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">MediCore</span>
        </div>

        <div className="px-6 py-4 border-b border-sidebar-border/50">
          <p className="text-xs text-sidebar-foreground/60 font-semibold uppercase tracking-wider mb-1">Logged in as</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center font-bold text-lg">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div>
              <p className="font-medium truncate leading-tight">{user.firstName} {user.lastName}</p>
              <p className="text-sm text-sidebar-foreground/70 capitalize">{user.role}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                <span className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-md shadow-black/10" 
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-white"
                )}>
                  <div className={cn("transition-transform duration-200", isActive ? "scale-110" : "group-hover:scale-110")}>
                    {item.icon}
                  </div>
                  {item.title}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <button 
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-3 text-sidebar-foreground/80 hover:bg-red-500/20 hover:text-red-100 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col h-screen">
        <header className="bg-card border-b px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <h2 className="text-xl font-display font-semibold text-foreground capitalize">
            {location.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline-block">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </header>
        <div className="p-4 md:p-8 flex-1 w-full max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
