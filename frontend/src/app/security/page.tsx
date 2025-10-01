import { SecurityHeader } from "../components/security/security-header"
import { PasswordSecurity } from "../components/security/password-security"
import { TwoFactorAuth } from "../components/security/two-factor-auth"
import { RecentActivity } from "../components/security/recent-activity"
import { PrivacySettings } from "../components/security/privacy-settings"
export default function SecurityPage() {
  return (
    <div className="space-y-8">
      <SecurityHeader securityScore={85} />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <PasswordSecurity />
          <TwoFactorAuth />
        </div>
        <div className="space-y-6">
          <RecentActivity />
          <PrivacySettings />
        </div>
      </div>
    </div>
  );
}