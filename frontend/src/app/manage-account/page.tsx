'use client';
import SidebarComponentSecurity from "../components/security/sidebar-component-security";
import { useState, useEffect } from "react";
import api from "../api/lib/api";
import { User } from "../api/lib/types";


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
    <SidebarComponentSecurity/>

  );
}
