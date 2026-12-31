"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRightLeft, CheckCircle2, Megaphone, Pin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  AnnouncementReadRow,
  AnnouncementRow,
  ClassRow,
  DeviceRow,
  GameRow,
  ProfileRow,
  SessionRow,
  StudentRow,
  TrainingItemRow,
} from "@/components/wonder/shared";

export function OwnerChartsPanel(props: {
  sessions: Array<SessionRow>;
  games: Array<GameRow>;
  classes: Array<ClassRow>;
  devices: Array<DeviceRow>;
}): ReactElement {
  const [rangeDays, setRangeDays] = useState<7 | 30>(30);
  const [topicFilter, setTopicFilter] = useState("all");

  const usageSeries = useMemo(() => {
    const now = new Date();
    const buckets = new Map<string, number>();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      buckets.set(key, 0);
    }
    for (const s of props.sessions) {
      const key = s.started_at.slice(0, 10);
      if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return Array.from(buckets.entries()).map(([date, count]) => ({
      day: date.slice(5),
      sessions: count,
    }));
  }, [props.sessions, rangeDays]);

  const topics = useMemo(
    () => Array.from(new Set(props.games.map((g) => g.topic))).sort(),
    [props.games],
  );

  const popularData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of props.sessions) {
      counts.set(s.game_id, (counts.get(s.game_id) ?? 0) + 1);
    }
    return props.games
      .filter((g) => topicFilter === "all" || g.topic === topicFilter)
      .map((g) => ({
        name: g.title_en.length > 16 ? `${g.title_en.slice(0, 15)}…` : g.title_en,
        sessions: counts.get(g.id) ?? 0,
      }))
      .sort((a, b) => b.sessions - a.sessions)
      .slice(0, 6);
  }, [props.games, props.sessions, topicFilter]);

  const deviceDonut = useMemo(() => {
    const available = props.devices.filter((d) => d.status === "available").length;
    const inUse = props.devices.filter((d) => d.status === "in_use").length;
    const attention = props.devices.filter((d) => d.status === "needs_attention").length;
    return [
      { name: "Available", value: available, fill: "var(--color-chart-1)" },
      { name: "In use", value: inUse, fill: "var(--color-chart-3)" },
      { name: "Needs attention", value: attention, fill: "var(--color-chart-2)" },
    ].filter((d) => d.value > 0);
  }, [props.devices]);

  const gameTopicById = useMemo(
    () => new Map(props.games.map((g) => [g.id, g.topic])),
    [props.games],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ww-panel p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="ww-display text-lg">Sessions over time</h3>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={rangeDays === 7 ? "secondary" : "ghost"}
                onClick={() => setRangeDays(7)}
              >
                7d
              </Button>
              <Button
                size="sm"
                variant={rangeDays === 30 ? "secondary" : "ghost"}
                onClick={() => setRangeDays(30)}
              >
                30d
              </Button>
            </div>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={usageSeries}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  stroke="var(--color-chart-1)"
                  fill="var(--color-chart-1)"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ww-panel p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="ww-display text-lg">Popular activities</h3>
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs"
            >
              <option value="all">All topics</option>
              {topics.map((tp) => (
                <option key={tp} value={tp}>
                  {tp}
                </option>
              ))}
            </select>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={115} />
                <Tooltip />
                <Bar dataKey="sessions" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
        <div className="ww-panel p-5">
          <h3 className="ww-display mb-3 text-lg">Topic coverage by class</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Topic</th>
                  {props.classes.map((c) => (
                    <th key={c.id} className="px-2 py-2 text-center font-semibold">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topics.map((topic) => (
                  <tr key={topic} className="border-b border-border/50">
                    <td className="py-2 pr-3 font-medium text-foreground">{topic}</td>
                    {props.classes.map((c) => {
                      const count = props.sessions.filter(
                        (s) => s.class_id === c.id && gameTopicById.get(s.game_id) === topic,
                      ).length;
                      return (
                        <td key={c.id} className="px-2 py-2 text-center">
                          <span
                            className={`inline-flex min-w-8 items-center justify-center rounded-md px-2 py-0.5 font-semibold ${
                              count === 0
                                ? "bg-muted text-muted-foreground"
                                : count >= 2
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-accent text-accent-foreground"
                            }`}
                          >
                            {count}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ww-panel p-5">
          <h3 className="ww-display mb-2 text-lg">Device readiness</h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceDonut}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {deviceDonut.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
            {deviceDonut.map((d) => (
              <span key={d.name} className="font-medium text-muted-foreground">
                {d.name}: <strong className="text-foreground">{d.value}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OwnerAnnouncementsSection(props: {
  announcements: Array<AnnouncementRow>;
  reads: Array<AnnouncementReadRow>;
  teachers?: Array<ProfileRow>;
  teacherCount: number;
  onCreate: (
    title: string,
    body: string,
    pinned: boolean,
    targetTeacherId?: string,
  ) => Promise<void>;
  onTogglePin: (id: string, pinned: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}): ReactElement {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [targetTeacherId, setTargetTeacherId] = useState("");

  const teacherList = props.teachers ?? [];

  return (
    <div className="space-y-6">
      <div className="ww-panel p-5">
        <h3 className="ww-display mb-3 flex items-center gap-2 text-lg">
          <Megaphone className="h-4 w-4 text-primary" /> Send announcement or teacher message
        </h3>
        <div className="space-y-3">
          {teacherList.length > 0 && (
            <label className="block text-xs font-semibold text-muted-foreground">
              Send to
              <select
                value={targetTeacherId}
                onChange={(e) => setTargetTeacherId(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="">All Teachers ({teacherList.length})</option>
                {teacherList.map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    Direct message → {tc.display_name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              targetTeacherId ? "Message subject (e.g. Tomorrow's circle time)" : "Announcement title"
            }
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder={
              targetTeacherId
                ? "Write a direct message for this teacher…"
                : "Write a clear message for all teachers…"
            }
            className="w-full rounded-md border border-input bg-background p-3 text-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
              />
              Pin to top of Teacher Home
            </label>
            <Button
              disabled={!title.trim() || !body.trim()}
              onClick={async () => {
                await props.onCreate(
                  title.trim(),
                  body.trim(),
                  pinned,
                  targetTeacherId || undefined,
                );
                setTitle("");
                setBody("");
                setPinned(false);
              }}
            >
              <Plus className="h-4 w-4" />
              {targetTeacherId ? "Send to Teacher" : "Post Announcement"}
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {props.announcements.length === 0 ? (
          <div className="ww-panel p-8 text-center text-sm text-muted-foreground">
            No announcements posted yet. Use the form above to notify all teachers or send a direct
            message.
          </div>
        ) : (
          props.announcements.map((a) => {
            const readCount = props.reads.filter((r) => r.announcement_id === a.id).length;
            const isDirect = a.title.startsWith("[To: ");
            return (
              <div key={a.id} className="ww-panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {a.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                          <Pin className="h-3 w-3" /> Pinned
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isDirect
                            ? "bg-sky-50 text-sky-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isDirect ? "Direct Message" : "All Teachers"}
                      </span>
                      <h4 className="font-semibold text-foreground">{a.title}</h4>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{a.body}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(a.created_at).toLocaleDateString()} · Read by {readCount} /{" "}
                      {isDirect ? 1 : Math.max(1, props.teacherCount)} teacher(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void props.onTogglePin(a.id, !a.pinned)}
                    >
                      {a.pinned ? "Unpin" : "Pin"}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => void props.onDelete(a.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function OwnerTrainingSection(props: {
  teachers: Array<ProfileRow>;
  items: Array<TrainingItemRow>;
  onAdd: (teacherId: string, topic: string, dueDate: string) => Promise<void>;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}): ReactElement {
  const [teacherId, setTeacherId] = useState(props.teachers[0]?.id ?? "");
  const [topic, setTopic] = useState("");
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="ww-panel p-5">
        <h3 className="ww-display mb-3 text-lg">Assign teacher training topic</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto_auto]">
          <select
            value={teacherId || props.teachers[0]?.id || ""}
            onChange={(e) => setTeacherId(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {props.teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.display_name}
              </option>
            ))}
          </select>
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Running pairs sessions smoothly"
          />
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <Button
            disabled={!topic.trim() || !(teacherId || props.teachers[0]?.id)}
            onClick={async () => {
              const tid = teacherId || props.teachers[0]?.id || "";
              if (!tid) return;
              await props.onAdd(tid, topic.trim(), dueDate);
              setTopic("");
            }}
          >
            Add
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {props.items.map((item) => {
          const teacher = props.teachers.find((t) => t.id === item.teacher_id);
          const done = item.status === "completed";
          const overdue = !done && item.due_date !== null && item.due_date < today;
          return (
            <div
              key={item.id}
              className="ww-panel flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <p className={`font-medium ${done ? "line-through text-muted-foreground" : ""}`}>
                  {item.topic}
                </p>
                <p className="text-xs text-muted-foreground">
                  {teacher?.display_name ?? "Teacher"} · Due {item.due_date ?? "Flexible"}
                  {overdue && (
                    <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
                      Overdue
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={done ? "secondary" : "outline"}
                  onClick={() => void props.onToggle(item.id, !done)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> {done ? "Completed" : "Mark done"}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => void props.onDelete(item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function YearRolloverCard(props: {
  classes: Array<ClassRow>;
  students: Array<StudentRow>;
  onPromoteClass: (fromClassId: string, toClassId: string) => Promise<void>;
}): ReactElement {
  const [fromId, setFromId] = useState(props.classes[0]?.id ?? "");
  const [toId, setToId] = useState(props.classes[1]?.id ?? "");
  const [confirming, setConfirming] = useState(false);

  const activeCount = props.students.filter((s) => s.class_id === fromId && s.active).length;

  return (
    <div className="ww-panel p-5">
      <h3 className="ww-display flex items-center gap-2 text-lg">
        <ArrowRightLeft className="h-4 w-4 text-primary" /> Academic year rollover
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Promote all active students from one class to the next class for the new school year.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <select
          value={fromId}
          onChange={(e) => {
            setFromId(e.target.value);
            setConfirming(false);
          }}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          {props.classes.map((c) => (
            <option key={c.id} value={c.id}>
              From: {c.name}
            </option>
          ))}
        </select>
        <select
          value={toId}
          onChange={(e) => {
            setToId(e.target.value);
            setConfirming(false);
          }}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          {props.classes.map((c) => (
            <option key={c.id} value={c.id}>
              To: {c.name}
            </option>
          ))}
        </select>
        {!confirming ? (
          <Button
            variant="outline"
            disabled={!fromId || !toId || fromId === toId || activeCount === 0}
            onClick={() => setConfirming(true)}
          >
            Promote {activeCount} children
          </Button>
        ) : (
          <Button
            onClick={async () => {
              await props.onPromoteClass(fromId, toId);
              setConfirming(false);
            }}
          >
            Confirm promotion
          </Button>
        )}
      </div>
    </div>
  );
}