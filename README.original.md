# The Centennial Game Lab — Smart Digital Learning Lab

A calm, tablet-first digital learning lab for preschool children (ages 2–6), used in short teacher-led sessions (~5–15 minutes) in English and Hindi.

## Demo accounts

All demo accounts are seeded automatically on first load and use the password **`WonderLab#2026!`** (chosen to satisfy Lovable Cloud's leaked-password protection):

- **Owner:** `owner@wonderworld.demo` (Priya Sharma) — full school dashboard, teachers, students, classes, games, weekly assignments, devices, routine checklists, reports, and settings.
- **Teacher 1:** `teacher@wonderworld.demo` (Asha Verma) — assigned to *Toddler Group* and *Nursery A*.
- **Teacher 2:** `meera@wonderworld.demo` (Meera Nair) — assigned to *KG-1 Blue*.

Children never log in. An adult starts every session and protects exiting Child Mode with a 4-digit adult PIN (teacher's PIN or owner's PIN).

## How to add a new game without changing code

The library includes **64 bilingual learning games** across 9 worlds and 5 development domains (Physical, Cognitive, Language, Social-emotional, Creative and sensory), powered by 13 reusable touch templates (including tracing, drag-and-sort, memory, puzzles, colouring, sound pads, and story adventures).

Owners can create, edit, duplicate, upload custom cover/item pictures or voice clips, preview in Child Mode, and approve/publish games directly from **Owner → Games → New game** (no code changes needed). Owners can also mark games for the **Offline pack**, configure English/Hindi voices and gentle volume limits in **Owner → Settings**, and view **Development-domain practice** coverage in **Owner → Reports**.

Every game in the `games` table also stores a `config` JSONB column. To add a new bilingual choice-based activity directly via data, insert a row into `games` with `status = 'draft'` (for owner review and approval) and a `config` object following this shape:

```json
{
  "version": 1,
  "tasks": [
    {
      "id": "task-1",
      "prompt": { "en": "Which one grows in a garden?", "hi": "बगीचे में क्या उगता है?" },
      "hint": { "en": "Look for the green plant.", "hi": "हरे पौधे को ढूँढो।" },
      "success": { "en": "You found the plant!", "hi": "तुमने पौधा ढूँढ लिया!" },
      "picture": "🌱",
      "skillTag": "early-science",
      "choices": [
        { "id": "plant", "label": { "en": "Plant", "hi": "पौधा" }, "emoji": "🌿", "correct": true },
        { "id": "car", "label": { "en": "Car", "hi": "गाड़ी" }, "emoji": "🚗", "correct": false },
        { "id": "shoe", "label": { "en": "Shoe", "hi": "जूता" }, "emoji": "👟", "correct": false }
      ]
    }
  ]
}
```

Once inserted, open **Owner → Games**, click **Preview** to test it in Child Mode, and click **Approve & Publish** to make it available to teachers.
