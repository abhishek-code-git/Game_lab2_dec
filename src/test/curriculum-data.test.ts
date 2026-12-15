import { describe, expect, it } from "vitest";
import {
  ANNUAL_ACTIVITY_PLANNER,
  computeEvidencePipelineStages,
  DEFAULT_CURRICULUM_LESSONS,
  getLessonRecommendationsForClass,
  getNipunGoalForCG,
  NIPUN_DEVELOPMENTAL_GOALS,
  PRESCHOOL_1_DAILY_SCHEDULE,
  PRESCHOOL_1_OUTCOMES,
  PRESCHOOL_LEVEL_DIFFS,
} from "@/lib/curriculum-data";
import { CURRICULUM_THEMES } from "@/lib/theme-library";
import { listAllAssetRecords } from "@/lib/asset-manifest";
import { mergeCatalogGames, resolveGameClassroomMeta } from "@/lib/game-library";

describe("Structured Preschool-I / Preschool-II Curriculum & Classroom Engine", () => {
  it("maps NIPUN developmental goals (HW, EC, IL) cleanly across all 13 CGs without inventing sub-codes", () => {
    expect(Object.keys(NIPUN_DEVELOPMENTAL_GOALS)).toEqual(["HW", "EC", "IL"]);
    expect(getNipunGoalForCG("CG-1")).toBe("HW");
    expect(getNipunGoalForCG("CG-4")).toBe("HW");
    expect(getNipunGoalForCG("CG-8")).toBe("IL");
    expect(getNipunGoalForCG("CG-10")).toBe("EC");

    const sourceOutcomes = PRESCHOOL_1_OUTCOMES.filter((o) => o.provenance === "scert-preschool-1");
    const proposedP2 = PRESCHOOL_1_OUTCOMES.filter((o) => o.provenance === "proposed-preschool-2");
    expect(sourceOutcomes.length).toBeGreaterThanOrEqual(40);
    expect(proposedP2.length).toBeGreaterThanOrEqual(4);
    // Honest provenance check: Preschool-II sequences explicitly cite missing PDF
    for (const o of proposedP2) {
      expect(o.sourceDoc).toContain("Proposed");
      expect(o.level).toBe("Preschool-II");
    }
  });

  it("includes all 21 fortnight planner blocks (Weeks 1–42) and p. 39 Daily Schedule", () => {
    expect(ANNUAL_ACTIVITY_PLANNER).toHaveLength(21);
    expect(ANNUAL_ACTIVITY_PLANNER[0]?.weekRange).toBe("Weeks 1–2");
    expect(ANNUAL_ACTIVITY_PLANNER[20]?.weekRange).toBe("Weeks 41–42");
    expect(PRESCHOOL_1_DAILY_SCHEDULE).toHaveLength(8);
    expect(PRESCHOOL_LEVEL_DIFFS.length).toBeGreaterThanOrEqual(3);

    const p1Recs = getLessonRecommendationsForClass({ curriculumLevel: "Preschool-I" });
    const p2Recs = getLessonRecommendationsForClass({ curriculumLevel: "Preschool-II" });
    expect(p1Recs.every((r) => r.lesson.curriculumLevel === "Preschool-I")).toBe(true);
    expect(p2Recs.some((r) => r.lesson.curriculumLevel === "Preschool-II")).toBe(true);
  });

  it("includes all reconciled handwritten themes without duplicating Brain Development", () => {
    const ids = new Set(CURRICULUM_THEMES.map((t) => t.id));
    expect(ids.has("festivals")).toBe(true);
    expect(ids.has("me-and-senses")).toBe(true);
    expect(ids.has("pre-number-concepts")).toBe(true);
    expect(ids.has("brain-development")).toBe(true);
    expect(CURRICULUM_THEMES.filter((t) => t.en.toLowerCase().includes("brain"))).toHaveLength(1);
  });

  it("separates digital Game Lab activities from SCERT source-prescribed units and exposes full asset provenance", () => {
    const allGames = mergeCatalogGames([]);
    expect(allGames.length).toBe(105);
    for (const g of allGames) {
      const meta = resolveGameClassroomMeta(g);
      expect(meta.isSourcePrescribed).toBe(false);
      expect(["teacher-led", "touchscreen", "both"]).toContain(meta.interactionMode);
      expect(meta.outcomeCodes.length).toBeGreaterThanOrEqual(1);
    }

    const assets = listAllAssetRecords();
    expect(assets.length).toBeGreaterThan(40);
    for (const a of assets) {
      expect(a.assetId.startsWith("cgl-asset-")).toBe(true);
      expect(a.license.length).toBeGreaterThan(0);
      expect(a.imageLocation.length).toBeGreaterThan(0);
      expect(a.audioLocation.length).toBeGreaterThan(0);
    }
  });

  it("keeps the 6 evidence pipeline states strictly distinct", () => {
    const pipeline = computeEvidencePipelineStages({
      mappedOutcomeCount: 40,
      lessonPlans: DEFAULT_CURRICULUM_LESSONS,
      sessions: [
        { completed: true, gameSlug: "color-match-sort", accuracyPct: 90 },
        { completed: false, gameSlug: "numbo-jumbo", accuracyPct: 0 },
      ],
      observations: [{ status: "practising", note: "Needs extra turn" }],
      portfolioCount: 2,
    });
    expect(pipeline.totalOutcomesMappedToGames).toBe(40);
    expect(pipeline.lessonsPresentedInClassroom).toBe(2);
    expect(pipeline.sessionsWithParticipationRecorded).toBe(1);
    expect(pipeline.observationsOrPortfoliosRecorded).toBe(3);
    expect(pipeline.outcomesDemonstratedByTeacher).toBe(0);
  });
});
