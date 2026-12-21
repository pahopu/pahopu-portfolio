"use client";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import * as React from "react";

export interface ResponsiveModalApi {
  close: () => void;
}

interface ResponsiveModalProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  /** Decorative illustration beside the title (hidden from assistive tech by the caller). */
  art?: React.ReactNode;
  /** Fixed block under the title (e.g. an info strip). */
  meta?: React.ReactNode;
  content: React.ReactNode;
  /** Action row pinned to the bottom of the dialog / sheet. */
  footer?: (api: ResponsiveModalApi) => React.ReactNode;
  closeLabel?: string;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function ResponsiveModal({
  children,
  title,
  description,
  art,
  meta,
  content,
  footer,
  closeLabel = "Close",
  onOpenChange,
  className,
}: ResponsiveModalProps) {
  const [open, setOpen] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const titleRef = React.useRef<HTMLHeadingElement>(null);

  const handleOpenChange = React.useCallback(
    (v: boolean) => {
      if (!v) {
        // Prevent smooth-scroll from animating vaul's scroll-position restoration
        document.documentElement.style.scrollBehavior = "auto";
        setTimeout(() => { document.documentElement.style.scrollBehavior = ""; }, 300);
      }
      setOpen(v);
      onOpenChange?.(v);
    },
    [onOpenChange]
  );

  const api = React.useMemo(() => ({ close: () => handleOpenChange(false) }), [handleOpenChange]);

  // Screen-reader users land on the dialog title, not on whichever control happens to be first
  const focusTitle = React.useCallback((e: Event) => {
    e.preventDefault();
    titleRef.current?.focus();
  }, []);

  const titleClass = "focus:outline-none";

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent
          onOpenAutoFocus={focusTitle}
          closeLabel={closeLabel}
          closeClassName="right-3 top-3 size-9 flex items-center justify-center rounded-full bg-background text-foreground opacity-100 shadow-md border"
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn("max-w-4xl max-h-[90vh] h-auto flex flex-col overflow-hidden p-0 gap-0", className)}
        >
          <div className="flex shrink-0 items-start gap-5 px-6 pt-5 pb-4">
            {art && <div className="w-64 shrink-0">{art}</div>}
            <div className="min-w-0 flex-1 pr-10">
              <DialogHeader>
                <DialogTitle ref={titleRef} tabIndex={-1} className={cn("text-2xl font-bold leading-tight", titleClass)}>
                  {title}
                </DialogTitle>
                {description && <DialogDescription className="text-base">{description}</DialogDescription>}
              </DialogHeader>
              {meta && <div className="mt-3">{meta}</div>}
            </div>
          </div>
          <div className="flex-1 min-h-0 flex flex-col px-6 border-t">{content}</div>
          {footer && <div className="shrink-0 border-t px-6 py-3 bg-background">{footer(api)}</div>}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} dismissible={false}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent
        noHandle
        className="flex flex-col h-dvh mt-0 rounded-none border-t-0"
        aria-describedby={undefined}
        onOpenAutoFocus={focusTitle}
        onEscapeKeyDown={api.close}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex shrink-0 items-start gap-3 bg-background px-4 pt-4 pb-3">
          {art && <div className="mt-1 w-32 shrink-0">{art}</div>}
          <DrawerHeader className="min-w-0 flex-1 p-0 pr-11 text-left">
            <DrawerTitle ref={titleRef} tabIndex={-1} className={cn("text-xl font-bold leading-tight", titleClass)}>
              {title}
            </DrawerTitle>
            {description && <DrawerDescription>{description}</DrawerDescription>}
          </DrawerHeader>
        </div>
        {meta && <div className="px-4 pb-3 shrink-0">{meta}</div>}

        <div className="flex-1 min-h-0 flex flex-col px-4 border-t">{content}</div>

        {footer && <DrawerFooter className="shrink-0 border-t px-3 py-2 bg-background">{footer(api)}</DrawerFooter>}

        {/* vaul ignores its own close requests when dismissible={false}, so close through our state */}
        <button
          type="button"
          onClick={api.close}
          aria-label={closeLabel}
          className="absolute right-2 top-2 z-20 flex size-11 items-center justify-center rounded-full border bg-background text-foreground shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
        >
          <X aria-hidden className="size-5" />
        </button>
      </DrawerContent>
    </Drawer>
  );
}
