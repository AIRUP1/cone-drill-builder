// ============================================================
// CONE DRILL BUILDER -- Drill Data Library
// All cone change of direction drills with cone positions,
// athlete paths, sport tags, and coaching points
// ============================================================

export type Sport =
  | "All Sports"
  | "Football"
  | "Soccer"
  | "Basketball"
  | "Baseball"
  | "Tennis"
  | "Hockey"
  | "Lacrosse"
  | "Rugby"
  | "Track & Field";

export type MovementType =
  | "Sprint"
  | "Backpedal"
  | "Shuffle"
  | "Crossover"
  | "Carioca"
  | "Drop Step";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface ConePosition {
  id: string;
  x: number; // 0-100 percent of canvas width
  y: number; // 0-100 percent of canvas height
  label: string;
}

export interface PathSegment {
  from: string; // cone id or "start"
  to: string;   // cone id
  movement: MovementType;
  direction?: "forward" | "backward" | "lateral-left" | "lateral-right";
}

export interface Drill {
  id: string;
  name: string;
  shortName: string;
  category: string;
  sports: Sport[];
  difficulty: Difficulty;
  cones: ConePosition[];
  path: PathSegment[];
  startCone: string;
  description: string;
  coachingPoints: string[];
  metrics: {
    totalDistance: string;
    coneCount: number;
    directionChanges: number;
    estimatedTime: string;
  };
  fieldDimensions: string;
  color: string; // accent color for this drill
}

// ============================================================
// DRILL LIBRARY -- 20 drills across all sports
// Canvas coordinate system: 0,0 = top-left, 100,100 = bottom-right
// ============================================================

export const DRILLS: Drill[] = [
  // ---------------------------------------------------------
  // 1. PRO AGILITY (5-10-5 Shuttle)
  // ---------------------------------------------------------
  {
    id: "pro-agility-5-10-5",
    name: "Pro Agility Shuttle (5-10-5)",
    shortName: "5-10-5",
    category: "Linear Shuttle",
    sports: ["Football", "Basketball", "Soccer", "Baseball", "Hockey", "Lacrosse", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 20, y: 50, label: "A" },
      { id: "B", x: 50, y: 50, label: "B (Start)" },
      { id: "C", x: 80, y: 50, label: "C" },
    ],
    path: [
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "B",
    description:
      "The gold standard combine drill. Start straddling the middle cone, sprint 5 yards to one side, touch the line, sprint 10 yards to the opposite side, touch, then sprint 5 yards back through the middle.",
    coachingPoints: [
      "Stay low in athletic stance at the start",
      "Touch the line with your hand -- don't just reach with your foot",
      "Plant your outside foot and drive off it to change direction",
      "Keep your hips low through every direction change",
      "Lean into the first step of each sprint",
    ],
    metrics: {
      totalDistance: "20 yards",
      coneCount: 3,
      directionChanges: 2,
      estimatedTime: "4.2-5.0 sec",
    },
    fieldDimensions: "10 yards wide",
    color: "#AAFF00",
  },

  // ---------------------------------------------------------
  // 2. L-DRILL (3-Cone Drill)
  // ---------------------------------------------------------
  {
    id: "l-drill-3-cone",
    name: "L-Drill (3-Cone)",
    shortName: "L-Drill",
    category: "L-Shape",
    sports: ["Football", "Basketball", "Soccer", "Lacrosse", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 70, label: "A (Start)" },
      { id: "B", x: 30, y: 35, label: "B" },
      { id: "C", x: 60, y: 35, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "A", movement: "Sprint", direction: "backward" },
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "backward" },
    ],
    startCone: "A",
    description:
      "The NFL Combine L-Drill tests the ability to change direction in a tight space. Sprint 5 yards, come back, then navigate the L-shape around all three cones.",
    coachingPoints: [
      "Touch cone A with your hand on the first return",
      "Stay tight around each cone -- don't round the corners",
      "Use a crossover step when turning around cone B",
      "Accelerate out of each cut immediately",
      "Keep your eyes up and body low",
    ],
    metrics: {
      totalDistance: "30 yards",
      coneCount: 3,
      directionChanges: 5,
      estimatedTime: "6.5-8.0 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#FF6B35",
  },

  // ---------------------------------------------------------
  // 3. T-DRILL
  // ---------------------------------------------------------
  {
    id: "t-drill",
    name: "T-Drill",
    shortName: "T-Drill",
    category: "T-Shape",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Hockey", "Baseball", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 75, label: "A (Start)" },
      { id: "B", x: 50, y: 35, label: "B" },
      { id: "C", x: 20, y: 35, label: "C" },
      { id: "D", x: 80, y: 35, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-right" },
      { from: "D", to: "B", movement: "Shuffle", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "A classic multi-directional agility test. Sprint forward to the top of the T, shuffle left and right across the bar, then backpedal to the start.",
    coachingPoints: [
      "Never cross your feet during the lateral shuffle",
      "Touch each cone with your hand",
      "Keep your hips square and face forward during shuffles",
      "Backpedal -- do not turn and run back",
      "Stay in a low athletic position throughout",
    ],
    metrics: {
      totalDistance: "40 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "8.0-10.0 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#4ECDC4",
  },

  // ---------------------------------------------------------
  // 4. ILLINOIS AGILITY TEST
  // ---------------------------------------------------------
  {
    id: "illinois-agility",
    name: "Illinois Agility Test",
    shortName: "Illinois",
    category: "Slalom",
    sports: ["Soccer", "Rugby", "Hockey", "Football", "Basketball", "Lacrosse"],
    difficulty: "Advanced",
    cones: [
      { id: "S", x: 15, y: 85, label: "Start" },
      { id: "F", x: 15, y: 15, label: "Finish" },
      { id: "T", x: 85, y: 85, label: "Turn" },
      { id: "T2", x: 85, y: 15, label: "Turn" },
      { id: "M1", x: 50, y: 72, label: "1" },
      { id: "M2", x: 50, y: 57, label: "2" },
      { id: "M3", x: 50, y: 43, label: "3" },
      { id: "M4", x: 50, y: 28, label: "4" },
    ],
    path: [
      { from: "S", to: "T", movement: "Sprint", direction: "lateral-right" },
      { from: "T", to: "T2", movement: "Sprint", direction: "forward" },
      { from: "T2", to: "M1", movement: "Sprint", direction: "lateral-left" },
      { from: "M1", to: "M2", movement: "Sprint", direction: "forward" },
      { from: "M2", to: "M3", movement: "Sprint", direction: "backward" },
      { from: "M3", to: "M4", movement: "Sprint", direction: "forward" },
      { from: "M4", to: "F", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "S",
    description:
      "A comprehensive agility test used worldwide. Combines straight sprinting with slalom weaving through central cones. Measures overall agility and change of direction speed.",
    coachingPoints: [
      "Start lying face down at cone S",
      "Sprint the outer rectangle before weaving the middle cones",
      "Weave tightly around each middle cone",
      "Maintain maximum speed through the slalom section",
      "Drive hard off each foot plant",
    ],
    metrics: {
      totalDistance: "~60 meters",
      coneCount: 8,
      directionChanges: 7,
      estimatedTime: "15-18 sec",
    },
    fieldDimensions: "10 x 5 meters",
    color: "#A855F7",
  },

  // ---------------------------------------------------------
  // 5. X-DRILL
  // ---------------------------------------------------------
  {
    id: "x-drill",
    name: "X-Drill",
    shortName: "X-Drill",
    category: "Diagonal",
    sports: ["Football", "Basketball", "Soccer", "Tennis", "Baseball"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 20, y: 75, label: "A (Start)" },
      { id: "B", x: 80, y: 75, label: "B" },
      { id: "C", x: 80, y: 25, label: "C" },
      { id: "D", x: 20, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "B", movement: "Shuffle", direction: "lateral-left" },
      { from: "B", to: "D", movement: "Backpedal", direction: "backward" },
      { from: "D", to: "A", movement: "Shuffle", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "The X-Drill combines diagonal sprinting, lateral shuffling, and backpedaling in a square pattern. Excellent for multi-directional athletes.",
    coachingPoints: [
      "Sprint diagonally across the square on the first cut",
      "Transition smoothly between movement types",
      "Keep hips low and square during shuffles",
      "Drive your arms when changing direction",
      "React to coach's signal for direction variation",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "10-14 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#F59E0B",
  },

  // ---------------------------------------------------------
  // 6. CLOVERLEAF DRILL
  // ---------------------------------------------------------
  {
    id: "cloverleaf",
    name: "Cloverleaf Drill",
    shortName: "Cloverleaf",
    category: "Star Pattern",
    sports: ["Soccer", "Football", "Basketball", "Rugby", "Hockey"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 50, label: "Center" },
      { id: "N", x: 50, y: 18, label: "1" },
      { id: "E", x: 82, y: 50, label: "2" },
      { id: "S", x: 50, y: 82, label: "3" },
      { id: "W", x: 18, y: 50, label: "4" },
    ],
    path: [
      { from: "C", to: "N", movement: "Sprint", direction: "forward" },
      { from: "N", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "E", movement: "Sprint", direction: "lateral-right" },
      { from: "E", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "S", movement: "Backpedal", direction: "backward" },
      { from: "S", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "W", movement: "Sprint", direction: "lateral-left" },
      { from: "W", to: "C", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "C",
    description:
      "Five cones in a plus/cross pattern. Sprint from center to each outer cone and back, covering all four cardinal directions. Builds explosive multi-directional speed.",
    coachingPoints: [
      "Explode from center cone each time",
      "Touch each outer cone with your hand",
      "Keep the center cone tight -- don't drift",
      "Vary the order to add reaction element",
      "Maintain consistent acceleration on every rep",
    ],
    metrics: {
      totalDistance: "~40 yards",
      coneCount: 5,
      directionChanges: 8,
      estimatedTime: "12-16 sec",
    },
    fieldDimensions: "5 yards radius",
    color: "#EC4899",
  },

  // ---------------------------------------------------------
  // 7. W-DRILL
  // ---------------------------------------------------------
  {
    id: "w-drill",
    name: "W-Drill",
    shortName: "W-Drill",
    category: "Zigzag",
    sports: ["Football", "Soccer", "Basketball", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 15, y: 80, label: "A (Start)" },
      { id: "B", x: 35, y: 35, label: "B" },
      { id: "C", x: 50, y: 80, label: "C" },
      { id: "D", x: 65, y: 35, label: "D" },
      { id: "E", x: 85, y: 80, label: "E" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
      { from: "D", to: "E", movement: "Sprint", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Cones set in a W-pattern. Sprint forward to each high cone, then back down to each low cone, creating a W-shaped path. Develops forward-backward change of direction speed.",
    coachingPoints: [
      "Lean forward and sprint hard to each top cone",
      "Plant your outside foot to redirect back down",
      "Maintain forward lean -- don't sit back",
      "Drive your knees up on each sprint",
      "Keep your eyes on the next cone",
    ],
    metrics: {
      totalDistance: "~35 yards",
      coneCount: 5,
      directionChanges: 3,
      estimatedTime: "6-9 sec",
    },
    fieldDimensions: "15 x 10 yards",
    color: "#06B6D4",
  },

  // ---------------------------------------------------------
  // 8. Z-DRILL
  // ---------------------------------------------------------
  {
    id: "z-drill",
    name: "Z-Drill (Lateral Shuffle)",
    shortName: "Z-Drill",
    category: "Lateral Shuffle",
    sports: ["Basketball", "Tennis", "Baseball", "Football", "Soccer"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 75, label: "A (Start)" },
      { id: "B", x: 50, y: 75, label: "B" },
      { id: "C", x: 50, y: 25, label: "C" },
      { id: "D", x: 85, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Shuffle", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Cones set 5 yards apart in a Z-pattern. Shuffle laterally to the first cone, sprint forward to the second, then shuffle again. Trains lateral-to-linear transitions.",
    coachingPoints: [
      "Stay in defensive stance during shuffles",
      "Don't cross your feet during lateral movement",
      "Use a drop step to transition from shuffle to sprint",
      "Maintain low hips throughout",
      "Explode into the sprint from the shuffle position",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "5-7 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#84CC16",
  },

  // ---------------------------------------------------------
  // 9. 5-CONE STAR DRILL
  // ---------------------------------------------------------
  {
    id: "5-cone-star",
    name: "5-Cone Star Drill",
    shortName: "Star Drill",
    category: "Star Pattern",
    sports: ["Soccer", "Basketball", "Football", "Rugby", "Hockey", "Lacrosse"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 50, label: "Center" },
      { id: "N", x: 50, y: 15, label: "N" },
      { id: "NE", x: 80, y: 30, label: "NE" },
      { id: "SE", x: 70, y: 80, label: "SE" },
      { id: "SW", x: 30, y: 80, label: "SW" },
      { id: "NW", x: 20, y: 30, label: "NW" },
    ],
    path: [
      { from: "C", to: "N", movement: "Sprint", direction: "forward" },
      { from: "N", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "NE", movement: "Sprint", direction: "forward" },
      { from: "NE", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "SE", movement: "Sprint", direction: "forward" },
      { from: "SE", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "SW", movement: "Sprint", direction: "forward" },
      { from: "SW", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "NW", movement: "Sprint", direction: "forward" },
      { from: "NW", to: "C", movement: "Sprint", direction: "backward" },
    ],
    startCone: "C",
    description:
      "Five outer cones arranged in a star around a center cone. Sprint from center to each point and back, covering all diagonal and cardinal directions.",
    coachingPoints: [
      "Explode from center on every rep",
      "Decelerate under control at each outer cone",
      "Touch each outer cone",
      "Can be done in order or randomly for reaction training",
      "Focus on acceleration -- not just speed",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 6,
      directionChanges: 10,
      estimatedTime: "15-20 sec",
    },
    fieldDimensions: "5 yards radius",
    color: "#F97316",
  },

  // ---------------------------------------------------------
  // 10. NEBRASKA AGILITY DRILL
  // ---------------------------------------------------------
  {
    id: "nebraska-agility",
    name: "Nebraska Agility Drill",
    shortName: "Nebraska",
    category: "Loop Pattern",
    sports: ["Football", "Rugby", "Soccer", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 80, label: "A (Start)" },
      { id: "B", x: 50, y: 80, label: "B" },
      { id: "C", x: 70, y: 80, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Two cones set 5 yards apart with one yard between them. Sprint around each cone in a figure-eight pattern, then backpedal to start. Tests tight-space agility.",
    coachingPoints: [
      "Make a right-hand turn at cone B",
      "Make a left-hand turn at cone C",
      "Sprint 5 yards past cone C, touch the line",
      "Backpedal across the starting line",
      "Stay tight around each cone",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 3,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "10 yards wide",
    color: "#EF4444",
  },

  // ---------------------------------------------------------
  // 11. 4-CONE BOX DRILL
  // ---------------------------------------------------------
  {
    id: "4-cone-box",
    name: "4-Cone Box Drill",
    shortName: "Box Drill",
    category: "Box Pattern",
    sports: ["Basketball", "Tennis", "Football", "Soccer", "Baseball"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 25, y: 75, label: "A (Start)" },
      { id: "B", x: 75, y: 75, label: "B" },
      { id: "C", x: 75, y: 25, label: "C" },
      { id: "D", x: 25, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-left" },
      { from: "D", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Four cones in a square. Sprint, backpedal, and shuffle around the box using all movement types. A foundational multi-directional drill for all sports.",
    coachingPoints: [
      "Sprint the first side at full speed",
      "Shuffle laterally -- keep feet shoulder-width apart",
      "Backpedal with a slight forward lean",
      "Touch each cone as you pass",
      "Reverse direction on the next rep",
    ],
    metrics: {
      totalDistance: "~40 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "8-12 sec",
    },
    fieldDimensions: "10 x 10 yards",
    color: "#8B5CF6",
  },

  // ---------------------------------------------------------
  // 12. CHANGE OF PACE DRILL
  // ---------------------------------------------------------
  {
    id: "change-of-pace",
    name: "Change of Pace Drill",
    shortName: "Pace Change",
    category: "Multi-Movement",
    sports: ["Soccer", "Basketball", "Football", "Hockey", "Rugby"],
    difficulty: "Advanced",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 50, y: 55, label: "B" },
      { id: "C", x: 20, y: 40, label: "C" },
      { id: "D", x: 80, y: 40, label: "D" },
      { id: "E", x: 20, y: 15, label: "E" },
      { id: "F", x: 80, y: 15, label: "F" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-left" },
      { from: "C", to: "D", movement: "Carioca", direction: "lateral-right" },
      { from: "D", to: "E", movement: "Sprint", direction: "forward" },
      { from: "E", to: "F", movement: "Shuffle", direction: "lateral-right" },
      { from: "F", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Six cones in a complex pattern combining sprints, shuffles, carioca, and backpedaling. Emphasizes quick transitions between movement types and maintaining low body position.",
    coachingPoints: [
      "Emphasize quick change of direction at each cone",
      "Maintain low body position throughout",
      "Use crossover run between cones D and E",
      "Sprint hard between cones E and F",
      "Backpedal to finish -- don't turn and run",
    ],
    metrics: {
      totalDistance: "~50 yards",
      coneCount: 6,
      directionChanges: 5,
      estimatedTime: "12-16 sec",
    },
    fieldDimensions: "15 x 15 yards",
    color: "#14B8A6",
  },

  // ---------------------------------------------------------
  // 13. CIRCLE DRILL
  // ---------------------------------------------------------
  {
    id: "circle-drill",
    name: "Circle Drill",
    shortName: "Circle",
    category: "Loop Pattern",
    sports: ["Soccer", "Basketball", "Hockey", "Tennis"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 65, y: 50, label: "C" },
      { id: "D", x: 85, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Cones set 5 yards apart in a line. Sprint to each cone and circle around it using quick, choppy steps. Builds tight-radius turning ability.",
    coachingPoints: [
      "Circle each cone tightly using quick choppy steps",
      "Lean into the turn",
      "Keep your weight on the balls of your feet",
      "Use your arms to help maintain balance",
      "Increase speed as technique improves",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "6-8 sec",
    },
    fieldDimensions: "15 yards wide",
    color: "#F43F5E",
  },

  // ---------------------------------------------------------
  // 14. SPRINT-SHUFFLE-SPRINT (Run-Shuffle-Run)
  // ---------------------------------------------------------
  {
    id: "run-shuffle-run",
    name: "Sprint-Shuffle-Sprint",
    shortName: "Run-Shuffle",
    category: "Transition",
    sports: ["Basketball", "Football", "Baseball", "Tennis", "Soccer"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 60, y: 50, label: "C" },
      { id: "D", x: 85, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Shuffle", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Sprint to the first cone, transition into a lateral shuffle, then explode back into a sprint. Trains the ability to get in and out of a defensive shuffle position quickly.",
    coachingPoints: [
      "Decelerate smoothly into the shuffle position",
      "Don't cross your feet during the shuffle",
      "Explode out of the shuffle into the sprint",
      "Keep your hips low during the transition",
      "Use this drill with a partner for reaction training",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 4,
      directionChanges: 2,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "20 yards wide",
    color: "#22D3EE",
  },

  // ---------------------------------------------------------
  // 15. FOUR-CORNER DRILL
  // ---------------------------------------------------------
  {
    id: "four-corner",
    name: "Four-Corner Drill",
    shortName: "4-Corner",
    category: "Box Pattern",
    sports: ["Basketball", "Tennis", "Football", "Soccer", "Hockey"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 25, y: 75, label: "A (Start)" },
      { id: "B", x: 75, y: 75, label: "B" },
      { id: "C", x: 75, y: 25, label: "C" },
      { id: "D", x: 25, y: 25, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Carioca", direction: "forward" },
      { from: "C", to: "D", movement: "Shuffle", direction: "lateral-left" },
      { from: "D", to: "A", movement: "Backpedal", direction: "backward" },
    ],
    startCone: "A",
    description:
      "Sprint, carioca, shuffle, and backpedal around a 5x5 yard square. Each side uses a different movement type, making it one of the most comprehensive footwork drills.",
    coachingPoints: [
      "Sprint first side at maximum effort",
      "Carioca: cross your feet in front and behind alternately",
      "Shuffle: stay low, feet shoulder-width apart",
      "Backpedal: lean slightly forward, push off balls of feet",
      "Reverse direction on alternating reps",
    ],
    metrics: {
      totalDistance: "~20 yards",
      coneCount: 4,
      directionChanges: 4,
      estimatedTime: "6-9 sec",
    },
    fieldDimensions: "5 x 5 yards",
    color: "#A3E635",
  },

  // ---------------------------------------------------------
  // 16. STAGGERED SHUTTLE
  // ---------------------------------------------------------
  {
    id: "staggered-shuttle",
    name: "Staggered Shuttle",
    shortName: "Staggered",
    category: "Linear Shuttle",
    sports: ["Football", "Basketball", "Soccer", "Rugby"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 30, y: 50, label: "A" },
      { id: "B", x: 50, y: 50, label: "B (Start)" },
      { id: "C", x: 70, y: 50, label: "C" },
    ],
    path: [
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "B",
    description:
      "An abbreviated version of the Pro Agility Shuttle. Quick change of direction over a shorter distance, forcing athletes to get their footwork set into a powerful position faster.",
    coachingPoints: [
      "Straddle the middle cone at the start",
      "Plant and drive hard off the outside foot",
      "Keep your center of gravity low",
      "Touch each outside cone",
      "Focus on explosive acceleration out of each cut",
    ],
    metrics: {
      totalDistance: "~15 yards",
      coneCount: 3,
      directionChanges: 3,
      estimatedTime: "3-4 sec",
    },
    fieldDimensions: "5 yards each side",
    color: "#FB923C",
  },

  // ---------------------------------------------------------
  // 17. LATERAL CONE HOPS
  // ---------------------------------------------------------
  {
    id: "lateral-cone-hops",
    name: "Lateral Cone Hops",
    shortName: "Cone Hops",
    category: "Plyometric",
    sports: ["Track & Field", "Basketball", "Soccer", "Football", "Tennis"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 20, y: 50, label: "A" },
      { id: "B", x: 40, y: 50, label: "B" },
      { id: "C", x: 60, y: 50, label: "C" },
      { id: "D", x: 80, y: 50, label: "D" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "lateral-right" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-right" },
      { from: "D", to: "C", movement: "Sprint", direction: "lateral-left" },
      { from: "C", to: "B", movement: "Sprint", direction: "lateral-left" },
      { from: "B", to: "A", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "Hop laterally over each cone using single-leg or double-leg jumps. Builds lateral explosive power and ankle stability. Excellent for injury prevention.",
    coachingPoints: [
      "Land softly with knees bent",
      "Minimize ground contact time",
      "Keep your core tight throughout",
      "Progress from double-leg to single-leg",
      "Focus on height and distance equally",
    ],
    metrics: {
      totalDistance: "~15 yards",
      coneCount: 4,
      directionChanges: 3,
      estimatedTime: "4-6 sec",
    },
    fieldDimensions: "5 yards between cones",
    color: "#34D399",
  },

  // ---------------------------------------------------------
  // 18. BASKETBALL DEFENSIVE SLIDE
  // ---------------------------------------------------------
  {
    id: "basketball-defensive-slide",
    name: "Defensive Slide Drill",
    shortName: "Def. Slide",
    category: "Defensive",
    sports: ["Basketball", "Tennis", "Hockey"],
    difficulty: "Beginner",
    cones: [
      { id: "A", x: 15, y: 50, label: "A (Start)" },
      { id: "B", x: 50, y: 50, label: "B" },
      { id: "C", x: 85, y: 50, label: "C" },
    ],
    path: [
      { from: "A", to: "B", movement: "Shuffle", direction: "lateral-right" },
      { from: "B", to: "A", movement: "Shuffle", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Shuffle", direction: "lateral-right" },
      { from: "C", to: "A", movement: "Shuffle", direction: "lateral-left" },
    ],
    startCone: "A",
    description:
      "A fundamental defensive footwork drill. Shuffle laterally between cones while maintaining a low defensive stance. The foundation of on-ball defense in basketball.",
    coachingPoints: [
      "Stay in a low defensive stance -- hips below knees",
      "Never cross your feet",
      "Keep your arms out in defensive position",
      "Push off the back foot to initiate each shuffle",
      "Stay on the balls of your feet",
    ],
    metrics: {
      totalDistance: "~30 yards",
      coneCount: 3,
      directionChanges: 4,
      estimatedTime: "8-12 sec",
    },
    fieldDimensions: "15 yards wide",
    color: "#F59E0B",
  },

  // ---------------------------------------------------------
  // 19. SOCCER DRIBBLE SLALOM
  // ---------------------------------------------------------
  {
    id: "soccer-slalom",
    name: "Soccer Slalom Drill",
    shortName: "Slalom",
    category: "Slalom",
    sports: ["Soccer", "Hockey", "Lacrosse"],
    difficulty: "Intermediate",
    cones: [
      { id: "A", x: 50, y: 85, label: "A (Start)" },
      { id: "B", x: 35, y: 68, label: "B" },
      { id: "C", x: 65, y: 52, label: "C" },
      { id: "D", x: 35, y: 36, label: "D" },
      { id: "E", x: 65, y: 20, label: "E" },
    ],
    path: [
      { from: "A", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "D", movement: "Sprint", direction: "lateral-left" },
      { from: "D", to: "E", movement: "Sprint", direction: "lateral-right" },
    ],
    startCone: "A",
    description:
      "Five cones in a slalom/zigzag pattern. Weave through each cone at maximum speed. Used in soccer to develop close-control dribbling and tight change of direction.",
    coachingPoints: [
      "Approach each cone at an angle -- not straight on",
      "Use the outside of your foot to cut around each cone",
      "Keep the ball close to your feet",
      "Lean your body into each turn",
      "Accelerate out of each cone",
    ],
    metrics: {
      totalDistance: "~25 yards",
      coneCount: 5,
      directionChanges: 4,
      estimatedTime: "5-8 sec",
    },
    fieldDimensions: "5 yards between cones",
    color: "#10B981",
  },

  // ---------------------------------------------------------
  // 20. TENNIS SPIDER DRILL
  // ---------------------------------------------------------
  {
    id: "tennis-spider",
    name: "Tennis Spider Drill",
    shortName: "Spider",
    category: "Star Pattern",
    sports: ["Tennis", "Basketball", "Soccer"],
    difficulty: "Advanced",
    cones: [
      { id: "C", x: 50, y: 85, label: "Base" },
      { id: "A", x: 15, y: 85, label: "1" },
      { id: "B", x: 15, y: 50, label: "2" },
      { id: "D", x: 50, y: 15, label: "3" },
      { id: "E", x: 85, y: 50, label: "4" },
      { id: "F", x: 85, y: 85, label: "5" },
    ],
    path: [
      { from: "C", to: "A", movement: "Sprint", direction: "lateral-left" },
      { from: "A", to: "C", movement: "Sprint", direction: "lateral-right" },
      { from: "C", to: "B", movement: "Sprint", direction: "forward" },
      { from: "B", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "D", movement: "Sprint", direction: "forward" },
      { from: "D", to: "C", movement: "Sprint", direction: "backward" },
      { from: "C", to: "E", movement: "Sprint", direction: "forward" },
      { from: "E", to: "C", movement: "Backpedal", direction: "backward" },
      { from: "C", to: "F", movement: "Sprint", direction: "lateral-right" },
      { from: "F", to: "C", movement: "Sprint", direction: "lateral-left" },
    ],
    startCone: "C",
    description:
      "A classic tennis conditioning drill adapted for all court sports. Sprint from the baseline center to each cone and back, simulating the demands of court coverage.",
    coachingPoints: [
      "Sprint from the base to each cone and back",
      "Touch each cone with your hand",
      "Use split-step before changing direction",
      "Recover quickly to the base position",
      "Vary the order for reaction training",
    ],
    metrics: {
      totalDistance: "~80 yards",
      coneCount: 6,
      directionChanges: 10,
      estimatedTime: "20-28 sec",
    },
    fieldDimensions: "Court-width",
    color: "#FBBF24",
  },
];

// ---------------------------------------------------------
// SPORT COLORS
// ---------------------------------------------------------
export const SPORT_COLORS: Record<Sport, string> = {
  "All Sports": "#AAFF00",
  Football: "#F97316",
  Soccer: "#22C55E",
  Basketball: "#F59E0B",
  Baseball: "#EF4444",
  Tennis: "#84CC16",
  Hockey: "#38BDF8",
  Lacrosse: "#A78BFA",
  Rugby: "#FB923C",
  "Track & Field": "#F472B6",
};

export const ALL_SPORTS: Sport[] = [
  "All Sports",
  "Football",
  "Soccer",
  "Basketball",
  "Baseball",
  "Tennis",
  "Hockey",
  "Lacrosse",
  "Rugby",
  "Track & Field",
];

export const CATEGORIES = [
  "All",
  "Linear Shuttle",
  "L-Shape",
  "T-Shape",
  "Slalom",
  "Diagonal",
  "Star Pattern",
  "Zigzag",
  "Lateral Shuffle",
  "Loop Pattern",
  "Box Pattern",
  "Multi-Movement",
  "Transition",
  "Plyometric",
  "Defensive",
];

export const MOVEMENT_COLORS: Record<MovementType, string> = {
  Sprint: "#AAFF00",
  Backpedal: "#F97316",
  Shuffle: "#38BDF8",
  Crossover: "#A78BFA",
  Carioca: "#F472B6",
  "Drop Step": "#FBBF24",
};
