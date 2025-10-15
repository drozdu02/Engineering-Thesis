'use client';

import { useRouter } from 'next/navigation';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '../api/constants';
import { useState, useEffect } from 'react';
import api from '../api/lib/api';
import { User } from '../api/lib/types';
import ForestockSidebarComponent from '../components/forestock-sidebar-component';
import MainContent from '../components/forecast/forecast-main-content';

export default function Forecast() {
    const router = useRouter();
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
        <MainContent/>
      </ForestockSidebarComponent>
    );
  }
