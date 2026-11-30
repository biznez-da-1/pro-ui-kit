"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "left",
  className,
}: PopoverProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const popoverId = React.useId();
  const triggerId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onOpenChange(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
        containerRef.current
          ?.querySelector<HTMLElement>("[data-popover-trigger]")
          ?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  const triggerProps = {
    id: triggerId,
    "data-popover-trigger": true,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open,
    "aria-controls": popoverId,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      const original = (
        trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>
      ).props.onClick;
      original?.(event);
      if (!event.defaultPrevented) onOpenChange(!open);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      const original = (
        trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>
      ).props.onKeyDown;
      original?.(event);
      if (event.defaultPrevented) return;

      const tagName = (event.currentTarget as HTMLElement).tagName;
      const isNativeKeyboardControl =
        tagName === "BUTTON" ||
        tagName === "A" ||
        tagName === "INPUT" ||
        tagName === "SELECT" ||
        tagName === "TEXTAREA";

      if (
        !isNativeKeyboardControl &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    },
  };

  const canCloneTrigger =
    React.isValidElement<React.HTMLAttributes<HTMLElement>>(trigger) &&
    trigger.type !== React.Fragment;

  const renderedTrigger = canCloneTrigger
    ? React.cloneElement(
        trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>,
        {
          ...triggerProps,
          role:
            (trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>)
              .props.role ??
            (["button", "a"].includes(String(trigger.type))
              ? undefined
              : "button"),
          tabIndex:
            (trigger as React.ReactElement<React.HTMLAttributes<HTMLElement>>)
              .props.tabIndex ??
            (["button", "a"].includes(String(trigger.type)) ? undefined : 0),
        },
      )
    : (
      <button
        type="button"
        data-popover-trigger
        id={triggerId}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => onOpenChange(!open)}
      >
        {trigger}
      </button>
    );

  return (
    <div ref={containerRef} className="relative inline-block">
      {renderedTrigger}

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-labelledby={triggerId}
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
