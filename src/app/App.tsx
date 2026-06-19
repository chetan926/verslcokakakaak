import React, { useState, useEffect, useRef } from "react";
import { AlertTriangle, UserPlus, Sparkles } from "lucide-react";
import { Button } from "./components/ui/button";
import { Toaster } from "./components/ui/sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./components/ui/dialog";
import { toast } from "sonner";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "motion/react";

// Components
import { CountUp } from "./components/CountUp";
import { AiIllustration } from "./components/AiIllustration";
import { AuthSuccessOverlay } from "./components/AuthSuccessOverlay";

// Pages/Views
import { LoginView } from "./pages/auth/LoginView";
import { ForgotPasswordEmailView } from "./pages/auth/ForgotPasswordEmailView";
import { VerifyOTPView } from "./pages/auth/VerifyOTPView";
import { ResetPasswordView } from "./pages/auth/ResetPasswordView";
import { RegisterView } from "./pages/auth/RegisterView";
import { DashboardView } from "./pages/DashboardView";
import { AdminPanelView } from "../admin/AdminPanelView";
import { AdminLoginView } from "../admin/AdminLoginView";
import { CookieConsent } from "./components/CookieConsent";
import { GoogleOneTap } from "./components/GoogleOneTap";
import { TermsAndConditionsView } from "./pages/TermsAndConditionsView";
import { PrivacyPolicyView } from "./pages/PrivacyPolicyView";
import { LandingView } from "./pages/LandingView";

// Utility
function parseUserAgent(ua?: string) {
  if (!ua) return "Detecting...";
  let browser = "Browser";
  let os = "OS";

  const lowerUa = ua.toLowerCase();
  if (lowerUa.includes("firefox")) browser = "Firefox";
  else if (lowerUa.includes("chrome") || lowerUa.includes("crios")) browser = "Chrome";
  else if (lowerUa.includes("safari")) browser = "Safari";
  else if (lowerUa.includes("edge") || lowerUa.includes("edg")) browser = "Edge";

  if (lowerUa.includes("windows")) os = "Windows";
  else if (lowerUa.includes("macintosh") || lowerUa.includes("mac os")) os = "macOS";
  else if (lowerUa.includes("linux")) os = "Linux";
  else if (lowerUa.includes("android")) os = "Android";
  else if (lowerUa.includes("iphone") || lowerUa.includes("ipad") || lowerUa.includes("ipod")) os = "iOS";

  return `${browser} on ${os}`;
}

const ambientParticles = [
  { size: 6, top: "15%", left: "10%", delay: 0, duration: 22 },
  { size: 8, top: "25%", left: "45%", delay: 2, duration: 28 },
  { size: 4, top: "60%", left: "20%", delay: 4, duration: 18 },
  { size: 10, top: "75%", left: "80%", delay: 1, duration: 32 },
  { size: 5, top: "40%", left: "85%", delay: 3, duration: 25 },
  { size: 7, top: "85%", left: "15%", delay: 5, duration: 30 },
  { size: 9, top: "10%", left: "70%", delay: 2, duration: 24 },
  { size: 5, top: "50%", left: "30%", delay: 6, duration: 20 },
];

export default function App() {
  const [showPassword, setShowPassword] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [clientInfo, setClientInfo] = useState<{ ip: string; userAgent: string } | null>(null);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [showDomainPopup, setShowDomainPopup] = useState(false);
  const [registerRequiredModal, setRegisterRequiredModal] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleString());
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [wantsAdmin, setWantsAdmin] = useState(false);
  const [isAdminPortal, setIsAdminPortal] = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isSessionChecking, setIsSessionChecking] = useState(true);

  // Auth success animation
  const [showAuthSuccess, setShowAuthSuccess] = useState(false);
  const [pendingAuthData, setPendingAuthData] = useState<{ user: any; session: any } | null>(null);

  // Login card shake on error
  const [loginShake, setLoginShake] = useState(false);

  const triggerLoginShake = () => {
    setLoginShake(true);
    setTimeout(() => setLoginShake(false), 700);
  };

  const handleAuthAnimationComplete = () => {
    if (pendingAuthData) {
      setUser(pendingAuthData.user);
      setSession(pendingAuthData.session);
      setPendingAuthData(null);
    }
    setShowAuthSuccess(false);
  };

  const navigate = (to: string) => {
    window.history.pushState({}, "", to);
    setCurrentPath(window.location.pathname);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleUrlParams = () => {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get("view");
      if (viewParam === "terms") {
        setView("terms");
      } else if (viewParam === "privacy") {
        setView("privacy");
      }
    };
    handleUrlParams();
    window.addEventListener("popstate", handleUrlParams);
    return () => window.removeEventListener("popstate", handleUrlParams);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleString('en-US', {
        hour12: true,
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);



  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "true" || params.get("portal") === "admin" || params.get("console") === "true") {
      setIsAdminPortal(true);
      setWantsAdmin(true);
    }
  }, []);

  useEffect(() => {
    if (wantsAdmin && user) {
      if (user.role === "admin") {
        setShowAdminPanel(true);
      } else {
        toast.info("Admin Console is restricted to administrators.");
      }
      setWantsAdmin(false);
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, "", cleanUrl);
    }
  }, [wantsAdmin, user]);

  // Enforce admin role in the Admin Portal view
  useEffect(() => {
    if (user && isAdminPortal && user.role !== "admin") {
      toast.error("Access Denied: Non-administrative accounts are restricted from the Admin Portal.");
      handleLogout();
    }
  }, [user, isAdminPortal]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorParam = params.get("error");
    if (errorParam) {
      const decodedError = decodeURIComponent(errorParam);
      if (
        decodedError.toLowerCase().includes("srmap") ||
        decodedError.toLowerCase().includes("only") ||
        decodedError.toLowerCase().includes("allowed") ||
        decodedError.toLowerCase().includes("bad_request")
      ) {
        setDomainErrorModal("Only @srmap.edu.in email domains are allowed to register or log in to the portal.");
      } else {
        toast.error(`Authentication error: ${decodedError}`);
      }
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, "", cleanUrl);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    if (tokenParam) {
      setResetToken(tokenParam);
      setView("forgot-reset");
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, "", cleanUrl);
    }
  }, []);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const data = await res.json();
          setBackendStatus("online");
          if (data && data.client) {
            setClientInfo(data.client);
          }
        } else {
          setBackendStatus("offline");
        }
      } catch (err) {
        setBackendStatus("offline");
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/get-session");
        if (res.ok) {
          const data = await res.json();
          if (data && data.user) {
            setUser(data.user);
            setSession(data.session);
          }
        }
      } catch (err) {
        console.error("Failed to check active session:", err);
      } finally {
        setIsSessionChecking(false);
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (isSessionChecking) return;

    if (user) {
      if (currentPath === "/" || currentPath === "/link" || currentPath === "/login") {
        navigate(user.role === "admin" ? "/admin" : "/dashboard");
      }
    } else {
      if (currentPath === "/dashboard" || currentPath === "/admin") {
        navigate("/login");
      }
    }
  }, [user, currentPath, isSessionChecking]);

  useEffect(() => {
    if (user) {
      const loginTime = new Date().toLocaleString('en-US', {
        hour12: true,
        hour: 'numeric',
        minute: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      const deviceName = parseUserAgent(navigator.userAgent);
      localStorage.setItem("lastLoginTime", loginTime);
      localStorage.setItem("lastLoginDevice", deviceName);
    }
  }, [user]);

  const [view, setView] = useState<"login" | "register" | "forgot-email" | "forgot-otp" | "forgot-reset" | "terms" | "privacy">("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotEmailTouched, setForgotEmailTouched] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpTimer, setOtpTimer] = useState(119);
  const [resendCooldown, setResendCooldown] = useState(30);
  const [otpError, setOtpError] = useState(false);
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);

  useEffect(() => {
    if (view !== "forgot-otp" || otpSuccess) return;
    const timer = setInterval(() => {
      setOtpTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [view, otpSuccess]);

  useEffect(() => {
    if (view !== "forgot-otp" || resendCooldown <= 0 || otpSuccess) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [view, resendCooldown, otpSuccess]);

  const handleSendOTP = async () => {
    const normalized = forgotEmail.toLowerCase();
    const isEmailValid = normalized.endsWith("@srmap.edu.in") || normalized === "admin@university.edu" || normalized === "neelampallicharanbalaji14@gmail.com";
    if (!isEmailValid) {
      setForgotEmailTouched(true);
      return;
    }
    setIsSendingOtp(true);
    try {
      const response = await fetch("/api/authentication/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to initiate password reset");
      toast.success("Password reset link sent to your email!");
      setOtp(Array(6).fill(""));
      setOtpTimer(119);
      setResendCooldown(30);
      setOtpError(false);
      setOtpSuccess(false);
      setView("forgot-otp");
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      toast.error(err.message || "Connection failed.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    const cleanValue = value.replace(/\D/g, "");
    const newOtp = [...otp];
    newOtp[index] = cleanValue.slice(-1);
    setOtp(newOtp);
    if (cleanValue && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    for (let j = 0; j < pasteData.length; j++) newOtp[j] = pasteData[j];
    setOtp(newOtp);
    const focusIndex = Math.min(pasteData.length, 5);
    otpRefs.current[focusIndex]?.focus();
  };

  const handleVerifyOTP = async () => {
    const enteredCode = otp.join("");
    if (enteredCode.length < 6) {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 400);
      return;
    }
    setIsVerifyingOtp(true);
    try {
      const response = await fetch("/api/authentication/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail,
          otp: enteredCode,
        }),
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData?.message || "Invalid OTP code.");
      }

      setOtpSuccess(true);
      setResetToken(resData.data.token);
      setTimeout(() => {
        setView("forgot-reset");
      }, 2000);
    } catch (err: any) {
      setOtpError(true);
      setOtp(Array(6).fill(""));
      otpRefs.current[0]?.focus();
      toast.error(err.message || "Invalid verification code.");
      setTimeout(() => setOtpError(false), 2000);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtp = () => {
    handleSendOTP();
  };

  const handleResetPassword = async () => {
    let hasError = false;
    if (newPassword.length < 8) { setNewPasswordError(true); hasError = true; }
    if (newPassword !== confirmPassword || !confirmPassword) { setConfirmPasswordError(true); hasError = true; }
    if (hasError) {
      setTimeout(() => { setNewPasswordError(false); setConfirmPasswordError(false); }, 2000);
      return;
    }

    if (!resetToken) {
      toast.error("Reset token is missing or invalid. Please request a new link.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPassword,
          token: resetToken,
        }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.message || "Failed to reset password. The link may have expired.");
      }
      setResetCompleted(true);
      toast.success("Password reset successfully!");
    } catch (err: any) {
      toast.error(err.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    setView("login");
    setForgotEmail("");
    setForgotEmailTouched(false);
    setOtp(Array(6).fill(""));
    setNewPassword("");
    setConfirmPassword("");
    setResetCompleted(false);
    setResetToken(null);
    setShowAdminPanel(false);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    const normalized = email.toLowerCase();
    if (!isAdminPortal && !normalized.endsWith("@srmap.edu.in") && normalized !== "admin@university.edu" && normalized !== "neelampallicharanbalaji14@gmail.com") {
      triggerLoginShake();
      setShowDomainPopup(true);
      // Auto-dismiss after 4 seconds
      setTimeout(() => setShowDomainPopup(false), 4000);
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/authentication/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Invalid email or password");
      // Stage user data and show success animation before revealing dashboard
      setPendingAuthData({ user: data.data.user, session: data.data.session });
      setShowAuthSuccess(true);
    } catch (err: any) {
      triggerLoginShake();
      toast.error(err.message || "Connection failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/authentication/logout", { method: "POST" });
      setUser(null);
      setSession(null);
      setEmail("");
      setPassword("");
      setView("login");
      setShowAdminPanel(false);
      toast.success("Logged out successfully");
    } catch (err) {
      setUser(null);
      setSession(null);
      setShowAdminPanel(false);
    }
  };

  // Handles Google OAuth sign-in AND sign-up.
  // Accepts an optional emailOverride so the detected card can pass the email directly.
  // Does NOT require email to be pre-filled — if blank, Google shows its own account picker.
  // Domain restriction (@srmap.edu.in) is enforced by the backend databaseHooks.
  const handleGoogleSignIn = async (emailOverride?: string) => {
    try {
      // Guard: if React passed a MouseEvent as first arg (onClick without arrow fn), ignore it
      const base = typeof emailOverride === "string" ? emailOverride : email;
      const normalized = base.trim().toLowerCase();

      // If email is typed but is wrong domain, show error and stop
      if (!isAdminPortal && normalized && !normalized.endsWith("@srmap.edu.in") && normalized !== "admin@university.edu" && normalized !== "neelampallicharanbalaji14@gmail.com") {
        setDomainErrorModal("Only @srmap.edu.in email domains are allowed.");
        return;
      }

      setIsSubmitting(true);

      // Build the body — only include login_hint when we have a valid srmap email
      const body: Record<string, any> = {
        provider: "google",
        callbackURL: window.location.origin,
      };
      if (normalized.endsWith("@srmap.edu.in")) {
        body.query = { login_hint: normalized };
      }

      const response = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.message || "Failed to initiate Google sign-in");
      }
      const data = await response.json();
      if (data && data.url) {
        // Full redirect — Google OAuth flow takes over
        window.location.href = data.url;
      } else {
        throw new Error("No redirect URL from server");
      }
    } catch (err: any) {
      toast.error(err.message || "Google Sign-In failed");
      setIsSubmitting(false);
    }
  };

  const handleGoogleOneTapSignIn = async (idToken: string) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          idToken: {
            token: idToken,
          },
        }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to sign in with Google One Tap");
      }

      if (data && data.user) {
        setUser(data.user);
        setSession(data.session);
        toast.success("Successfully logged in with Google!");
      } else {
        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error("Invalid response from server");
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Google One Tap login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 26, stiffness: 120, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const cardRotateX = useTransform(smoothY, [-1, 1], [6, -6]);
  const cardRotateY = useTransform(smoothX, [-1, 1], [-6, 6]);
  const cardTranslateX = useTransform(smoothX, [-1, 1], [-15, 15]);
  const cardTranslateY = useTransform(smoothY, [-1, 1], [-15, 15]);
  const aiTranslateX = useTransform(smoothX, [-1, 1], [-6, 6]);
  const aiTranslateY = useTransform(smoothY, [-1, 1], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 2 - 1;
    const y = ((e.clientY - top) / height) * 2 - 1;
    mouseX.set(x); mouseY.set(y);
  };



  if (isSessionChecking) {
    return null;
  }

  if (currentPath === "/" || currentPath === "/link") {
    return <LandingView onNavigate={navigate} />;
  }

  if (view === "terms") {
    return (
      <AnimatePresence mode="wait">
        <TermsAndConditionsView key="terms" handleBackToLogin={handleBackToLogin} />
      </AnimatePresence>
    );
  }

  if (view === "privacy") {
    return (
      <AnimatePresence mode="wait">
        <PrivacyPolicyView key="privacy" handleBackToLogin={handleBackToLogin} />
      </AnimatePresence>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { mouseX.set(0); mouseY.set(0); }}
      className="relative flex min-h-screen w-full bg-background overflow-x-hidden selection:bg-[#eae3d2] selection:text-[#1a1917]"
      style={{ perspective: "1000px", pointerEvents: showAuthSuccess ? "none" : undefined }}
    >
      {/* Auth success overlay — renders above everything */}
      <AuthSuccessOverlay visible={showAuthSuccess} onComplete={handleAuthAnimationComplete} />
      {!user && <GoogleOneTap onSignInSuccess={handleGoogleOneTapSignIn} />}
      {/* Ambient background volumetric lighting blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-[#ebdcc9]/40 blur-[120px]" animate={{ scale: [1, 1.15, 1], x: [-15, 15, -15], y: [-10, 20, -10] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-[#dfd8cc]/40 blur-[130px]" animate={{ scale: [1.1, 0.9, 1.1], x: [20, -20, 20], y: [10, -25, 10] }} transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }} />
        {ambientParticles.map((p, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white/40 blur-[1.5px]" style={{ width: p.size, height: p.size, top: p.top, left: p.left }} animate={{ x: [0, 45, -35, 0], y: [0, -50, 40, 0], opacity: [0.25, 0.7, 0.25] }} transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut", times: [0, 0.33, 0.66, 1] }} />
        ))}
      </div>

      {!(user && isAdminPortal) && (
        <div className="relative hidden w-[60%] shrink-0 z-10 lg:block border-r border-[#ebdcc9]/25">
          <AiIllustration
            aiTranslateX={aiTranslateX}
            aiTranslateY={aiTranslateY}
            cardRotateX={cardRotateX}
            cardRotateY={cardRotateY}
            cardTranslateX={cardTranslateX}
            cardTranslateY={cardTranslateY}
            CountUpComponent={CountUp}
          />
        </div>
      )}

      <div className={`relative flex flex-1 flex-col z-10 w-full overflow-x-hidden ${(user && isAdminPortal)
          ? "p-0 min-h-screen bg-white"
          : "items-center justify-center bg-background p-4 sm:p-6 lg:p-16"
        }`}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={loginShake
            ? { x: [0, -10, 10, -8, 8, -5, 5, 0], opacity: 1, y: 0 }
            : { opacity: 1, y: 0, x: 0 }
          }
          transition={loginShake
            ? { duration: 0.55, ease: "easeInOut" }
            : { duration: 0.8, type: "spring", stiffness: 80, damping: 15 }
          }
          className={`w-full ${(user && isAdminPortal)
              ? "max-w-none min-h-screen rounded-none border-0 shadow-none bg-white p-6 sm:p-8 md:p-12 overflow-hidden flex flex-col gap-6"
              : "max-w-[440px] rounded-[32px] border-2 border-[#d3c2a6]/80 bg-white shadow-[0px_24px_48px_-8px_rgba(142,126,98,0.22)] backdrop-blur-[24px] p-6 sm:p-12 overflow-hidden"
            } transition-all duration-500`}
        >
          <AnimatePresence mode="wait">
            {user ? (
              isAdminPortal ? (
                <AdminPanelView key="admin" user={user} handleBack={handleLogout} parseUserAgent={parseUserAgent} />
              ) : (
                <DashboardView key="dashboard" user={user} session={session} clientInfo={clientInfo} handleLogout={handleLogout} parseUserAgent={parseUserAgent} />
              )
            ) : (
              <>
                {view === "login" && (
                  isAdminPortal ? (
                    <AdminLoginView
                      handleLoginSuccess={(u, s) => {
                        setUser(u);
                        setSession(s);
                      }}
                      setIsAdminPortal={setIsAdminPortal}
                      backendStatus={backendStatus}
                      setView={setView}
                    />
                  ) : (
                    <LoginView email={email} setEmail={setEmail} password={password} setPassword={setPassword} showPassword={showPassword} setShowPassword={setShowPassword} isSubmitting={isSubmitting} backendStatus={backendStatus} handleLogin={handleLogin} handleGoogleSignIn={handleGoogleSignIn} setView={setView} clientInfo={clientInfo} currentTime={currentTime} parseUserAgent={parseUserAgent} isAdminPortal={isAdminPortal} setIsAdminPortal={setIsAdminPortal} showDomainPopup={showDomainPopup} onDismissDomainPopup={() => setShowDomainPopup(false)} />
                  )
                )}
                {view === "register" && (
                  <RegisterView setView={setView} />
                )}
                {view === "forgot-email" && (
                  <ForgotPasswordEmailView forgotEmail={forgotEmail} setForgotEmail={setForgotEmail} forgotEmailTouched={forgotEmailTouched} setForgotEmailTouched={setForgotEmailTouched} isSendingOtp={isSendingOtp} handleSendOTP={handleSendOTP} handleBackToLogin={handleBackToLogin} />
                )}
                {view === "forgot-otp" && (
                  <VerifyOTPView forgotEmail={forgotEmail} otp={otp} otpRefs={otpRefs} otpTimer={otpTimer} resendCooldown={resendCooldown} otpError={otpError} otpSuccess={otpSuccess} isVerifyingOtp={isVerifyingOtp} handleOtpChange={handleOtpChange} handleOtpKeyDown={handleOtpKeyDown} handleOtpPaste={handleOtpPaste} handleVerifyOTP={handleVerifyOTP} handleResendOtp={handleResendOtp} resetToEmail={() => setView("forgot-email")} />
                )}
                {view === "forgot-reset" && (
                  <ResetPasswordView newPassword={newPassword} setNewPassword={setNewPassword} confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} newPasswordError={newPasswordError} confirmPasswordError={confirmPasswordError} resetCompleted={resetCompleted} handleResetPassword={handleResetPassword} handleBackToLogin={handleBackToLogin} />
                )}

              </>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="absolute bottom-6 right-6 pointer-events-none z-20">
          <Sparkles className="size-8 text-white fill-white opacity-90" />
        </div>


        <Dialog open={!!registerRequiredModal} onOpenChange={(open) => !open && setRegisterRequiredModal(null)}>
          <DialogContent className="sm:max-w-[420px] rounded-[32px] border-2 border-[#d3c2a6]/30 bg-white p-8 shadow-2xl backdrop-blur-xl outline-none">
            <DialogHeader className="flex flex-col items-center gap-4 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-[#f0ece4] border border-[#d3c2a6]/30">
                <UserPlus className="size-8 text-[#1f1e1a]" />
              </div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-[#1a1917]">Account Not Found</DialogTitle>
              <DialogDescription className="text-base text-[#6b6861] leading-relaxed">The account <span className="font-bold text-[#1a1917]">{registerRequiredModal}</span> is not registered in our system. Please register first to enable Google Sign-In.</DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-6 flex flex-col gap-2">
              <Button onClick={() => { setRegisterRequiredModal(null); toast.info("Please use the registration form."); }} className="w-full h-12 rounded-xl bg-[#1f1e1a] text-white hover:bg-black font-bold transition-all shadow-lg active:scale-95">Go to Registration</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <CookieConsent />
        <Toaster />
      </div>
    </div>
  );
}
