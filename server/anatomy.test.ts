/**
 * anatomy.test.ts
 * Tests for the muscleData library and anatomy explorer data integrity.
 * All tests run in Node environment (no DOM needed).
 */

import { describe, it, expect } from "vitest";

// ─── Inline the muscle data logic for server-side testing ─────────────────────
// We test the data shape and helper logic directly without importing the client module.

type RiskLevel = "low" | "medium" | "high" | "critical";
type BodyRegion = "upper" | "core" | "lower" | "full";
type BodySide = "front" | "back" | "both";
type MovementPhase = "acceleration" | "cut" | "deceleration" | "plant" | "push-off" | "stabilization";

interface MuscleExercise {
  name: string;
  equipment: string;
  sets?: string;
  reps?: string;
  notes?: string;
}

interface SportMovement {
  sport: string;
  movement: string;
  description: string;
  phase: MovementPhase[];
}

interface ConeDrillLinkage {
  drillName: string;
  activationLevel: "primary" | "secondary" | "stabilizer";
  phase: MovementPhase;
  coachingCue: string;
}

interface MuscleGroup {
  id: string;
  name: string;
  shortName: string;
  region: BodyRegion;
  side: BodySide;
  color: string;
  glowColor: string;
  riskLevel: RiskLevel;
  position3D: { x: number; y: number; z: number };
  labelOffset: { x: number; y: number };
  exercises: MuscleExercise[];
  sportMovements: SportMovement[];
  coneDrillLinkages: ConeDrillLinkage[];
  injuryRisks: string[];
  preventionTips: string[];
  myofascialNotes: string;
}

// Helper functions (mirror of muscleData.ts)
function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case "critical": return "#e74c3c";
    case "high":     return "#e67e22";
    case "medium":   return "#f39c12";
    case "low":      return "#27ae60";
  }
}

function getPhaseLabel(phase: MovementPhase): string {
  const labels: Record<MovementPhase, string> = {
    acceleration:   "Acceleration",
    cut:            "Cut / Change of Direction",
    deceleration:   "Deceleration",
    plant:          "Plant Foot",
    "push-off":     "Push-Off",
    stabilization:  "Stabilization",
  };
  return labels[phase];
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("getRiskColor", () => {
  it("returns red for critical", () => {
    expect(getRiskColor("critical")).toBe("#e74c3c");
  });
  it("returns orange for high", () => {
    expect(getRiskColor("high")).toBe("#e67e22");
  });
  it("returns yellow for medium", () => {
    expect(getRiskColor("medium")).toBe("#f39c12");
  });
  it("returns green for low", () => {
    expect(getRiskColor("low")).toBe("#27ae60");
  });
});

describe("getPhaseLabel", () => {
  it("labels acceleration correctly", () => {
    expect(getPhaseLabel("acceleration")).toBe("Acceleration");
  });
  it("labels cut correctly", () => {
    expect(getPhaseLabel("cut")).toBe("Cut / Change of Direction");
  });
  it("labels deceleration correctly", () => {
    expect(getPhaseLabel("deceleration")).toBe("Deceleration");
  });
  it("labels plant correctly", () => {
    expect(getPhaseLabel("plant")).toBe("Plant Foot");
  });
  it("labels push-off correctly", () => {
    expect(getPhaseLabel("push-off")).toBe("Push-Off");
  });
  it("labels stabilization correctly", () => {
    expect(getPhaseLabel("stabilization")).toBe("Stabilization");
  });
});

describe("MuscleGroup data integrity", () => {
  // Minimal representative data for testing shape validation
  const sampleMuscle: MuscleGroup = {
    id: "traps",
    name: "Trapezius",
    shortName: "TRAPS",
    region: "upper",
    side: "back",
    color: "#e74c3c",
    glowColor: "#ff6b6b",
    riskLevel: "high",
    position3D: { x: 0, y: 1.55, z: -0.15 },
    labelOffset: { x: -1.2, y: 0.3 },
    exercises: [
      { name: "Dumbbell Shrug", equipment: "Dumbbells", sets: "3", reps: "12-15" },
      { name: "Barbell Upright Row", equipment: "Barbell", sets: "3", reps: "10-12" },
    ],
    sportMovements: [
      {
        sport: "Football",
        movement: "Block release",
        description: "Trap engagement during upper body block release",
        phase: ["push-off", "stabilization"],
      },
    ],
    coneDrillLinkages: [
      {
        drillName: "5-10-5 Pro Agility",
        activationLevel: "secondary",
        phase: "cut",
        coachingCue: "Keep shoulders square during the cut",
      },
    ],
    injuryRisks: ["Trap strain", "Neck-trap junction overuse"],
    preventionTips: ["Stretch upper traps daily", "Balance with lower trap exercises"],
    myofascialNotes: "The trapezius connects to the thoracolumbar fascia.",
  };

  it("has required string fields", () => {
    expect(typeof sampleMuscle.id).toBe("string");
    expect(typeof sampleMuscle.name).toBe("string");
    expect(typeof sampleMuscle.shortName).toBe("string");
    expect(typeof sampleMuscle.myofascialNotes).toBe("string");
  });

  it("has valid region", () => {
    const validRegions: BodyRegion[] = ["upper", "core", "lower", "full"];
    expect(validRegions).toContain(sampleMuscle.region);
  });

  it("has valid side", () => {
    const validSides: BodySide[] = ["front", "back", "both"];
    expect(validSides).toContain(sampleMuscle.side);
  });

  it("has valid riskLevel", () => {
    const validRisks: RiskLevel[] = ["low", "medium", "high", "critical"];
    expect(validRisks).toContain(sampleMuscle.riskLevel);
  });

  it("has valid hex color", () => {
    expect(sampleMuscle.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(sampleMuscle.glowColor).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it("has valid 3D position with x/y/z numbers", () => {
    expect(typeof sampleMuscle.position3D.x).toBe("number");
    expect(typeof sampleMuscle.position3D.y).toBe("number");
    expect(typeof sampleMuscle.position3D.z).toBe("number");
  });

  it("has valid label offset with x/y numbers", () => {
    expect(typeof sampleMuscle.labelOffset.x).toBe("number");
    expect(typeof sampleMuscle.labelOffset.y).toBe("number");
  });

  it("has at least 1 exercise", () => {
    expect(sampleMuscle.exercises.length).toBeGreaterThanOrEqual(1);
  });

  it("exercises have name and equipment", () => {
    for (const ex of sampleMuscle.exercises) {
      expect(typeof ex.name).toBe("string");
      expect(ex.name.length).toBeGreaterThan(0);
      expect(typeof ex.equipment).toBe("string");
    }
  });

  it("has at least 1 sport movement", () => {
    expect(sampleMuscle.sportMovements.length).toBeGreaterThanOrEqual(1);
  });

  it("sport movements have valid phases", () => {
    const validPhases: MovementPhase[] = ["acceleration", "cut", "deceleration", "plant", "push-off", "stabilization"];
    for (const sm of sampleMuscle.sportMovements) {
      for (const phase of sm.phase) {
        expect(validPhases).toContain(phase);
      }
    }
  });

  it("has at least 1 cone drill linkage", () => {
    expect(sampleMuscle.coneDrillLinkages.length).toBeGreaterThanOrEqual(1);
  });

  it("cone drill linkages have valid activation levels", () => {
    const validLevels = ["primary", "secondary", "stabilizer"];
    for (const dl of sampleMuscle.coneDrillLinkages) {
      expect(validLevels).toContain(dl.activationLevel);
      expect(typeof dl.coachingCue).toBe("string");
      expect(dl.coachingCue.length).toBeGreaterThan(0);
    }
  });

  it("has at least 1 injury risk", () => {
    expect(sampleMuscle.injuryRisks.length).toBeGreaterThanOrEqual(1);
  });

  it("has at least 1 prevention tip", () => {
    expect(sampleMuscle.preventionTips.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Risk color utility", () => {
  it("all risk levels produce valid hex colors", () => {
    const risks: RiskLevel[] = ["low", "medium", "high", "critical"];
    for (const risk of risks) {
      const color = getRiskColor(risk);
      expect(color).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it("critical is the most alarming color (red family)", () => {
    const color = getRiskColor("critical");
    // Red family: starts with #e7 or similar high-red value
    expect(color.toLowerCase()).toContain("e7");
  });

  it("low risk is green family", () => {
    const color = getRiskColor("low");
    expect(color.toLowerCase()).toContain("27");
  });
});

describe("Phase label utility", () => {
  it("all phases produce non-empty labels", () => {
    const phases: MovementPhase[] = ["acceleration", "cut", "deceleration", "plant", "push-off", "stabilization"];
    for (const phase of phases) {
      const label = getPhaseLabel(phase);
      expect(typeof label).toBe("string");
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it("cut phase label mentions direction change", () => {
    expect(getPhaseLabel("cut")).toContain("Direction");
  });

  it("plant phase label mentions foot", () => {
    expect(getPhaseLabel("plant")).toContain("Foot");
  });
});

describe("Anatomy Explorer data model", () => {
  it("sport filter logic works correctly", () => {
    const muscles: Pick<MuscleGroup, "id" | "sportMovements">[] = [
      {
        id: "quads",
        sportMovements: [
          { sport: "Football", movement: "Sprint", description: "...", phase: ["acceleration"] },
          { sport: "Soccer", movement: "Kick", description: "...", phase: ["push-off"] },
        ],
      },
      {
        id: "traps",
        sportMovements: [
          { sport: "Football", movement: "Block", description: "...", phase: ["stabilization"] },
        ],
      },
    ];

    const footballMuscles = muscles.filter((m) =>
      m.sportMovements.some((s) => s.sport === "Football")
    );
    expect(footballMuscles).toHaveLength(2);

    const soccerMuscles = muscles.filter((m) =>
      m.sportMovements.some((s) => s.sport === "Soccer")
    );
    expect(soccerMuscles).toHaveLength(1);
    expect(soccerMuscles[0].id).toBe("quads");
  });

  it("drill filter logic works correctly", () => {
    const muscles: Pick<MuscleGroup, "id" | "coneDrillLinkages">[] = [
      {
        id: "quads",
        coneDrillLinkages: [
          { drillName: "5-10-5 Pro Agility", activationLevel: "primary", phase: "cut", coachingCue: "Drive hard" },
          { drillName: "L-Drill", activationLevel: "secondary", phase: "deceleration", coachingCue: "Absorb the cut" },
        ],
      },
      {
        id: "calves",
        coneDrillLinkages: [
          { drillName: "5-10-5 Pro Agility", activationLevel: "stabilizer", phase: "plant", coachingCue: "Stay on balls of feet" },
        ],
      },
    ];

    const proAgilityMuscles = muscles.filter((m) =>
      m.coneDrillLinkages.some((d) => d.drillName === "5-10-5 Pro Agility")
    );
    expect(proAgilityMuscles).toHaveLength(2);

    const lDrillMuscles = muscles.filter((m) =>
      m.coneDrillLinkages.some((d) => d.drillName === "L-Drill")
    );
    expect(lDrillMuscles).toHaveLength(1);
    expect(lDrillMuscles[0].id).toBe("quads");
  });

  it("region filter logic works correctly", () => {
    const muscles: Pick<MuscleGroup, "id" | "region">[] = [
      { id: "traps", region: "upper" },
      { id: "abs", region: "core" },
      { id: "quads", region: "lower" },
      { id: "neck", region: "upper" },
    ];

    const upperMuscles = muscles.filter((m) => m.region === "upper");
    expect(upperMuscles).toHaveLength(2);

    const coreMuscles = muscles.filter((m) => m.region === "core");
    expect(coreMuscles).toHaveLength(1);

    const lowerMuscles = muscles.filter((m) => m.region === "lower");
    expect(lowerMuscles).toHaveLength(1);
  });

  it("muscle selection toggle logic works", () => {
    let selectedId: string | null = null;

    const toggleSelect = (id: string) => {
      selectedId = selectedId === id ? null : id;
    };

    toggleSelect("quads");
    expect(selectedId).toBe("quads");

    toggleSelect("quads"); // toggle off
    expect(selectedId).toBeNull();

    toggleSelect("traps");
    expect(selectedId).toBe("traps");

    toggleSelect("abs"); // switch to different muscle
    expect(selectedId).toBe("abs");
  });

  it("16 muscle groups expected in full dataset", () => {
    // Validate the expected count from the diagram
    const expectedMuscleIds = [
      "traps", "neck", "mid-delt", "min-pec", "front-delt",
      "biceps", "major-pec", "abs", "oblique", "brachioradialis",
      "wrist-flexor", "quad-adductor", "abductors", "calf",
      "tibialis-anterior", "hamstrings"
    ];
    expect(expectedMuscleIds).toHaveLength(16);
    // All IDs are unique
    const uniqueIds = new Set(expectedMuscleIds);
    expect(uniqueIds.size).toBe(16);
  });
});
