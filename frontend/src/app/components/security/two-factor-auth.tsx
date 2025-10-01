import { Smartphone, Shield, Plus, Settings } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

export const TwoFactorAuth = () => {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Smartphone className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Two-Factor Authentication</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Authenticator App</div>
            <div className="text-sm text-muted-foreground">Google Authenticator, Authy, or similar</div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-security-safe text-security-safe-foreground">
              Active
            </Badge>
            <Switch checked />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">SMS Backup</div>
            <div className="text-sm text-muted-foreground">Phone number ending in ••••1234</div>
          </div>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Manage
          </Button>
        </div>

        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Recovery Codes</div>
            <div className="text-sm text-muted-foreground">8 codes remaining</div>
          </div>
          <Button variant="outline" size="sm">
            View Codes
          </Button>
        </div>
      </div>
    </Card>
  );
};