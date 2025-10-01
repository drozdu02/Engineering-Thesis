import { Shield, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";

interface SecurityHeaderProps {
  securityScore: number;
}

export const SecurityHeader = ({ securityScore }: SecurityHeaderProps) => {
  const getSecurityStatus = (score: number) => {
    if (score >= 80) return { status: "Strong", color: "security-safe", icon: CheckCircle2 };
    if (score >= 60) return { status: "Good", color: "security-warning", icon: AlertTriangle };
    return { status: "Needs Attention", color: "security-danger", icon: AlertTriangle };
  };

  const { status, color, icon: Icon } = getSecurityStatus(securityScore);

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Account Security</h1>
      </div>

      <Card className="p-6 bg-gradient-to-r from-card to-accent/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-2">Security Status</h2>
            <p className="text-muted-foreground">
              Your account security is currently rated as <span className={`font-semibold text-${color}`}>{status}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Icon className={`h-6 w-6 text-${color}`} />
            <div className="text-right">
              <div className={`text-2xl font-bold text-${color}`}>{securityScore}%</div>
              <div className="text-sm text-muted-foreground">Security Score</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};