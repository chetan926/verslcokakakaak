import React from "react";
import { motion } from "motion/react";
import { Terminal, LogOut } from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import imgAssessmentIntegrityLogo from "../../imports/LoginPortalIntegrityOs/assessment_integrity_logo.png";

interface DashboardViewProps {
  user: any;
  session: any;
  clientInfo: { ip: string; userAgent: string } | null;
  handleLogout: () => void;
  parseUserAgent: (ua?: string) => string;
  onGoToConsole?: () => void;
}

export function DashboardView({
  user,
  session,
  clientInfo,
  handleLogout,
  parseUserAgent,
  onGoToConsole,
}: DashboardViewProps) {
  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-6 w-full text-[#1a1917]"
    >
      {/* Premium Glassmorphic Dashboard */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3.5 mb-2 w-fit">
          <img
            src={imgAssessmentIntegrityLogo}
            alt="Assessment Integrity Logo"
            className="h-10 w-auto object-contain"
          />
          <h2 className="text-[28px] font-bold leading-[34px] tracking-[-1.2px]">
            IntegrityOS
          </h2>
        </div>

        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 rounded-full text-[11px] font-medium w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Session Active
        </div>
      </div>

      <div className="flex flex-col gap-4 bg-white/90 border border-[#ebdcc9]/60 p-5 rounded-2xl shadow-sm backdrop-blur-[8px]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center font-bold text-lg">
            {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <div className="font-bold text-base">{user.name || "Administrator"}</div>
            <div className="text-xs text-[#6b6861]">{user.email}</div>
          </div>
        </div>

        <div className="border-t border-[#ebdcc9]/40 my-1" />

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-xs">
            <span className="text-[#6b6861] font-medium">Role:</span>
            <span className="font-bold text-right text-black">Administrator</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#6b6861] font-medium">IP Address:</span>
            <span className="font-bold text-right text-black">{session?.ipAddress || clientInfo?.ip || "127.0.0.1"}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#6b6861] font-medium">Device:</span>
            <span className="font-bold text-right text-black">{parseUserAgent(session?.userAgent || clientInfo?.userAgent)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="h-auto w-full gap-2 rounded-xl bg-white/40 hover:bg-rose-500/10 border border-[#e5dfd0] text-[#2b2925] hover:text-rose-600 py-3 shadow-sm transition-all duration-300 cursor-pointer"
        >
          <LogOut className="size-4" />
          <span>Logout</span>
        </Button>
      </div>
    </motion.div>
  );
}
