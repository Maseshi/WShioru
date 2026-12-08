import i18n from "i18next";
import Backend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";
import englishTranslation from "../public/locales/en-US/translation.json";
import thaiTranslation from "../public/locales/th/translation.json";

import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
} from "react-router-dom";
import { initializeApp } from "firebase/app";
import { getDatabase, connectDatabaseEmulator } from "firebase/database";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "firebase/app-check";
import { initReactI18next } from "react-i18next";

// Configs
import configs from "@/config";
import { startOptionalTelemetry } from "@/services/telemetry";
import Cookies from "@/components/Cookies";

// Contexts
import { AuthProvider } from "@/contexts/AuthProvider";

// Layouts
import DefaultLayout from "@/layouts/Default";
import DashboardLayout from "@/layouts/Dashboard";

// Pages
import Home from "@/pages/Home";
import NoMatch from "@/pages/NoMatch";
import TermsOfUse from "@/pages/TermsOfUse";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import Dashboard from "@/pages/Dashboard";
import GuildOverview from "@/pages/Dashboard/GuildOverview";
import LanguageSettings from "@/pages/Dashboard/LanguageSettings";
import DjsSettings from "@/pages/Dashboard/DjsSettings";
import NotificationSettings from "@/pages/Dashboard/NotificationSettings";
import AntibotSettings from "@/pages/Dashboard/AntibotSettings";
import Leaderboard from "@/pages/Dashboard/Leaderboard";
import CaptchaSettings from "@/pages/Dashboard/CaptchaSettings";
const ChatSettings = lazy(() => import("@/pages/Dashboard/ChatSettings"));
import Admin from "@/pages/Dashboard/Admin";

// Styles
import "@/styles/globals.css";

i18n
  // load translation using http -> see /public/locales (i.e. https://github.com/i18next/react-i18next/tree/master/example/react/public/locales)
  // learn more: https://github.com/i18next/i18next-http-backend
  // want your translations to be loaded from a professional CDN? => https://github.com/locize/react-tutorial#step-2---use-the-locize-cdn
  .use(Backend)
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languageDetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // init i18next
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init({
    fallbackLng: "en-US",
    supportedLngs: ["en-US", "th"],
    nonExplicitSupportedLngs: true,
    resources: {
      "en-US": { translation: englishTranslation },
      th: { translation: thaiTranslation },
    },
    debug: false,

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
  });
i18n.on("languageChanged", (lng) => {
  // Set HTML lang attribute when language changes
  document.documentElement.lang = lng;
});

// Initialize Firebase once outside of React
import { getApps } from "firebase/app";

const app = getApps().length ? getApps()[0] : initializeApp(configs.firebase);

if (import.meta.env.MODE === "production" && getApps().length <= 1) {
  startOptionalTelemetry(app);
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(configs.recaptcha),
    isTokenAutoRefreshEnabled: true,
  });
} else if (import.meta.env.MODE !== "production") {
  try {
    connectDatabaseEmulator(getDatabase(app), "localhost", 9000);
  } catch {
    // Already connected to emulator (HMR reload)
  }
}

export default function App() {
  return (
    <BrowserRouter useTransitions={false}>
      <Routes>
        {/* Public pages with Header + Footer */}
        <Route path="/" element={<DefaultLayout />}>
          <Route index element={<Home />} />
          <Route path="home" element={<Home />} />
          <Route
            path="invite"
            element={
              <Navigate
                to="https://discord.com/oauth2/authorize?client_id=704706906505347183&permissions=8&scope=bot+applications.commands"
                replace
              />
            }
          />
          <Route path="terms-of-use" element={<TermsOfUse />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="cookie-policy" element={<CookiePolicy />} />
          <Route path="*" element={<NoMatch />} />
        </Route>

        {/* Dashboard - wrapped in AuthProvider */}
        <Route
          element={
            <Suspense
              fallback={
                <div
                  className="flex min-h-screen items-center justify-center"
                  role="status"
                >
                  <span className="loading loading-spinner loading-lg text-primary" />
                  <span className="sr-only">Loading...</span>
                </div>
              }
            >
              <AuthProvider>
                <Outlet />
              </AuthProvider>
            </Suspense>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="dashboard/admin">
            <Route index element={<Admin />} />
            <Route path="statistics" element={<Admin />} />
            <Route path="chat" element={<Admin />} />
            <Route path="guilds" element={<Admin />} />
            <Route path="guilds/:guildId" element={<Admin />} />
            <Route path="guilds/:guildId/chat" element={<Admin />} />
            <Route
              path="guilds/:guildId/details/:section"
              element={<Admin />}
            />
            <Route
              path="guilds/:guildId/settings/:section"
              element={<Admin />}
            />
            <Route path="guilds/:guildId/leaderboard" element={<Admin />} />
            <Route path="users" element={<Admin />} />
            <Route path="users/:userId" element={<Admin />} />
            <Route path="users/:userId/settings" element={<Admin />} />
            <Route
              path="leaderboards"
              element={<Navigate to="/dashboard/admin/guilds" replace />}
            />
            <Route path="issues" element={<Admin />} />
            <Route path="issues/:type/:issueId" element={<Admin />} />
            <Route path="access" element={<Admin />} />
            <Route path="audit-logs" element={<Admin />} />
          </Route>
          <Route path="dashboard/:guildId" element={<DashboardLayout />}>
            <Route index element={<GuildOverview />} />
            <Route path="language" element={<LanguageSettings />} />
            <Route path="djs" element={<DjsSettings />} />
            <Route path="notification" element={<NotificationSettings />} />
            <Route path="antibot" element={<AntibotSettings />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="captcha" element={<CaptchaSettings />} />
            <Route path="chat" element={<ChatSettings />} />
          </Route>
        </Route>
      </Routes>
      <Cookies />
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
