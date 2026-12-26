
import { useState, Suspense } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, LogOut } from "lucide-react";

import { useAuth } from "../../auth/AuthContext";
import { useI18n } from "../../i18n/LanguageContext";
import LanguageSwitcher from "../LanguageSwitcher";
import { safeImageUrl } from "../../lib/safe";
import { asset } from "../../lib/assets";
import PageSkeleton from "./Skeleton";

const AppLayout = ({ children }) => {
  const { user, isAdmin, logout } = useAuth();
  const { t, lang } = useI18n();
  const { pathname } = useLocation();

  const [open, setOpen] = useState(false);

  const isArabic = lang === "ar";
  const avatar = safeImageUrl(user?.profileImage);

  const logo = asset(isArabic ? "Logo_ar" : "Logo_en");

  const navItems = isAdmin
  ? [{ id: 5, to: "/admin", key: "adm.dashboard" }]
  : [
      { id: 1, to: "/", key: "nav.home", end: true },
      { id: 2, to: "/monitoring", key: "nav.barns" },
      { id: 3, to: "/alerts", key: "nav.alerts" },
      { id: 4, to: "/history", key: "nav.history" },
    ]

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-surface">
        <nav
          dir={isArabic ? "rtl" : "ltr"}
          className="mx-10 flex min-h-[80px] max-w-full items-center justify-between px-4"
        >
    <div className="flex gap-7">
              {/* Logo */}
          <Link to="/" className="shrink-0">
            <img
              src={logo}
              alt="Avira"
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden flex-1 items-center justify-center gap-7 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative whitespace-nowrap py-2 text-sm transition-colors duration-200 ${
                    isActive
                      ? "font-bold text-ink"
                      : "font-medium text-muted hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {t(item.key)}

                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#B65A35]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
    </div>

          {/* Desktop User Actions */}
          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <span className="flex items-center gap-2 whitespace-nowrap text-sm text-muted">
              {avatar && (
                <img
                  src={avatar}
                  alt=""
                  referrerPolicy="noreferrer"
                  className="size-8 rounded-full object-cover"
                />
              )}
              {user?.fullName}
            </span>

            <LanguageSwitcher />

            <motion.button
              type="button"
              onClick={logout}
              whileTap={{ scale: 0.9 }}
              aria-label={t("nav.logout")}
              title={t("nav.logout")}
              className="flex size-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-bg hover:text-primary"
            >
              <LogOut size={23} />
            </motion.button>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-3 md:hidden">
            <LanguageSwitcher />

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex size-10 items-center justify-center rounded-lg text-primary hover:bg-bg"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "close" : "menu"}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="flex"
                >
                  {open ? <X size={23} /> : <Menu size={23} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </nav>

        {/* Mobile Navigation */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="mobile-navigation"
              dir={isArabic ? "rtl" : "ltr"}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden border-t border-line md:hidden"
            >
              <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4">
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: isArabic ? 12 : -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted hover:bg-bg"
                        }`
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  </motion.div>
                ))}

                <div className="mt-2 flex items-center justify-between border-t border-line pt-4">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    {avatar && (
                      <img
                        src={avatar}
                        alt=""
                        referrerPolicy="noreferrer"
                        className="size-8 rounded-full object-cover"
                      />
                    )}
                    {user?.fullName}
                  </span>

                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-bg hover:text-primary"
                  >
                    <LogOut size={18} />
                    {t("nav.logout")}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page Content */}
      <main className="mx-auto max-w-6xl p-4">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {children ?? 
          <Suspense fallback={<PageSkeleton/>}>
            <Outlet />
          </Suspense>
          }
        </motion.div>
      </main>
    </>
  );
};

export default AppLayout;
