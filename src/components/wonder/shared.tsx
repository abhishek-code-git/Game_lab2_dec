"use client";

import type { ReactElement } from "react";
import type { Database } from "@/integrations/supabase/types";

export type Role = "owner" | "teacher";
export type ClassRow = Database["public"]["Tables"]["classes"]["Row"];
export type StudentRow = Database["public"]["Tables"]["students"]["Row"];
export type GameRow = Database["public"]["Tables"]["games"]["Row"];
export type DeviceRow = Database["public"]["Tables"]["devices"]["Row"];
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type SessionRow = Database["public"]["Tables"]["sessions"]["Row"];
export type IssueRow = Database["public"]["Tables"]["device_issues"]["Row"];
export type AssignmentRow = Database["public"]["Tables"]["assignments"]["Row"];
export type ObservationRow = Database["public"]["Tables"]["observations"]["Row"];
export type ResponseRow = Database["public"]["Tables"]["responses"]["Row"];
export type RoutineCheckRow = Database["public"]["Tables"]["device_routine_checks"]["Row"];
export type ActivityRow = Database["public"]["Tables"]["activity_log"]["Row"];
export type ClassTeacherRow = Database["public"]["Tables"]["class_teachers"]["Row"];
export type SessionStudentRow = Database["public"]["Tables"]["session_students"]["Row"];
export type StickerRow = Database["public"]["Tables"]["stickers"]["Row"];
export type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];
export type AnnouncementReadRow = Database["public"]["Tables"]["announcement_reads"]["Row"];
export type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];
export type TrainingItemRow = Database["public"]["Tables"]["training_items"]["Row"];
export type StudentGroupRow = Database["public"]["Tables"]["student_groups"]["Row"];
export type PortfolioRow = Database["public"]["Tables"]["child_portfolios"]["Row"];
export type LessonPlanDbRow = Database["public"]["Tables"]["curriculum_lesson_plans"]["Row"];

export const STICKER_CATALOG = [
  { key: "star", emoji: "⭐", en: "Shining Star", hi: "चमकता तारा" },
  { key: "rainbow", emoji: "🌈", en: "Rainbow Explorer", hi: "इंद्रधनुष खोजकर्ता" },
  { key: "butterfly", emoji: "🦋", en: "Gentle Butterfly", hi: "सुंदर तितली" },
  { key: "sprout", emoji: "🌱", en: "Little Gardener", hi: "नन्हा माली" },
  { key: "sun", emoji: "☀️", en: "Sunny Helper", hi: "सूरज मित्र" },
  { key: "owl", emoji: "🦉", en: "Curious Owl", hi: "जिज्ञासु उल्लू" },
  { key: "music", emoji: "🎵", en: "Happy Listener", hi: "मधुर श्रोता" },
  { key: "book", emoji: "📖", en: "Story Friend", hi: "कहानी मित्र" },
] as const;

export function OwlMark({ className = "h-12 w-12" }: { className?: string }): ReactElement {
  return (
    <img
      src="/school-crest-logo.png"
      alt="School crest logo"
      className={`object-contain ${className}`}
    />
  );
}

export const GAME_ICONS: Record<string, string> = {
  "find-colour": "🎨",
  "animal-sounds": "🐮",
  "shape-match": "🔺",
  "count-objects": "🍎",
  "find-letter": "🔤",
  "memory-match": "🃏",
  "complete-pattern": "🧩",
  "animal-homes": "🏡",
  "story-sequence": "📖",
  "digital-colouring": "🖍️",
  "garden-helper": "🌱",
  "everyday-sounds": "🔔",
};

export const AWAY_FROM_SCREEN_IDEAS: Record<string, { en: string; hi: string }> = {
  "find-colour": {
    en: "Walk around the classroom and point to 3 red or yellow objects together.",
    hi: "कक्षा में घूमकर साथ में 3 लाल या पीली चीज़ें खोजें।",
  },
  "animal-sounds": {
    en: "Play a circle-time game where children act out their favourite animal.",
    hi: "गोले में बैठकर बच्चों से उनके पसंदीदा जानवर की आवाज़ और चाल करने को कहें।",
  },
  "shape-match": {
    en: "Sort wooden blocks or paper cut-outs into circles, triangles, and squares.",
    hi: "लकड़ी के ब्लॉक या कागज़ के आकारों को गोले, त्रिभुज और वर्ग में बाँटें।",
  },
  "count-objects": {
    en: "After counting digital apples, count real wooden blocks or crayons on the table.",
    hi: "डिजिटल सेब गिनने के बाद मेज़ पर असली ब्लॉक या रंगीन पेंसिल गिनें।",
  },
  "find-letter": {
    en: "Trace the letter in a sand tray or build it with clay strips.",
    hi: "रेत की ट्रे में अक्षर बनाएँ या मिट्टी से उसका आकार तैयार करें।",
  },
  "memory-match": {
    en: "Place 4 classroom objects on a tray, cover one, and guess what is missing.",
    hi: "ट्रे पर 4 चीज़ें रखें, एक को ढक दें और पूछें कि कौन-सी चीज़ गायब है।",
  },
  "complete-pattern": {
    en: "String beads or line up colourful blocks in an ABAB pattern.",
    hi: "मोतियों या रंगीन ब्लॉक से एक-के-बाद-एक पैटर्न बनाएँ।",
  },
  "animal-homes": {
    en: "Build a cosy paper nest or cardboard burrow during free play.",
    hi: "कागज़ या गत्ते से चिड़िया का घोंसला या खरगोश का बिल बनाएँ।",
  },
  "story-sequence": {
    en: "Retell the story with hand puppets and ask what happened first and last.",
    hi: "कठपुतली के साथ कहानी दोहराएँ और पूछें कि पहले और आखिरी में क्या हुआ।",
  },
  "digital-colouring": {
    en: "Offer thick crayons and blank paper so children can draw their own garden.",
    hi: "मोटे क्रेयॉन और कागज़ देकर बच्चों को अपना बगीचा बनाने के लिए कहें।",
  },
};

export const WEEKLY_PLAN = [
  {
    day: "Mon",
    dayHi: "सोम",
    theme: "Language",
    themeHi: "भाषा",
    onScreen: "Find the Letter / Story Sequence",
    onScreenHi: "अक्षर खोजो / कहानी क्रम",
    offScreen: "Read a picture book aloud and clap syllables.",
    offScreenHi: "चित्र पुस्तक पढ़ें और शब्दों पर ताली बजाएँ।",
  },
  {
    day: "Tue",
    dayHi: "मंगल",
    theme: "Cognitive",
    themeHi: "सोच और समझ",
    onScreen: "Count the Objects / Number Train",
    onScreenHi: "चीज़ें गिनो / संख्या रेल",
    offScreen: "After counting digital apples, count real blocks.",
    offScreenHi: "डिजिटल सेब गिनने के बाद असली ब्लॉक गिनें।",
  },
  {
    day: "Wed",
    dayHi: "बुध",
    theme: "Physical",
    themeHi: "शारीरिक विकास",
    onScreen: "Pre-writing Patterns / Trace the Shapes",
    onScreenHi: "लेखन से पहले के पैटर्न / आकार बनाओ",
    offScreen: "Take a short garden walk to spot birds, leaves, and insects.",
    offScreenHi: "बगीचे में टहलकर पक्षी, पत्ते और कीड़े देखें।",
  },
  {
    day: "Thu",
    dayHi: "गुरु",
    theme: "Social-emotional",
    themeHi: "सामाजिक और भावनात्मक",
    onScreen: "Feelings Faces / Kind or Unkind?",
    onScreenHi: "भावनाओं के चेहरे / दयालु या निर्दयी?",
    offScreen: "Take turns with a friend and practise a kind action.",
    offScreenHi: "दोस्त के साथ बारी लें और दयालु काम करें।",
  },
  {
    day: "Fri",
    dayHi: "शुक्र",
    theme: "Creativity",
    themeHi: "रचनात्मकता",
    onScreen: "Digital Colouring / Find the Colour",
    onScreenHi: "डिजिटल रंग भरो / रंग खोजो",
    offScreen: "Finger-paint or colour with thick crayons on chart paper.",
    offScreenHi: "चार्ट पेपर पर क्रेयॉन या रंगों से चित्र बनाएँ।",
  },
] as const;

export const ROUTINE_ITEMS = [
  { period: "before_class", periodLabel: "Before class", key: "charge_check", label: "Check battery levels (>50%) and clean screens" },
  { period: "before_class", periodLabel: "Before class", key: "volume_check", label: "Set gentle speaker volume and test voice prompt" },
  { period: "during_class", periodLabel: "During class", key: "adult_supervision", label: "Confirm adult stays present and seated with children" },
  { period: "after_class", periodLabel: "After class", key: "wipe_and_dock", label: "Wipe tablets with dry cloth and return to charging dock" },
  { period: "weekly", periodLabel: "Weekly", key: "offline_sync", label: "Confirm all offline sessions synced and check cases" },
  { period: "monthly", periodLabel: "Monthly", key: "os_audit", label: "Inspect charging cables, touchscreens, and app updates" },
] as const;

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}