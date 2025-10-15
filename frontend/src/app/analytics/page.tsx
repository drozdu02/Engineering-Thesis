'use client';

import { useEffect, useState } from "react";
import api from "../api/lib/api";
import { User } from "../api/lib/types";
import ForestockSidebarComponent from "../components/forestock-sidebar-component";
import MainContentAnalytics from "../components/analytics/main-content-analytics";
export default function Analytics() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      const checkAuth = async () => {
        try {
          const response = await api.post('/api/user/token/refresh/');
          setUser(response.data);
        } catch (error) {
          console.error('Auth check failed:', error);
        } finally {
          setLoading(false);
        }
      };

      checkAuth();
    }, []);

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Ładowanie...</p>
          </div>
        </div>
      );
    }


  return (
    <ForestockSidebarComponent>
      <MainContentAnalytics/>
    </ForestockSidebarComponent>
  );
}
