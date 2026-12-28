"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ClipboardCheck,
  Coins,
  Compass,
  Gamepad2,
  GraduationCap,
  Home,
  LayoutDashboard,
  Megaphone,
  MoreHorizontal,
  Play,
  School,
  Search,
  Settings,
  Sparkles,
  Tablet,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { navLabel } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import type {
  ClassRow,
  DeviceRow,
  GameRow,
  NotificationRow,
  ProfileRow,
  Role,
  StudentRow,
} from "@/components/wonder/shared";

export function navIcon(item: string): ReactElement {
  const cls = "h-4 w-4 shrink-0";
  switch (item) {
    case "Dashboard":
      return <LayoutDashboard className={cls} />;
    case "Introduction":
      return <Sparkles className={cls} />;
    case "Finance":
      return <Coins className={cls} />;
    case "Setup Plan":
      return <Compass className={cls} />;
    case "Home":
      return <Home className={cls} />;
    case "Teachers":
      return <GraduationCap className={cls} />;
    case "Students":
    case "Classes":
    case "Classes & Students":
    case "My Classes":
      return <School className={cls} />;
    case "Games":
    case "Game Library":
    case "Lessons & Games":
      return <Gamepad2 className={cls} />;
    case "Assignments":
    case "Weekly Plan":
    case "My Sessions":
      return <CalendarDays className={cls} />;
    case "Profile":
      return <Users className={cls} />;
    case "Announcements":
      return <Megaphone className={cls} />;
    case "Training":
      return <ClipboardCheck className={cls} />;
    case "Devices":
      return <Tablet className={cls} />;
    case "Reports":
    case "Progress":
      return <BarChart3 className={cls} />;
    case "Start Session":
      return <Play className={cls} />;
    case "Settings":
      return <Settings className={cls} />;
    default:
      return <BookOpen className={cls} />;
  }
}

export function GlobalSearchDialog(props: {
  open: boolean;
  onClose: () => void;
  mode: Role;
  language: Language;
  teachers: Array<ProfileRow>;
  students: Array<StudentRow>;
  classes: Array<ClassRow>;
  games: Array<GameRow>;
  onSelectSection: (section: string) => void;
}): ReactElement | null {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!props.open) setQuery("");
  }, [props.open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: Array<{ id: string; group: string; title: string; subtitle: string; target: string }> = [];
    for (const c of props.classes) {
      if (c.name.toLowerCase().includes(q)) {
        list.push({
          id: `c-${c.id}`,
          group: "Class",
          title: c.name,
          subtitle: `Ages ${c.age_group}`,
          target: props.mode === "owner" ? "Classes & Students" : "My Classes",
        });
      }
    }
    for (const s of props.students) {
      if (s.display_name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) {
        list.push({
          id: `s-${s.id}`,
          group: "Student",
          title: `${s.display_name} (${s.code})`,
          subtitle: s.active ? "Active" : "Archived",
          target: props.mode === "owner" ? "Classes & Students" : "My Classes",
        });
      }
    }
    for (const g of props.games) {
      if (
        g.title_en.toLowerCase().includes(q) ||
        g.title_hi.toLowerCase().includes(q) ||
        g.topic.toLowerCase().includes(q)
      ) {
        list.push({
          id: `g-${g.id}`,
          group: "Activity",
          title: props.language === "hi" ? g.title_hi : g.title_en,
          subtitle: `${g.topic} · Ages ${g.age_min}–${g.age_max}`,
          target: props.mode === "owner" ? "Games" : "Lessons & Games",
        });
      }
    }
    if (props.mode === "owner") {
      for (const t of props.teachers) {
        if (t.display_name.toLowerCase().includes(q)) {
          list.push({
            id: `t-${t.id}`,
            group: "Teacher",
            title: t.display_name,
            subtitle: t.is_active ? "Active teacher" : "Disabled",
            target: "Teachers",
          });
        }
      }
    }
    return list.slice(0, 12);
  }, [query, props.classes, props.students, props.games, props.teachers, props.mode, props.language]);

  if (!props.open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 p-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={props.onClose}
    >
      <div
        className="ww-panel w-full max-w-lg p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              props.language === "hi"
                ? "कक्षा, बच्चा, शिक्षक या गतिविधि खोजें…"
                : "Search classes, students, teachers, or activities…"
            }
            className="border-0 shadow-none focus-visible:ring-0"
          />
          <Button variant="ghost" size="icon" onClick={props.onClose} aria-label="Close search">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-3 max-h-80 space-y-1 overflow-y-auto">
          {query.trim() === "" ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Type a student code (W-101), class name, or activity title.
            </p>
          ) : results.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No matching items found.</p>
          ) : (
            results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  props.onSelectSection(r.target);
                  props.onClose();
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
              >
                <div>
                  <p className="font-medium text-foreground">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.subtitle}</p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {r.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function NotificationsBell(props: {
  notifications: Array<NotificationRow>;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onNavigate: (section: string) => void;
}): ReactElement {
  const [open, setOpen] = useState(false);
  const unread = props.notifications.filter((n) => n.read_at === null);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unread.length} unread)`}
        className="relative"
      >
        <Bell className="h-4 w-4" />
        {unread.length > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 rounded-full bg-destructive" />
        )}
      </Button>
      {open && (
        <div className="ww-panel absolute right-0 top-11 z-40 w-80 p-3 shadow-lg sm:w-96">
          <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
            <p className="text-sm font-semibold">Notifications</p>
            <div className="flex items-center gap-1">
              {unread.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => void props.onMarkAllRead()}>
                  <CheckCheck className="h-3.5 w-3.5" /> Read all
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {props.notifications.length === 0 ? (
              <p className="py-5 text-center text-xs text-muted-foreground">All caught up.</p>
            ) : (
              props.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-md border p-2.5 text-sm ${
                    n.read_at === null ? "border-primary/30 bg-accent/60" : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      className="text-left"
                      onClick={() => {
                        if (n.read_at === null) void props.onMarkRead(n.id);
                        if (n.link) props.onNavigate(n.link);
                        setOpen(false);
                      }}
                    >
                      <p className="font-medium text-foreground">{n.title}</p>
                      {n.body && <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>}
                    </button>
                    {n.read_at === null && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function QuickIssueModal(props: {
  open: boolean;
  onClose: () => void;
  devices: Array<DeviceRow>;
  onSubmit: (deviceId: string, description: string) => Promise<void>;
}): ReactElement | null {
  const [deviceId, setDeviceId] = useState(props.devices[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (props.open && !deviceId && props.devices[0]) {
      setDeviceId(props.devices[0].id);
    }
  }, [props.open, deviceId, props.devices]);

  if (!props.open) return null;

  async function handleSubmit() {
    if (!deviceId || !description.trim()) return;
    setSaving(true);
    await props.onSubmit(deviceId, description.trim());
    setDescription("");
    setSaving(false);
    props.onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Report device issue"
      onClick={props.onClose}
    >
      <div
        className="ww-panel w-full max-w-md rounded-b-none rounded-t-2xl p-5 shadow-xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="ww-display flex items-center gap-2 text-lg">
            <Wrench className="h-4 w-4 text-secondary-foreground" /> Report a device issue
          </h3>
          <Button variant="ghost" size="icon" onClick={props.onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="space-y-3">
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {props.devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label} ({d.device_type})
              </option>
            ))}
          </select>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Speaker quiet, screen cracked, low battery"
            className="h-11"
          />
          <Button
            className="h-11 w-full"
            disabled={saving || !deviceId || !description.trim()}
            onClick={() => void handleSubmit()}
          >
            {saving ? "Sending…" : "Send report to Owner"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MobileBottomNav(props: {
  mode: Role;
  language: Language;
  section: string;
  allItems: ReadonlyArray<string>;
  onSelect: (item: string) => void;
}): ReactElement {
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems =
    props.mode === "owner"
      ? ["Dashboard", "Classes & Students", "Finance", "Setup Plan"]
      : ["Home", "My Classes", "Start Session", "Game Library", "Progress"];
  const overflowItems = props.allItems.filter((item) => !primaryItems.includes(item));

  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-foreground/40 sm:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="ww-panel w-full rounded-b-none rounded-t-2xl p-5 pb-24"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="ww-display text-lg">More sections</p>
              <Button variant="ghost" size="icon" onClick={() => setMoreOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {overflowItems.map((item) => (
                <Button
                  key={item}
                  variant={props.section === item ? "secondary" : "outline"}
                  className="h-12 justify-start gap-2"
                  onClick={() => {
                    props.onSelect(item);
                    setMoreOpen(false);
                  }}
                >
                  {navIcon(item)}
                  <span className="truncate">{navLabel(item, props.language)}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile navigation"
        className="ww-no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur-xs sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5 items-center px-1 py-1.5">
          {primaryItems.map((item) => {
            const isFab = props.mode === "teacher" && item === "Start Session";
            const active = props.section === item;
            if (isFab) {
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => props.onSelect(item)}
                  aria-label={navLabel(item, props.language)}
                  className="mx-auto -mt-5 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
                >
                  <Play className="h-5 w-5" />
                </button>
              );
            }
            return (
              <button
                key={item}
                type="button"
                onClick={() => props.onSelect(item)}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md px-1 text-[11px] font-medium ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {navIcon(item)}
                <span className="max-w-full truncate">{navLabel(item, props.language)}</span>
              </button>
            );
          })}
          {props.mode === "owner" && (
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md px-1 text-[11px] font-medium text-muted-foreground"
            >
              <MoreHorizontal className="h-4 w-4" />
              <span>More</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}