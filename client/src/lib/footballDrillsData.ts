// ============================================================
// Football Drills Intelligence Database
// Sources: NFL Combine, Performance Lab of California, GoRout,
//          King Sports Training, ExRx.net, NSCA
// ============================================================

export type MovementType =
  | "linear_sprint"
  | "lateral_shuffle"
  | "backpedal"
  | "change_of_direction"
  | "crossover_run"
  | "deceleration"
  | "acceleration"
  | "hip_rotation";

export type MuscleGroup =
  | "Quadriceps"
  | "Hamstrings"
  | "Glutes"
  | "Hip Flexors"
  | "Calves"
  | "Core"
  | "Hip Abductors"
  | "Hip Adductors"
  | "Ankles"
  | "Lower Back";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced" | "Elite";
export type PositionGroup = "All Positions" | "Skill Players" | "Linemen" | "DBs/LBs" | "WR/TE" | "RB/QB";

export interface CoachingCue {
  phase: string;
  cue: string;
}

export interface MovementPhase {
  name: string;
  description: string;
  keyPoints: string[];
  movementTypes: MovementType[];
}

export interface VideoResource {
  title: string;
  url: string;
  source: string;
  coach?: string;
  duration?: string;
}

export interface TrainingModule {
  sets: number;
  reps: number;
  rest: string;
  progressions: string[];
  regressions: string[];
}

export interface FootballDrill {
  id: string;
  name: string;
  shortName: string;
  category: string;
  difficulty: DifficultyLevel;
  positions: PositionGroup[];
  description: string;
  origin: string;
  coneCount: number;
  coneSetup: string;
  totalDistance: string;
  targetTime?: { elite: string; good: string; average: string };
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  movementPhases: MovementPhase[];
  coachingCues: CoachingCue[];
  commonErrors: string[];
  trainingModule: TrainingModule;
  videos: VideoResource[];
  exrxReference?: string;
  nflCombineEvent: boolean;
  tags: string[];
}

export const FOOTBALL_DRILLS: FootballDrill[] = [
  {
    id: "pro-agility-5-10-5",
    name: "Pro Agility Shuttle (5-10-5)",
    shortName: "5-10-5",
    category: "NFL Combine",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "The most iconic NFL Combine drill. Athletes start at the middle cone, sprint 5 yards to one side, reverse direction and sprint 10 yards to the opposite side, then sprint 5 yards back through the start. Tests explosive acceleration, deceleration, and change-of-direction ability.",
    origin: "NFL Scouting Combine — used since the 1980s to evaluate lateral quickness and COD speed.",
    coneCount: 3,
    coneSetup: "Three cones in a straight line, 5 yards apart (total span: 10 yards).",
    totalDistance: "20 yards",
    targetTime: { elite: "< 4.0s", good: "4.0–4.3s", average: "4.3–4.6s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Set Position",
        description: "Three-point stance at center cone, weight forward on fingertips.",
        keyPoints: ["Feet shoulder-width apart", "Hips lower than shoulders", "Eyes forward"],
        movementTypes: ["acceleration"],
      },
      {
        name: "First 5-Yard Burst",
        description: "Explosive lateral sprint to the first cone, planting outside foot.",
        keyPoints: ["Drive off inside foot", "Stay low through first 3 steps", "Touch line with hand"],
        movementTypes: ["linear_sprint", "deceleration"],
      },
      {
        name: "10-Yard Return",
        description: "Plant and explode 10 yards to the opposite cone.",
        keyPoints: ["Plant foot perpendicular to line", "Lean into the cut", "Pump arms aggressively"],
        movementTypes: ["change_of_direction", "linear_sprint", "deceleration"],
      },
      {
        name: "Final 5-Yard Finish",
        description: "Plant and sprint back through the start/finish line.",
        keyPoints: ["Don't decelerate early", "Drive through the line", "Lean forward at finish"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Start", cue: "Explode off your fingertips — think of a sprinter's starting block." },
      { phase: "Plant", cue: "Chop your feet 2–3 steps before the cone to set your plant foot." },
      { phase: "Cut", cue: "Sink your hips on the cut — don't cut upright or you'll lose speed." },
      { phase: "Arms", cue: "Opposite arm drives forward on every cut — arms create momentum." },
      { phase: "Finish", cue: "Run THROUGH the line, not TO it — accelerate the last 2 yards." },
    ],
    commonErrors: [
      "Cutting upright — leads to slipping and lost speed",
      "Not touching the line — results in DQ at combine",
      "Crossing feet on the cut instead of planting",
      "Decelerating 2–3 yards before the finish",
      "Starting with wrong foot forward for dominant side",
    ],
    trainingModule: {
      sets: 4,
      reps: 3,
      rest: "90–120 seconds between reps, 3 min between sets",
      progressions: [
        "Add resistance band around waist",
        "Weighted vest (5–10 lbs)",
        "Reaction start — coach signals direction",
      ],
      regressions: [
        "Walk through the pattern first",
        "Reduce to 3-5-3 (shorter distances)",
        "Use visual markers on ground",
      ],
    },
    videos: [
      {
        title: "Pro Agility 5-10-5 — Full Technique Breakdown",
        url: "https://www.youtube.com/watch?v=NTPv84f2ykc",
        source: "YouTube",
        coach: "Trevor Theismann",
        duration: "3:45",
      },
      {
        title: "Master the Pro Agility Test with Izell Reese (NFL Vet)",
        url: "https://www.youtube.com/watch?v=9TiLF0n6n-M",
        source: "YouTube",
        coach: "Izell Reese",
        duration: "4:12",
      },
      {
        title: "How To Improve Your Pro Agility for Football — NFL Combine",
        url: "https://www.youtube.com/watch?v=SVG8Qmp1sy0",
        source: "YouTube",
        duration: "5:30",
      },
      {
        title: "Instructions for the Pro Agility Test (SKLZ Official)",
        url: "https://www.youtube.com/watch?v=z-wV9O8y-a0",
        source: "YouTube",
        coach: "SKLZ",
        duration: "2:15",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: true,
    tags: ["combine", "shuttle", "lateral", "COD", "acceleration", "football", "beginner-friendly"],
  },
  {
    id: "l-drill-3-cone",
    name: "L-Drill (3-Cone Drill)",
    shortName: "L-Drill",
    category: "NFL Combine",
    difficulty: "Advanced",
    positions: ["All Positions"],
    description:
      "The L-Drill tests an athlete's ability to change direction at high speed in a small space. Athletes sprint 5 yards, return, then navigate an L-shaped pattern around three cones — requiring sprinting, stopping, backpedaling, and sharp cuts in rapid succession.",
    origin: "NFL Scouting Combine — one of the primary tests for skill position players and defensive backs.",
    coneCount: 3,
    coneSetup: "Three cones forming an L-shape: Cone A at start, Cone B 5 yards ahead, Cone C 5 yards to the right of Cone B.",
    totalDistance: "30 yards",
    targetTime: { elite: "< 6.5s", good: "6.5–7.0s", average: "7.0–7.5s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles", "Lower Back"],
    movementPhases: [
      {
        name: "First Sprint",
        description: "Sprint from Cone A to Cone B (5 yards), touch the line.",
        keyPoints: ["Drive off the line explosively", "Stay low", "Touch with nearest hand"],
        movementTypes: ["acceleration", "linear_sprint", "deceleration"],
      },
      {
        name: "Return Sprint",
        description: "Sprint back from Cone B to Cone A (5 yards), touch the line.",
        keyPoints: ["Plant outside foot hard", "Explode back immediately", "Don't waste time at the cone"],
        movementTypes: ["change_of_direction", "linear_sprint", "deceleration"],
      },
      {
        name: "L-Pattern Entry",
        description: "Sprint from Cone A past Cone B, curve around to Cone C.",
        keyPoints: ["Lean into the curve", "Short choppy steps around Cone B", "Eyes on Cone C"],
        movementTypes: ["acceleration", "linear_sprint", "hip_rotation"],
      },
      {
        name: "L-Pattern Return",
        description: "Navigate back from Cone C around Cone B to Cone A.",
        keyPoints: ["Tight turns — don't drift wide", "Stay on the balls of your feet", "Accelerate out of each turn"],
        movementTypes: ["change_of_direction", "crossover_run", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Cone B Touch", cue: "Touch with the hand closest to the cone — saves 0.1–0.2 seconds." },
      { phase: "L-Turn", cue: "Lean your shoulder into the turn — your body should be at 45° through the curve." },
      { phase: "Footwork", cue: "Use crossover steps (not shuffle) around the L-turn for maximum speed." },
      { phase: "Eyes", cue: "Look ahead to Cone C while still approaching Cone B — anticipate the turn." },
      { phase: "Finish", cue: "Sprint THROUGH Cone A — don't coast to the finish." },
    ],
    commonErrors: [
      "Wide turns around the L — adds distance and time",
      "Slowing down too early before Cone B",
      "Using wrong hand to touch the line",
      "Standing upright during the L-turn",
      "Not accelerating out of the final turn",
    ],
    trainingModule: {
      sets: 4,
      reps: 2,
      rest: "2–3 minutes between reps",
      progressions: [
        "Add a reactive start (coach signals)",
        "Blindfolded approach to first cone",
        "Combine with 40-yard dash as a complex",
      ],
      regressions: [
        "Walk the L-pattern first",
        "Practice each segment separately",
        "Use a wider L (7 yards instead of 5)",
      ],
    },
    videos: [
      {
        title: "L Drill — 3 Cone Drill Technique | NFL Combine Training",
        url: "https://www.youtube.com/watch?v=_KtUvR2zcNU",
        source: "YouTube",
        duration: "4:22",
      },
      {
        title: "NFL 101: The 3 Cone Drill | NFL Combine",
        url: "https://www.youtube.com/watch?v=OmvERmXLlmU",
        source: "YouTube",
        coach: "NFL Official",
        duration: "2:45",
      },
      {
        title: "NFL Combine Drills: How to Crush the 3 Cone Drill — Izell Reese",
        url: "https://www.youtube.com/watch?v=-jDfMe_tuXU",
        source: "YouTube",
        coach: "Izell Reese",
        duration: "5:10",
      },
      {
        title: "How To Dominate the NFL Combine Shuttle Run and 3 Cone Drill",
        url: "https://www.youtube.com/watch?v=DsNbP0HEtHc",
        source: "YouTube",
        duration: "6:15",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: true,
    tags: ["combine", "L-drill", "3-cone", "COD", "agility", "football", "advanced"],
  },
  {
    id: "t-drill",
    name: "T-Drill",
    shortName: "T-Drill",
    category: "Speed & Agility",
    difficulty: "Intermediate",
    positions: ["All Positions"],
    description:
      "A classic multi-directional agility drill forming a T-shape. Athletes sprint forward, shuffle laterally in both directions, then backpedal to start. Widely used by university programs to test lateral quickness, forward sprint, and backpedal ability in a single drill.",
    origin: "University strength & conditioning programs — used by Alabama, Ohio State, and most D1 programs.",
    coneCount: 4,
    coneSetup: "Cone A at start, Cone B 10 yards ahead, Cone C 5 yards left of B, Cone D 5 yards right of B (total top width: 10 yards).",
    totalDistance: "40 yards",
    targetTime: { elite: "< 8.5s", good: "8.5–9.5s", average: "9.5–10.5s" },
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Abductors"],
    secondaryMuscles: ["Calves", "Core", "Hip Adductors", "Ankles"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint from Cone A to Cone B (10 yards).",
        keyPoints: ["Explosive start", "Stay low first 5 yards", "Decelerate into Cone B"],
        movementTypes: ["acceleration", "linear_sprint", "deceleration"],
      },
      {
        name: "Left Shuffle",
        description: "Lateral shuffle from Cone B to Cone C (5 yards), touch the cone.",
        keyPoints: ["Don't cross feet", "Stay low in athletic stance", "Quick touch with outside hand"],
        movementTypes: ["lateral_shuffle", "deceleration"],
      },
      {
        name: "Right Shuffle",
        description: "Lateral shuffle from Cone C across to Cone D (10 yards), touch the cone.",
        keyPoints: ["Maintain shuffle — no crossover", "Drive off inside foot", "Stay square to the line"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Return Shuffle",
        description: "Shuffle back from Cone D to Cone B (5 yards).",
        keyPoints: ["Same technique as outward shuffle", "Accelerate back to center"],
        movementTypes: ["lateral_shuffle", "deceleration"],
      },
      {
        name: "Backpedal Finish",
        description: "Backpedal from Cone B back to Cone A (10 yards).",
        keyPoints: ["Stay on balls of feet", "Lean forward slightly", "Don't look over shoulder"],
        movementTypes: ["backpedal"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Keep your nose over your toes — don't let your hips drift back." },
      { phase: "Touch", cue: "Bend at the knees to touch the cone — not at the waist." },
      { phase: "Backpedal", cue: "Short, quick steps — don't reach back with your feet." },
      { phase: "Transition", cue: "Open your hips fully when transitioning from shuffle to backpedal." },
      { phase: "Width", cue: "Stay in your athletic stance — feet shoulder-width apart throughout the shuffle." },
    ],
    commonErrors: [
      "Crossing feet during the lateral shuffle",
      "Standing upright during the shuffle",
      "Bending at the waist (not knees) to touch cones",
      "Slow transition from shuffle to backpedal",
      "Drifting past the cone on the shuffle",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "60–90 seconds between reps",
      progressions: [
        "Increase cone distance to 6 yards on each side",
        "Add a ball catch at Cone B",
        "Reactive T-drill — coach points direction",
      ],
      regressions: [
        "Reduce top width to 3 yards per side",
        "Walk through the pattern",
        "Practice shuffle only (no sprint/backpedal)",
      ],
    },
    videos: [
      {
        title: "T Drill — Football Agility Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "4:30",
      },
      {
        title: "10 Football Agility Drills — T-Drill Breakdown",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "6:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["t-drill", "lateral", "backpedal", "university", "multi-directional", "football"],
  },
  {
    id: "x-drill",
    name: "X-Drill",
    shortName: "X-Drill",
    category: "Reaction & Agility",
    difficulty: "Advanced",
    positions: ["DBs/LBs", "Skill Players"],
    description:
      "A reaction-based drill using 4 cones in a square. Athletes start in the center and react to a coach's signal, sprinting to the designated cone. Works multiple sports postures: change of direction, change of footwork, and change of angle. Simulates the defensive read-and-react demands of football.",
    origin: "King Sports Training — widely adopted by D1 university defensive back coaches.",
    coneCount: 4,
    coneSetup: "Four cones in a 5×5 yard square. Athlete starts in the center of the square.",
    totalDistance: "Varies (reaction-based)",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Athletic Stance",
        description: "Start in the center of the square in a low athletic ready position.",
        keyPoints: ["Knees bent 30°", "Weight on balls of feet", "Eyes on coach"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Reaction Sprint",
        description: "React to coach's signal and sprint to the designated cone.",
        keyPoints: ["First step is a drop step", "Drive off the back foot", "Stay low through first 3 steps"],
        movementTypes: ["acceleration", "linear_sprint", "change_of_direction"],
      },
      {
        name: "Touch & Return",
        description: "Touch the cone and return to center, ready for the next signal.",
        keyPoints: ["Quick deceleration", "Immediate reset to athletic stance", "Eyes back on coach"],
        movementTypes: ["deceleration", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Stance", cue: "Stay on the balls of your feet — flat-footed athletes react 0.2s slower." },
      { phase: "React", cue: "See it, go — don't think, just react. Trust your training." },
      { phase: "First Step", cue: "Drop step toward the cone — don't false step in the opposite direction." },
      { phase: "Return", cue: "Decelerate with control — don't stumble back to center." },
    ],
    commonErrors: [
      "False stepping (stepping away from the target first)",
      "Flat-footed stance — kills reaction time",
      "Looking at feet instead of coach",
      "Slow reset after touching the cone",
    ],
    trainingModule: {
      sets: 4,
      reps: 5,
      rest: "45–60 seconds between sets",
      progressions: [
        "Increase square to 7×7 yards",
        "Add a ball catch at each cone",
        "Two consecutive signals without returning to center",
      ],
      regressions: [
        "Reduce to 3×3 yard square",
        "Pre-determine direction (no reaction element)",
        "Walk through each direction",
      ],
    },
    videos: [
      {
        title: "X-Drill — Football Speed & Agility Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "3:20",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["x-drill", "reaction", "defensive", "DB", "LB", "agility", "advanced"],
  },
  {
    id: "w-drill",
    name: "W-Drill",
    shortName: "W-Drill",
    category: "Speed & Agility",
    difficulty: "Intermediate",
    positions: ["WR/TE", "Skill Players", "DBs/LBs"],
    description:
      "Cones arranged in a W-shape force athletes to make sharp cuts around each cone. Excellent for wide receivers and defensive backs, developing the ability to accelerate, decelerate, and redirect at game speed. Multiple variations: standard (5-yard spacing), tight (3-yard), and wide (10-yard).",
    origin: "Performance Lab of California — widely used by WR coaches at the college and pro level.",
    coneCount: 5,
    coneSetup: "Five cones in a W-pattern. Bottom two cones 5 yards apart, top three cones staggered 5 yards ahead and between the bottom cones.",
    totalDistance: "35–50 yards depending on variation",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Calves"],
    secondaryMuscles: ["Core", "Hip Flexors", "Ankles", "Hip Abductors"],
    movementPhases: [
      {
        name: "Entry Sprint",
        description: "Sprint from start to first cone at full speed.",
        keyPoints: ["Drive phase — stay low first 3 steps", "Build speed into the first cut"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Cut Sequence",
        description: "Navigate around each cone in the W-pattern, cutting off the outside foot.",
        keyPoints: ["Plant outside foot at each cone", "Lean into the cut", "Accelerate out of each turn"],
        movementTypes: ["change_of_direction", "deceleration", "acceleration"],
      },
      {
        name: "Final Acceleration",
        description: "Sprint through the last cone at full speed.",
        keyPoints: ["Don't decelerate early", "Drive arms aggressively", "Lean forward"],
        movementTypes: ["linear_sprint", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Cut", cue: "Cut off the outside foot — the foot furthest from the cone." },
      { phase: "Lean", cue: "Your shoulder should point toward the next cone as you cut." },
      { phase: "Eyes", cue: "Look 2 cones ahead — anticipate the pattern, don't react to each cone." },
      { phase: "Arms", cue: "Pump your arms hard out of each cut — they drive your acceleration." },
    ],
    commonErrors: [
      "Cutting off the inside foot — loses power and speed",
      "Drifting wide around cones instead of tight cuts",
      "Decelerating too early before each cone",
      "Looking down at feet instead of ahead",
    ],
    trainingModule: {
      sets: 3,
      reps: 4,
      rest: "60–90 seconds between reps",
      progressions: [
        "Tight W-drill (3-yard spacing)",
        "Add a ball catch at the final cone",
        "Backward W-drill (backpedal variation)",
      ],
      regressions: [
        "Wide W-drill (10-yard spacing for more time to accelerate)",
        "Walk through the pattern",
        "Reduce to 3 cones",
      ],
    },
    videos: [
      {
        title: "W-Drill — Football Speed & Agility Training",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:00",
      },
      {
        title: "16 Best Cone Drills — W-Drill Included",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "8:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["w-drill", "WR", "DB", "cuts", "COD", "football", "receiver"],
  },
  {
    id: "box-drill",
    name: "Box Drill",
    shortName: "Box",
    category: "Multi-Directional",
    difficulty: "Intermediate",
    positions: ["DBs/LBs", "Skill Players", "All Positions"],
    description:
      "Four cones in a square. Athletes sprint forward, shuffle laterally, backpedal, and shuffle back — completing a full box pattern. Develops all four movement directions used in football. Particularly beneficial for defensive backs and linebackers who must transition between all movement planes.",
    origin: "Standard university S&C program drill — used at Alabama, Georgia, LSU, and most major programs.",
    coneCount: 4,
    coneSetup: "Four cones in a 5×5 yard square.",
    totalDistance: "20 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Abductors"],
    secondaryMuscles: ["Calves", "Core", "Hip Adductors", "Lower Back"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint from Cone A to Cone B (5 yards).",
        keyPoints: ["Explosive start", "Stay low"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Lateral Shuffle",
        description: "Shuffle from Cone B to Cone C (5 yards).",
        keyPoints: ["Stay square", "Don't cross feet", "Maintain low stance"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Backpedal",
        description: "Backpedal from Cone C to Cone D (5 yards).",
        keyPoints: ["Short quick steps", "Lean forward slightly", "Arms active"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Return Shuffle",
        description: "Shuffle from Cone D back to Cone A (5 yards).",
        keyPoints: ["Accelerate back to start", "Stay low"],
        movementTypes: ["lateral_shuffle"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Imagine a wall in front of you — stay square to it throughout." },
      { phase: "Backpedal", cue: "Lean slightly forward — don't sit back or you'll slow down." },
      { phase: "Corners", cue: "Open your hips at each corner — don't just pivot your feet." },
      { phase: "Rhythm", cue: "Find a rhythm — the box drill should feel like a continuous flow." },
    ],
    commonErrors: [
      "Crossing feet in the shuffle",
      "Leaning back in the backpedal",
      "Slowing down at each corner",
      "Losing square body position during shuffle",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "60 seconds between reps",
      progressions: [
        "Increase square to 7×7 yards",
        "Add spin move at one corner",
        "Reactive box — coach calls direction at each corner",
      ],
      regressions: [
        "Reduce to 3×3 yard square",
        "Practice each side separately",
        "Walk through the full pattern",
      ],
    },
    videos: [
      {
        title: "Box Drill for Cornerbacks — DeMarcus Van Dyke, USF",
        url: "https://www.youtube.com/watch?v=DwNlyWBDotg",
        source: "YouTube",
        coach: "DeMarcus Van Dyke (USF)",
        duration: "3:15",
      },
      {
        title: "Run Faster & Cut Quicker — Box Drill Like a Pro",
        url: "https://www.youtube.com/watch?v=vLws4AFCvjI",
        source: "YouTube",
        duration: "4:45",
      },
      {
        title: "Multi-Purpose Football Box Drill",
        url: "https://www.youtube.com/watch?v=bdFK3PTxeZQ",
        source: "YouTube",
        duration: "3:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["box-drill", "DB", "LB", "multi-directional", "backpedal", "shuffle", "football"],
  },
  {
    id: "star-drill",
    name: "Star Drill",
    shortName: "Star",
    category: "Multi-Directional",
    difficulty: "Advanced",
    positions: ["All Positions", "Skill Players"],
    description:
      "One of the most demanding multi-directional drills. Five cones in a star pattern — one center cone and four outer cones. Athletes sprint from center to each outer cone and back, working all angles of acceleration and deceleration. Excellent for basketball, football, and soccer players.",
    origin: "Performance Lab of California / Eddie George Five-Star Drill — popularized by NFL RB Eddie George.",
    coneCount: 5,
    coneSetup: "Center cone with four outer cones at 5–10 yards in a star/cross pattern (N, S, E, W).",
    totalDistance: "40–80 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Ankles"],
    movementPhases: [
      {
        name: "Center Start",
        description: "Begin at center cone in athletic stance.",
        keyPoints: ["Low stance", "Weight balanced", "Eyes scanning all cones"],
        movementTypes: ["acceleration"],
      },
      {
        name: "Spoke Sprints",
        description: "Sprint to each outer cone and return to center, repeating for all 4 spokes.",
        keyPoints: ["Touch each outer cone", "Full sprint to each cone", "Decelerate and return"],
        movementTypes: ["linear_sprint", "deceleration", "change_of_direction", "acceleration"],
      },
    ],
    coachingCues: [
      { phase: "Start", cue: "Stay on the balls of your feet between spokes — ready to go any direction." },
      { phase: "Sprint", cue: "Attack each cone — don't jog to it." },
      { phase: "Touch", cue: "Low touch — bend your knees, not your back." },
      { phase: "Return", cue: "Open your hips toward center before you start the return sprint." },
    ],
    commonErrors: [
      "Jogging between spokes instead of sprinting",
      "Not touching the outer cones",
      "Losing athletic stance between reps",
      "Bending at the waist to touch cones",
    ],
    trainingModule: {
      sets: 3,
      reps: 3,
      rest: "2 minutes between reps",
      progressions: [
        "Increase outer cone distance to 10 yards",
        "Reactive star — coach calls which cone",
        "Add a ball catch at each outer cone",
      ],
      regressions: [
        "Reduce to 3 spokes (Y-drill)",
        "Reduce distance to 3 yards per spoke",
        "Walk the pattern",
      ],
    },
    videos: [
      {
        title: "Eddie George: Speed — Five-Star Drill",
        url: "https://www.youtube.com/watch?v=b1P1UYmfn_w",
        source: "YouTube",
        coach: "Eddie George (NFL RB)",
        duration: "2:30",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["star-drill", "multi-directional", "advanced", "football", "basketball", "soccer"],
  },
  {
    id: "crown-drill",
    name: "Crown Drill",
    shortName: "Crown",
    category: "Multi-Directional",
    difficulty: "Advanced",
    positions: ["DBs/LBs", "Skill Players"],
    description:
      "A complex multi-movement drill combining side shuffles, open hip runs, backpedals, and forward sprints in sequence. Named for the crown-like path through the cones. Specifically designed to replicate the movement demands of defensive backs and linebackers reading and reacting to offensive routes.",
    origin: "Performance Lab of California — used by DB coaches at the university level.",
    coneCount: 5,
    coneSetup: "Five cones in a crown/arc pattern, each 5 yards apart.",
    totalDistance: "30–40 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Hip Flexors"],
    secondaryMuscles: ["Calves", "Core", "Hip Abductors", "Hip Adductors"],
    movementPhases: [
      {
        name: "Side Shuffle",
        description: "Shuffle laterally to the first cone.",
        keyPoints: ["Stay square", "Low athletic stance"],
        movementTypes: ["lateral_shuffle"],
      },
      {
        name: "Open Hip Run",
        description: "Open hips and sprint to the next cone.",
        keyPoints: ["Full hip rotation", "Drive off the plant foot"],
        movementTypes: ["hip_rotation", "linear_sprint"],
      },
      {
        name: "Backpedal",
        description: "Backpedal to the next cone.",
        keyPoints: ["Short quick steps", "Stay balanced"],
        movementTypes: ["backpedal"],
      },
      {
        name: "Shuffle & Finish",
        description: "Final shuffle and sprint to complete the crown pattern.",
        keyPoints: ["Maintain technique through fatigue", "Accelerate through the finish"],
        movementTypes: ["lateral_shuffle", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Shuffle", cue: "Keep your chest facing forward — don't rotate your torso during the shuffle." },
      { phase: "Open Hip", cue: "Full hip rotation — your belt buckle should point toward the next cone." },
      { phase: "Transition", cue: "Smooth transitions between movements — don't pause between phases." },
    ],
    commonErrors: [
      "Rotating torso during the shuffle",
      "Incomplete hip rotation on the open hip run",
      "Pausing between movement phases",
      "Standing upright during backpedal",
    ],
    trainingModule: {
      sets: 3,
      reps: 3,
      rest: "90 seconds between reps",
      progressions: [
        "Increase cone spacing to 7 yards",
        "Add a ball catch during the backpedal",
        "Reactive version — coach calls next movement",
      ],
      regressions: [
        "Reduce to 3 cones",
        "Practice each movement phase separately",
        "Slow-motion walkthrough",
      ],
    },
    videos: [
      {
        title: "Crown Drill — Multi-Movement Football Agility",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "5:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["crown-drill", "DB", "LB", "backpedal", "shuffle", "open-hip", "advanced"],
  },
  {
    id: "run-shuffle-run",
    name: "Run-Shuffle-Run",
    shortName: "RSR",
    category: "Transition Drills",
    difficulty: "Beginner",
    positions: ["All Positions", "DBs/LBs"],
    description:
      "Develops the critical ability to transition in and out of a lateral shuffle at speed. Athletes sprint forward, transition to a lateral shuffle, then transition back to a forward sprint. Essential for defensive players who must change movement modes rapidly during coverage.",
    origin: "King Sports Training — widely used in high school and college defensive back training.",
    coneCount: 4,
    coneSetup: "Four cones in a line, 5 yards apart.",
    totalDistance: "15 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Hip Abductors", "Glutes"],
    secondaryMuscles: ["Calves", "Core", "Ankles"],
    movementPhases: [
      {
        name: "Forward Sprint",
        description: "Sprint to the first cone.",
        keyPoints: ["Explosive start", "Stay low"],
        movementTypes: ["acceleration", "linear_sprint"],
      },
      {
        name: "Shuffle Transition",
        description: "Transition to lateral shuffle at the first cone.",
        keyPoints: ["Plant foot hard", "Open hips to shuffle direction", "Stay low"],
        movementTypes: ["lateral_shuffle", "change_of_direction"],
      },
      {
        name: "Sprint Transition",
        description: "Transition back to forward sprint at the second cone.",
        keyPoints: ["Open hips forward", "Drive off plant foot", "Accelerate immediately"],
        movementTypes: ["change_of_direction", "acceleration", "linear_sprint"],
      },
    ],
    coachingCues: [
      { phase: "Transition", cue: "The transition is the drill — focus on making it seamless and fast." },
      { phase: "Shuffle", cue: "Stay low — don't pop up when you transition to the shuffle." },
      { phase: "Sprint", cue: "Explode out of the shuffle — don't ease into the sprint." },
    ],
    commonErrors: [
      "Slowing down too much during transitions",
      "Standing upright during the shuffle",
      "Crossing feet in the shuffle",
      "Hesitating at transition points",
    ],
    trainingModule: {
      sets: 4,
      reps: 4,
      rest: "45 seconds between reps",
      progressions: [
        "Run-Shuffle-Shuffle-Run (double shuffle)",
        "Add resistance band",
        "Reactive version with coach signal",
      ],
      regressions: [
        "Slow down the transition",
        "Practice sprint-to-shuffle only",
        "Reduce distances to 3 yards",
      ],
    },
    videos: [
      {
        title: "Run-Shuffle-Run — Football Speed Training",
        url: "https://www.youtube.com/watch?v=MCvNd4hBK4A",
        source: "YouTube",
        coach: "Coach King",
        duration: "3:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["shuffle", "transition", "DB", "beginner", "football", "lateral"],
  },
  {
    id: "figure-8-drill",
    name: "Figure 8 Drill",
    shortName: "Fig-8",
    category: "Speed & Agility",
    difficulty: "Beginner",
    positions: ["All Positions"],
    description:
      "Athletes run a figure-8 pattern around two cones placed 5 yards apart. Develops curved running mechanics, hip flexibility, and the ability to accelerate and decelerate through rounded paths. Great for all skill levels and sports.",
    origin: "Standard agility training — used across all sports at all levels.",
    coneCount: 2,
    coneSetup: "Two cones 5 yards apart in a straight line.",
    totalDistance: "30–40 yards",
    primaryMuscles: ["Quadriceps", "Hamstrings", "Glutes", "Calves"],
    secondaryMuscles: ["Core", "Hip Flexors", "Ankles"],
    movementPhases: [
      {
        name: "Figure-8 Loop",
        description: "Run a continuous figure-8 around both cones.",
        keyPoints: ["Lean into each curve", "Short choppy steps around cones", "Accelerate on the straight"],
        movementTypes: ["linear_sprint", "change_of_direction", "hip_rotation"],
      },
    ],
    coachingCues: [
      { phase: "Curve", cue: "Lean your inside shoulder toward the cone as you curve around it." },
      { phase: "Straight", cue: "Accelerate on the straight between cones — don't cruise." },
      { phase: "Eyes", cue: "Look ahead to the next cone, not at the ground." },
    ],
    commonErrors: [
      "Running too wide around the cones",
      "Slowing down on the straight sections",
      "Not leaning into the curves",
    ],
    trainingModule: {
      sets: 3,
      reps: 5,
      rest: "30 seconds between reps",
      progressions: [
        "Increase cone distance to 10 yards",
        "Add a ball dribble (basketball) or ball carry (football)",
        "Timed figure-8 for competition",
      ],
      regressions: [
        "Reduce cone distance to 3 yards",
        "Walk the pattern first",
        "Single loop before adding the 8",
      ],
    },
    videos: [
      {
        title: "Figure 8 Drill — Football Agility Training",
        url: "https://www.youtube.com/watch?v=ML7rQ31e7p0",
        source: "YouTube",
        duration: "4:00",
      },
    ],
    exrxReference: "https://exrx.net/Sports/Sprint",
    nflCombineEvent: false,
    tags: ["figure-8", "beginner", "curves", "all-sports", "football", "agility"],
  },
];

export const DRILL_CATEGORIES = [
  "NFL Combine",
  "Speed & Agility",
  "Reaction & Agility",
  "Multi-Directional",
  "Transition Drills",
];

export const POSITION_GROUPS: PositionGroup[] = [
  "All Positions",
  "Skill Players",
  "Linemen",
  "DBs/LBs",
  "WR/TE",
  "RB/QB",
];

export const DIFFICULTY_COLORS: Record<DifficultyLevel, string> = {
  Beginner: "#22c55e",
  Intermediate: "#f59e0b",
  Advanced: "#ef4444",
  Elite: "#a855f7",
};

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  linear_sprint: "Linear Sprint",
  lateral_shuffle: "Lateral Shuffle",
  backpedal: "Backpedal",
  change_of_direction: "Change of Direction",
  crossover_run: "Crossover Run",
  deceleration: "Deceleration",
  acceleration: "Acceleration",
  hip_rotation: "Hip Rotation",
};

export const MOVEMENT_TYPE_COLORS: Record<MovementType, string> = {
  linear_sprint: "#3b82f6",
  lateral_shuffle: "#f59e0b",
  backpedal: "#8b5cf6",
  change_of_direction: "#ef4444",
  crossover_run: "#06b6d4",
  deceleration: "#f97316",
  acceleration: "#22c55e",
  hip_rotation: "#ec4899",
};
