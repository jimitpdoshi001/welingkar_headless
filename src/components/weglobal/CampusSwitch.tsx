"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import styles from "./WeGlobalPage.module.scss";

type Campus = "mumbai" | "bengaluru";
const CAMPUSES: { id: Campus; label: string }[] = [
  { id: "mumbai", label: "Mumbai" },
  { id: "bengaluru", label: "Bengaluru" },
];

// One shared campus choice, so every tab bar on the page stays in sync.
const Ctx = createContext<{ campus: Campus; set: (c: Campus) => void }>({
  campus: "mumbai",
  set: () => {},
});

export function CampusSwitchProvider({ children }: { children: ReactNode }) {
  const [campus, set] = useState<Campus>("mumbai");
  return <Ctx.Provider value={{ campus, set }}>{children}</Ctx.Provider>;
}

/** Mumbai | Bengaluru tab bar. */
export function CampusTabBar({ className = "" }: { className?: string }) {
  const { campus, set } = useContext(Ctx);
  return (
    <div
      role="tablist"
      aria-label="Campus"
      className={`${styles.campusTabs} ${className}`}
    >
      {CAMPUSES.map((c) => (
        <button
          key={c.id}
          type="button"
          role="tab"
          aria-selected={campus === c.id}
          className={
            campus === c.id ? styles.campusTabActive : styles.campusTab
          }
          onClick={() => set(c.id)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

/** Both panels stay mounted (so the page reveal animation sees them); the inactive one is hidden. */
export function CampusPanels({
  mumbai,
  bengaluru,
}: {
  mumbai: ReactNode;
  bengaluru: ReactNode;
}) {
  const { campus } = useContext(Ctx);
  return (
    <>
      <div hidden={campus !== "mumbai"}>{mumbai}</div>
      <div hidden={campus !== "bengaluru"}>{bengaluru}</div>
    </>
  );
}
