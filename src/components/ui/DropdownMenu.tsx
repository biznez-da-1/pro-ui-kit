"use client";

import * as React from "react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DropdownMenuItem {
  id: string;
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  checked?: boolean;
  destructive?: boolean;
  submenu?: DropdownMenuItem[];
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  align?: "left" | "right";
  className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  align = "right",
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const closeMenu = React.useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;

    const firstItem = menuRef.current?.querySelector<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled)',
    );
    firstItem?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, closeMenu]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const activeMenu = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="menu"]',
    );
    const menuItems = Array.from(
      activeMenu?.querySelectorAll<HTMLButtonElement>(
        ':scope > div > button[role="menuitem"]:not(:disabled)',
      ) ?? [],
    );
    const currentIndex = menuItems.indexOf(
      document.activeElement as HTMLButtonElement,
    );

    let nextIndex: number | undefined;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % menuItems.length;
    if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = menuItems.length - 1;

    if (nextIndex !== undefined && menuItems.length > 0) {
      event.preventDefault();
      menuItems[nextIndex]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "Tab") {
      closeMenu();
    }
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if ((event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={handleMenuKeyDown}
          className={cn(
            "absolute z-50 mt-2 min-w-48 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 p-1 shadow-2xl",
            align === "right" ? "right-0" : "left-0",
            className,
          )}
        >
          {items.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onClose={() => closeMenu(true)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MenuItem({
  item,
  onClose,
}: {
  item: DropdownMenuItem;
  onClose: () => void;
}) {
  const [submenuOpen, setSubmenuOpen] = React.useState(false);
  const submenuRef = React.useRef<HTMLDivElement>(null);
  const itemRef = React.useRef<HTMLButtonElement>(null);
  const hasSubmenu = Boolean(item.submenu?.length);

  const handleSelect = () => {
    if (item.disabled) return;
    if (hasSubmenu) {
      if (!submenuOpen) {
        requestAnimationFrame(() => {
          submenuRef.current
            ?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
            ?.focus();
        });
      }
      setSubmenuOpen((value) => !value);
      return;
    }
    item.onSelect?.();
    onClose();
  };

  return (
    <div className="relative">
      <button
        ref={itemRef}
        type="button"
        role="menuitem"
        disabled={item.disabled}
        aria-haspopup={hasSubmenu ? "menu" : undefined}
        aria-expanded={hasSubmenu ? submenuOpen : undefined}
        onClick={handleSelect}
        onMouseEnter={() => hasSubmenu && setSubmenuOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" && hasSubmenu) {
            event.preventDefault();
            setSubmenuOpen(true);
            requestAnimationFrame(() => {
              submenuRef.current
                ?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
                ?.focus();
            });
          }
        }}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500",
          item.destructive ? "text-red-400 hover:bg-red-500/10" : "text-neutral-200 hover:bg-neutral-800",
          item.disabled && "cursor-not-allowed opacity-40",
        )}
      >
        {item.checked ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <span className="h-4 w-4 shrink-0" />
        )}
        <span className="min-w-0 flex-1">{item.label}</span>
        {hasSubmenu && <ChevronRight className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />}
      </button>

      {hasSubmenu && submenuOpen && (
        <div
          ref={submenuRef}
          role="menu"
          onKeyDown={(event) => {
            const activeMenu = (event.target as HTMLElement).closest('[role="menu"]');
            if (event.key === "ArrowLeft" && activeMenu === event.currentTarget) {
              event.preventDefault();
              setSubmenuOpen(false);
              itemRef.current?.focus();
            }
          }}
          className="absolute left-full top-0 z-50 ml-1 min-w-48 rounded-xl border border-neutral-800 bg-neutral-950 p-1 shadow-2xl"
        >
          {item.submenu?.map((subitem) => (
            <MenuItem key={subitem.id} item={subitem} onClose={onClose} />
          ))}
        </div>
      )}
    </div>
  );
}
