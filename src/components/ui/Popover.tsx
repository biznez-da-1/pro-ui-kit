"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pass one interactive element (such as Button) or plain text as the trigger. */
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "center" | "right";
  label?: string;
  className?: string;
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "left",
  label = "Popover",
  className,
}: PopoverProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onOpenChange(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  const triggerElement =
    React.isValidElement<React.HTMLAttributes<HTMLElement>>(trigger) &&
    trigger.type !== React.Fragment
      ? (() => {
          const isNativeInteractive =
            typeof trigger.type === "string" &&
            ["a", "button", "input", "select", "summary", "textarea"].includes(
              trigger.type,
            );
          const needsButtonSemantics =
            typeof trigger.type === "string" && !isNativeInteractive;
          const originalOnClick = trigger.props.onClick;
          const originalOnKeyDown = trigger.props.onKeyDown;

          return React.cloneElement(trigger, {
            "aria-haspopup": "dialog",
            "aria-expanded": open,
            ...(needsButtonSemantics
              ? {
                  role: "button",
                  tabIndex: trigger.props.tabIndex ?? 0,
                  onKeyDown: (event) => {
                    originalOnKeyDown?.(event);

                    if (event.defaultPrevented) return;

                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenChange(!open);
                    }
                  },
                }
              : {}),
            onClick: (event) => {
              originalOnClick?.(event);

              if (!event.defaultPrevented) {
                onOpenChange(!open);
              }
            },
          });
        })()
      : (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => onOpenChange(!open)}
          >
            {trigger}
          </button>
        );

  return (
    <div ref={containerRef} className="relative inline-block">
      {triggerElement}

      {open && (
        <div
          role="dialog"
          aria-label={label}
          className={cn(
            "absolute z-50 mt-2 min-w-64 rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-white shadow-2xl",
            align === "left" && "left-0",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "right" && "right-0",
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
