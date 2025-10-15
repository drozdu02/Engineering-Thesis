'use client';

import { useState, useEffect } from "react";
import api from "../api/lib/api";
import { User } from "../api/lib/types";
import ForestockSidebarComponent from "../components/forestock-sidebar-component";
import MainContentSecurity from "../components/security/main-content-security";

export default function ManageAccount() {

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
  return (
    <ForestockSidebarComponent>
      <MainContentSecurity/>
    </ForestockSidebarComponent>
  );
}
