"use client";

import { PrivacyPreferencesButton } from "@/features/analytics/analytics-provider";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { categories, liveTools } from "@/data/tools";
import { BrandLogo } from "./brand-logo";
import { Icon } from "./icon";

const categoryIcon = {
  developer: "code",
  text: "type",
  seo: "search",
  image: "image",
  pdf: "file",
  calculators: "calc",
} as const;

const subscribeToHydration = () => () => {};
function useHydrated() {
  return useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
}

export function DesignHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const isDark = hydrated && resolvedTheme === "dark";
  const [mega, setMega] = useState(false);

  const [drawer, setDrawer] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = () => {
    drawerRef.current?.close();
    setDrawer(false);
  };
  useEffect(() => {
    const desktop = window.matchMedia("(width > 860px)");
    const closeAtDesktop = () => {
      if (desktop.matches) closeDrawer();
    };
    desktop.addEventListener("change", closeAtDesktop);
    return () => desktop.removeEventListener("change", closeAtDesktop);
  }, []);
  useEffect(() => {
    const dialog = drawerRef.current;
    return () => {
      dialog?.close();
    };
  }, [pathname]);
  const megaRef = useRef<HTMLDivElement>(null);
  const categoriesButtonRef = useRef<HTMLButtonElement>(null);
  const closeOnMouseLeave = (event: MouseEvent) => {
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      (megaRef.current?.contains(next) ||
        categoriesButtonRef.current?.contains(next))
    ) {
      return;
    }
    setMega(false);
  };
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !megaRef.current?.contains(target) &&
        !categoriesButtonRef.current?.contains(target)
      ) {
        setMega(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);
  const goSearch = () => router.push("/search");
  return (
    <>
      <header>
        <div className="wrap">
          <BrandLogo />
          <nav className="main" aria-label="Primary">
            <Link
              href="/tools"
              aria-current={pathname === "/tools" ? "page" : undefined}
            >
              All Tools
            </Link>
            <button
              ref={categoriesButtonRef}
              aria-expanded={mega}
              aria-current={
                pathname.startsWith("/tools/category/") ? "page" : undefined
              }
              aria-controls="mega"
              onClick={(event) =>
                setMega((open) => event.detail !== 0 || !open)
              }
              onMouseEnter={() => setMega(true)}
              onMouseLeave={closeOnMouseLeave}
            >
              Categories <Icon name="chev" size={16} />
            </button>
            <Link
              href="/blog"
              aria-current={pathname === "/blog" ? "page" : undefined}
            >
              Blog
            </Link>
            <Link
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
            >
              About
            </Link>
            <Link
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
            >
              Contact Us
            </Link>
          </nav>
          <div className="rt">
            <button
              className="ib"
              aria-label="Search SpiffyTool"
              onClick={goSearch}
            >
              <Icon name="search" />
            </button>
            <button
              className="ib tt"
              aria-label="Toggle dark mode"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <Icon name={isDark ? "sun" : "moon"} size={18} />
            </button>
            <Link href="/tools" className="btn pr hd-btn">
              Explore Tools
            </Link>
            <button
              className="ib burger"
              aria-label="Open menu"
              aria-expanded={drawer}
              aria-haspopup="dialog"
              aria-controls="mobile-navigation"
              onClick={(event) => {
                event.currentTarget.focus();
                drawerRef.current?.showModal();
                drawerCloseRef.current?.focus();
                setDrawer(true);
              }}
            >
              <Icon name="menu" />
            </button>
          </div>
          <div
            ref={megaRef}
            className={`mega ${mega ? "open" : ""}`}
            id="mega"
            onMouseLeave={closeOnMouseLeave}
          >
            {categories.map((category) => (
              <div
                key={category.id}
                className="mi"
                style={{ "--c": category.color } as React.CSSProperties}
              >
                <Link
                  className="t"
                  href={`/tools/category/${category.id}`}
                  onClick={() => setMega(false)}
                >
                  <span className="cico">
                    <Icon name={categoryIcon[category.id]} />
                  </span>
                  {category.name}
                  {!category.active && <span className="soon">Soon</span>}
                </Link>
                <p>{category.description}</p>
                <span className="l">
                  {liveTools
                    .filter((tool) => tool.category === category.id)
                    .slice(0, 3)
                    .map((tool) => (
                      <Link
                        key={tool.id}
                        href={`/tools/${tool.slug}`}
                        onClick={() => setMega(false)}
                      >
                        {tool.name}
                      </Link>
                    ))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>
      <dialog
        ref={drawerRef}
        id="mobile-navigation"
        className="drawer open mobile-navigation"
        aria-label="Mobile navigation"
        onClose={(event) => setDrawer(event.currentTarget.open)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls =
            event.currentTarget.querySelectorAll<HTMLElement>(
              "a[href], button",
            );
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <aside>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <BrandLogo onClick={closeDrawer} />
            <button
              className="ib"
              aria-label="Close menu"
              ref={drawerCloseRef}
              onClick={closeDrawer}
            >
              <Icon name="x" />
            </button>
          </div>
          {[
            ["All Tools", "/tools"],
            ["Blog", "/blog"],
            ["About", "/about"],
            ["Contact Us", "/contact"],
          ].map(([label, href]) => (
            <Link className="dl" href={href} key={label} onClick={closeDrawer}>
              {label}
            </Link>
          ))}
          <p
            style={{
              font: "600 12px var(--bf)",
              textTransform: "uppercase",
              letterSpacing: ".08em",
              color: "var(--m)",
              margin: "24px 0 4px",
            }}
          >
            Categories
          </p>
          {categories.map((category) => (
            <Link
              className="dl"
              href={`/tools/category/${category.id}`}
              key={category.id}
              onClick={closeDrawer}
            >
              {category.name}
              {!category.active && <span className="soon">Soon</span>}
            </Link>
          ))}
        </aside>
      </dialog>
    </>
  );
}

export function DesignFooter() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const isDark = hydrated && resolvedTheme === "dark";
  return (
    <footer>
      <div className="wrap">
        <div className="fg">
          <div>
            <BrandLogo />
            <p className="bio">
              Free online tools for developers, designers, students and
              creators, gathered in one clean place.
            </p>
            <span className="tag">All your tools. One place.</span>
          </div>
          <div>
            <h3>Tool Categories</h3>
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/tools/category/${category.id}`}>
                    {category.name.replace("Calculator Tools", "Calculators")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Quick Links</h3>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/tools">All Tools</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
              <li>
                <Link href="/about">About Us</Link>
              </li>
              <li>
                <Link href="/contact">Contact Us</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>Legal</h3>
            <ul>
              <li>
                <Link href="/privacy-policy">Privacy Policy</Link>
                <PrivacyPreferencesButton />
              </li>
              <li>
                <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
              </li>
              <li>
                <Link href="/disclaimer">Disclaimer</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="bb">
          <span>© 2026 SpiffyTool. All rights reserved.</span>
          <button
            className="btn tt"
            style={{ padding: "7px 12px" }}
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Icon name={isDark ? "sun" : "moon"} size={18} />{" "}
            {isDark ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </div>
    </footer>
  );
}
