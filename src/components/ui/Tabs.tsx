"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TabsProps {
  tabs: {
    id: string;
    label: string;
    content: React.ReactNode;
  }[];
  defaultTab?: string;
  className?: string;
}

export function Tabs({
  tabs,
  defaultTab,
  className,
}: TabsProps) {
  const [activeTab, setActiveTab] = React.useState(
    defaultTab && tabs.some((tab) => tab.id === defaultTab)
      ? defaultTab
      : tabs[0]?.id,
  );
  const generatedId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => {
    if (!tabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(tabs[0]?.id);
    }
  }, [activeTab, tabs]);

  const activeContent = tabs.find(
    (tab) => tab.id === activeTab,
  )?.content;

  const getTabId = (id: string) => `${generatedId}-tab-${id}`;
  const getPanelId = (id: string) => `${generatedId}-panel-${id}`;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
    if (currentIndex < 0 || tabs.length === 0) return;

    let nextIndex: number | undefined;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label="Tabs"
        onKeyDown={handleKeyDown}
        className="flex gap-1 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950 p-1"
      >
        {tabs.map((tab, index) => {
          const active = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={getTabId(tab.id)}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={getPanelId(tab.id)}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                "focus:outline-none focus:ring-2 focus:ring-indigo-500",
                active
                  ? "bg-neutral-800 text-white shadow-sm"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-white",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div
          id={getPanelId(activeTab)}
          role="tabpanel"
          aria-labelledby={getTabId(activeTab)}
          tabIndex={0}
          className="mt-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {activeContent}
        </div>
      )}
    </div>
  );
}
