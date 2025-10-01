import { Key, Eye, EyeOff, Edit } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const PasswordSecurity = () => {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Key className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Password Settings</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Password Strength</div>
            <div className="text-sm text-muted-foreground">Last changed 2 months ago</div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-security-safe text-security-safe-foreground">
              Strong
            </Badge>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Change
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
          <div>
            <div className="font-medium">Password Requirements</div>
            <div className="text-sm text-muted-foreground">Minimum 12 characters, mixed case, numbers, symbols</div>
          </div>
          <Badge variant="secondary" className="bg-security-safe text-security-safe-foreground">
            Met
          </Badge>
        </div>
      </div>
    </Card>
  );
};