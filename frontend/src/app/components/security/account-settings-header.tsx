import { motion } from "framer-motion";
import { User } from "lucide-react";

export default function AccountSettingsHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 flex items-center space-x-3"
    >
      <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
        <User className="h-4 w-4 text-primary-foreground" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Account Settings</h1>
        <p className="text-slate-600">Manage your account preferences and security</p>
      </div>
    </motion.div>
  );
}
