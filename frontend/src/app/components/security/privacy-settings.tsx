'use client';
import { Eye, UserX, Database, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "@/app/api/constants";
import api from "@/app/api/lib/api";
import { useRouter } from 'next/navigation';

export const PrivacySettings = () => {
  const router = useRouter();
  const handleDelete = async () => {
      try {
        const res = await api.delete('/api/user/delete/');
        if (res.status === 204 || res.status === 200){
          console.log("Account deleted successfuly.")
        }
      } catch (error) {
        console.error('Delete error:', error);
      } finally {
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN);

        document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';

        router.push('/register');
      }
    };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Eye className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Privacy & Data</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Profile Visibility</div>
            <div className="text-sm text-muted-foreground">Control who can see your profile information</div>
          </div>
          <Switch />
        </div>

        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Activity Status</div>
            <div className="text-sm text-muted-foreground">Show when you're active or recently active</div>
          </div>
          <Switch checked />
        </div>

        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Data Analytics</div>
            <div className="text-sm text-muted-foreground">Help improve our services with usage analytics</div>
          </div>
          <Switch checked />
        </div>

        <div className="border-t pt-4 mt-6">
          <div className="flex gap-3">
            <Button variant="outline" size="sm" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button variant="outline" size="sm" className="flex-1 text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={handleDelete}>
              <UserX className="h-4 w-4 mr-2" />
              Delete Account
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};