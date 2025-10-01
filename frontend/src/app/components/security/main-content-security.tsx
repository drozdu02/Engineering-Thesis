'use client';
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { User, Settings, Shield, Mail, Eye, EyeOff, KeyRound } from "lucide-react";
import api from "@/app/api/lib/api";
import SecurityPage from "@/app/security/page";

interface ChangePassword {
  old_password: string;
  new_password: string;
}

interface ChangeEmail {
  old_email: string;
  new_email: string;
}

interface ChangeUsername {
  old_username: string;
  new_username: string;
}

export default function MainContentSecurity() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "preferences">("profile");

  const [profileData, setProfileData] = useState({
    username: "",
    newUsername: "",
    email: "",
    newEmail: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await api.get("/api/user/update/");
        setProfileData(prev => ({
          ...prev,
          username: res.data.username,
          email: res.data.email,
        }));
      } catch (err) {
        toast.error("Could not fetch user data.");
      }
    }
    fetchUser();
  }, []);

  const handleUsernameUpdate = async () => {
    if (!profileData.username || !profileData.newUsername) {
      toast.error("Both current and new username are required.");
      return;
    }
    try {
      await api.patch("/api/user/change-username/", {
        old_username: profileData.username,
        new_username: profileData.newUsername,
      } as ChangeUsername);
      toast.success("Username has been updated.");
      setProfileData(prev => ({ ...prev, username: profileData.newUsername, newUsername: "" }));
    } catch (error: any) {
      toast.error(
        error.response?.data?.new_username?.[0] ||
        error.response?.data?.old_username?.[0] ||
        "Could not update username."
      );
    }
  };

  const handleEmailUpdate = async () => {
    if (!profileData.email || !profileData.newEmail) {
      toast.error("Both current and new email are required.");
      return;
    }
    try {
      await api.patch("/api/user/change-email/", {
        old_email: profileData.email,
        new_email: profileData.newEmail,
      } as ChangeEmail);
      toast.success("Email has been updated.");
      setProfileData(prev => ({ ...prev, email: profileData.newEmail, newEmail: "" }));
    } catch (error: any) {
      toast.error(
        error.response?.data?.new_email?.[0] ||
        error.response?.data?.old_email?.[0] ||
        "Could not update email."
      );
    }
  };

  const handlePasswordChange = async () => {
    if (!profileData.currentPassword || !profileData.newPassword) {
      toast.error("All password fields must be filled.");
      return;
    }
    if (profileData.newPassword !== profileData.confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    try {
      await api.patch("/api/user/change-password/", {
        old_password: profileData.currentPassword,
        new_password: profileData.newPassword,
      } as ChangePassword);
      toast.success("Password has been changed.");
      setProfileData(prev => ({ ...prev, currentPassword: "", newPassword: "", confirmPassword: "" }));
    } catch (error: any) {
      toast.error(
        error.response?.data?.old_password?.[0] ||
        error.response?.data?.new_password?.[0] ||
        "Could not update password."
      );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-soft">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <User className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Account Settings</h1>
              <p className="text-sm text-muted-foreground">Manage your account preferences and security</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <nav className="space-y-3">
                  {[
                    { name: "profile", icon: User, label: "Profile" },
                    { name: "security", icon: Shield, label: "Security" },
                    { name: "preferences", icon: Settings, label: "Preferences" },
                  ].map(tab => (
                    <div
                      key={tab.name}
                      onClick={() => setActiveTab(tab.name as typeof activeTab)}
                      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        activeTab === tab.name
                          ? " text-black ring-2 ring-blue-500"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      <span className="font-medium">{tab.label}</span>
                    </div>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          <div className={`lg:col-span-2 ${activeTab === "security" ? "lg:max-w-full" : ""}`}>
            {activeTab === "profile" && (
              <>
                <Card className="shadow-soft">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="h-5 w-5 text-primary" />
                      <span >Change Username</span>
                    </CardTitle>
                    <CardDescription>Update how others see your profile name.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Label>Current Username</Label>
                    <Input
                      value={profileData.username}
                      onChange={e => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    />
                    <Label>New Username</Label>
                    <Input
                      value={profileData.newUsername}
                      onChange={e => setProfileData(prev => ({ ...prev, newUsername: e.target.value }))}
                    />
                    <Button onClick={handleUsernameUpdate} className="bg-blue-600 hover:bg-blue-700">Update Username</Button>
                  </CardContent>
                </Card>

                <Card className="shadow-soft">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Mail className="h-5 w-5 text-primary" />
                      <span>Change Email</span>
                    </CardTitle>
                    <CardDescription>Manage your login and notification email.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Label>Current Email</Label>
                    <Input
                      type="email"
                      value={profileData.email}
                      onChange={e => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                    />
                    <Label>New Email</Label>
                    <Input
                      type="email"
                      value={profileData.newEmail}
                      onChange={e => setProfileData(prev => ({ ...prev, newEmail: e.target.value }))}
                    />
                    <Button onClick={handleEmailUpdate} className="bg-blue-600 hover:bg-blue-700">Update Email</Button>
                  </CardContent>
                </Card>

                <Card className="shadow-soft">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-primary" />
                      <span>Change Password</span>
                    </CardTitle>
                    <CardDescription>Ensure your account is secure with a strong password.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Label>Current Password</Label>
                    <div className="relative">
                      <Input
                        type={showCurrentPassword ? "text" : "password"}
                        value={profileData.currentPassword}
                        onChange={e => setProfileData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>

                    <Separator />

                    <Label>New Password</Label>
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      value={profileData.newPassword}
                      onChange={e => setProfileData(prev => ({ ...prev, newPassword: e.target.value }))}
                    />

                    <Label>Confirm New Password</Label>
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={profileData.confirmPassword}
                      onChange={e => setProfileData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    />

                    <Button onClick={handlePasswordChange} className="bg-blue-600 hover:bg-blue-700">Change Password</Button>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === "security" && <SecurityPage />}

            {activeTab === "preferences" && (
              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle>Preferences</CardTitle>
                  <CardDescription>Customize your experience.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p>Preferences content goes here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
