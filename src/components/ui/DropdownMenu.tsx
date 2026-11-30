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
  /** Pass one interactive element (such as Button) or plain text as the trigger. */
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

  React.useEffect(() => {
    if (!open) return;

    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuRef.current?.querySelector<HTMLElement>('[aria-haspopup="menu"]')?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const triggerElement = React.isValidElement<React.HTMLAttributes<HTMLElement>>(trigger)
    ? (() => {
        const element = trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>;
        const isNativeInteractive =
          typeof element.type === "string" &&
          ["a", "button", "input", "select", "summary", "textarea"].includes(
            element.type,
          );
        const needsButtonSemantics =
          typeof element.type === "string" && !isNativeInteractive;
        const originalOnClick = element.props.onClick;
        const originalOnKeyDown = element.props.onKeyDown;

        return React.cloneElement(element, {
          "aria-haspopup": "menu",
          "aria-expanded": open,
          ...(needsButtonSemantics
            ? {
                role: "button",
                tabIndex: element.props.tabIndex ?? 0,
                onKeyDown: (event) => {
                  originalOnKeyDown?.(event);
                  if (event.defaultPrevented) return;

                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setOpen((value) => !value);
                  }
                },
              }
            : {}),
          onClick: (event) => {
            originalOnClick?.(event);
            if (!event.defaultPrevented) {
              setOpen((value) => !value);
            }
          },
        });
      })()
    : (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {trigger}
        </button>
      );

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      {triggerElement}

      {open && (
        <div
          role="menu"
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
            const menuItems = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])'));
            if (menuItems.length === 0) return;
            const currentIndex = menuItems.indexOf(document.activeElement as HTMLButtonElement);
            let nextIndex = currentIndex;
            if (event.key === "ArrowDown") nextIndex = (currentIndex + 1 + menuItems.length) % menuItems.length;
            else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = menuItems.length - 1;
            event.preventDefault();
            menuItems[nextIndex]?.focus();
          }}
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
              onClose={() => setOpen(false)}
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
  const hasSubmenu = Boolean(item.submenu?.length);

  const handleSelect = () => {
    if (item.disabled) return;

    if (hasSubmenu) {
      setSubmenuOpen((value) => !value);
      return;
    }

    item.onSelect?.();
    onClose();
  };

  return (
    <div className="relative">
      <button
        type="button"
        role="menuitem"
        disabled={item.disabled}
        onClick={handleSelect}
        onMouseEnter={() => hasSubmenu && setSubmenuOpen(true)}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500",
          item.destructive
            ? "text-red-400 hover:bg-red-500/10"
            : "text-neutral-200 hover:bg-neutral-800",
          item.disabled && "cursor-not-allowed opacity-40",
        )}
      >
        {item.checked ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <span className="h-4 w-4 shrink-0" />
        )}

        <span className="min-w-0 flex-1">{item.label}</span>

        {hasSubmenu && (
          <ChevronRight
            className="h-4 w-4 shrink-0 text-neutral-500"
            aria-hidden="true"
          />
        )}
      </button>

      {hasSubmenu && submenuOpen && (
        <div
          role="menu"
          className="absolute left-full top-0 z-50 ml-1 min-w-48 rounded-xl border border-neutral-800 bg-neutral-950 p-1 shadow-2xl"
        >
          {item.submenu?.map((subitem) => (
            <MenuItem
              key={subitem.id}
              item={subitem}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </div>
  );
}
