'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarHeader,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { BarChart3 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MarketStatus from "./market-status";
import { navigationItems } from "@/app/api/lib/types";
import api from "../api/lib/api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../api/constants";
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";

interface ForestockSidebarComponentProps{
  children : React.ReactNode;
}

export default function ForestockSidebarComponent({ children } : ForestockSidebarComponentProps) {
  const pathname = usePathname();
  const router = useRouter();

    const handleLogout = async () => {
      try {
        await api.post('/api/user/logout/');
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN);

        document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';

        router.push('/login');
      }
    };


  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-blue-50">
        <Sidebar className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
          <SidebarHeader className="border-b border-slate-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Link href="/home-page">
                  <BarChart3 className="w-6 h-6 text-white" />
                </Link>
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">Forestock</h2>
                <p className="text-xs text-slate-500">Financial Analytics Platform</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 rounded-xl mb-1 group ${
                          pathname === item.url ? 'bg-blue-50 text-blue-700 shadow-sm' : ''
                        }`}
                      >
                        <Link
                          href={item.url}
                          className="flex items-center gap-3 px-4 py-3"
                          aria-current={pathname === item.url ? 'page' : undefined}
                        >
                          <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <MarketStatus/>
          </SidebarContent>
          <Button
          onClick={handleLogout}
          className="ml-2 mr-2 mb-2 bg-blue-600 hover:bg-blue-700">Log out</Button>


        </Sidebar>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold text-slate-900">Forestock</h1>
            </div>
          </header>
          <div className="flex-1 overflow-auto bg-gradient-to-br from-slate-50 to-blue-50">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

