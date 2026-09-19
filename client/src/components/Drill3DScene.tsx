import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { Drill, ConePosition } from "@/lib/drillData";
import { MOVEMENT_COLORS } from "@/lib/drillData";
import type { LandscapeType } from "@/components/FieldLandscape";
import { getRunnerAvatar, type RunnerAvatarId } from "@/lib/runnerAvatars";

export type RunnerPosition = {
  x: number;
  y: number;
  angle: number;
  segmentIndex: number;
  progress: number;
};

type Drill3DSceneProps = {
  drill: Drill | null;
  athlete: RunnerPosition;
  isPlaying: boolean;
  isComplete: boolean;
  showPath: boolean;
  showLabels: boolean;
  avatarId: RunnerAvatarId;
  landscape?: LandscapeType;
};

const WORLD_WIDTH = 12;
const WORLD_DEPTH = 8;

function toWorld(point: Pick<ConePosition, "x" | "y">): [number, number, number] {
  return [((point.x - 50) / 100) * WORLD_WIDTH, 0.08, ((point.y - 50) / 100) * WORLD_DEPTH];
}

function fieldColors(landscape: LandscapeType | undefined) {
  if (landscape === "basketball") return { surface: "#9a5e31", stripes: "#e7c598", sky: "#111018" };
  if (landscape === "track") return { surface: "#7f1d1d", stripes: "#fca5a5", sky: "#11151b" };
  if (landscape === "hockey") return { surface: "#b9e7f1", stripes: "#60a5fa", sky: "#081c2b" };
  if (landscape === "baseball") return { surface: "#8b5a2b", stripes: "#fcd39b", sky: "#18130f" };
  return { surface: "#0f5e35", stripes: "#7cc784", sky: "#07100d" };
}

function Field({ landscape }: { landscape?: LandscapeType }) {
  const palette = fieldColors(landscape);
  const horizontalLines = Array.from({ length: 7 }, (_, i) => -WORLD_DEPTH / 2 + 0.75 + i * 1.1);
  const verticalLines = Array.from({ length: 11 }, (_, i) => -WORLD_WIDTH / 2 + 0.7 + i * 1.06);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[WORLD_WIDTH, WORLD_DEPTH]} />
      <meshStandardMaterial color={palette.surface} roughness={0.85} metalness={0.05} />
    </mesh>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[WORLD_WIDTH - 0.2, WORLD_DEPTH - 0.2]} />
      <meshBasicMaterial color={palette.surface} transparent opacity={0.15} />
    </mesh>
    {horizontalLines.map((z) => <Line key={`h-${z}`} points={[[-WORLD_WIDTH / 2 + 0.18, 0.025, z], [WORLD_WIDTH / 2 - 0.18, 0.025, z]]} color={palette.stripes} transparent opacity={0.22} lineWidth={0.6} />)}
    {verticalLines.map((x) => <Line key={`v-${x}`} points={[[x, 0.025, -WORLD_DEPTH / 2 + 0.18], [x, 0.025, WORLD_DEPTH / 2 - 0.18]]} color={palette.stripes} transparent opacity={0.13} lineWidth={0.5} />)}
    <Line points={[[-WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2], [WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2], [WORLD_WIDTH / 2, 0.03, WORLD_DEPTH / 2], [-WORLD_WIDTH / 2, 0.03, WORLD_DEPTH / 2], [-WORLD_WIDTH / 2, 0.03, -WORLD_DEPTH / 2]]} color={palette.stripes} transparent opacity={0.6} lineWidth={1} />
  </group>;
}

function Cone({ cone, active, touched, label, showLabels }: { cone: ConePosition; active: boolean; touched: boolean; label: string; showLabels: boolean }) {
  const [x, y, z] = toWorld(cone);
  const glow = active ? "#fb923c" : touched ? "#fbbf24" : "#f97316";
  return <group position={[x, y, z]}>
    <mesh castShadow position={[0, 0.19, 0]}>
      <coneGeometry args={[0.16, 0.38, 24]} />
      <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={active ? 0.6 : 0.13} roughness={0.5} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
      <circleGeometry args={[active ? 0.38 : 0.24, 32]} />
      <meshBasicMaterial color={glow} transparent opacity={active ? 0.25 : 0.1} />
    </mesh>
    {showLabels && <sprite position={[0, 0.58, 0]} scale={[0.7, 0.28, 1]}>
      <spriteMaterial color="#ffffff" transparent opacity={0.8} />
    </sprite>}
  </group>;
}

function RunnerBody({ avatarId, athlete, isPlaying }: { avatarId: RunnerAvatarId; athlete: RunnerPosition; isPlaying: boolean }) {
  const avatar = getRunnerAvatar(avatarId);
  const group = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const pace = isPlaying ? Math.sin(time * 13) : 0;
    if (group.current) {
      const [x, , z] = toWorld(athlete);
      group.current.position.x = x;
      group.current.position.z = z;
      group.current.position.y = isPlaying ? 0.04 + Math.abs(pace) * 0.05 : 0.04;
      group.current.rotation.y = -THREE.MathUtils.degToRad(athlete.angle) + Math.PI / 2;
    }
    if (leftArm.current) leftArm.current.rotation.x = isPlaying ? pace * 0.72 : 0;
    if (rightArm.current) rightArm.current.rotation.x = isPlaying ? -pace * 0.72 : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = isPlaying ? -pace * 0.64 : 0;
    if (rightLeg.current) rightLeg.current.rotation.x = isPlaying ? pace * 0.64 : 0;
    if (halo.current) {
      const scale = isPlaying ? 1.15 + Math.abs(pace) * 0.38 : 1.05;
      halo.current.scale.setScalar(scale);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = isPlaying ? 0.16 + Math.abs(pace) * 0.16 : 0.1;
    }
  });

  return <group ref={group}>
    <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <ringGeometry args={[0.32, 0.5, 36]} />
      <meshBasicMaterial color={avatar.accent} transparent opacity={0.12} side={THREE.DoubleSide} />
    </mesh>
    <mesh castShadow position={[0, 1.32, 0]}>
      <sphereGeometry args={[0.17, 20, 20]} />
      <meshStandardMaterial color="#e8b08e" roughness={0.62} />
    </mesh>
    <mesh castShadow position={[0, 1.16, -0.115]}>
      <boxGeometry args={[0.26, 0.09, 0.04]} />
      <meshStandardMaterial color={avatar.secondary} emissive={avatar.accent} emissiveIntensity={0.14} />
    </mesh>
    <mesh castShadow position={[0, 0.91, 0]}>
      <capsuleGeometry args={[0.2, 0.48, 8, 16]} />
      <meshStandardMaterial color={avatar.primary} roughness={0.42} metalness={0.16} />
    </mesh>
    <mesh castShadow position={[0, 0.95, -0.21]}>
      <boxGeometry args={[0.12, 0.38, 0.045]} />
      <meshStandardMaterial color={avatar.accent} emissive={avatar.accent} emissiveIntensity={0.25} />
    </mesh>
    <group ref={leftArm} position={[-0.23, 1.08, 0]}><mesh castShadow position={[0, -0.25, 0]}><capsuleGeometry args={[0.06, 0.36, 6, 12]} /><meshStandardMaterial color={avatar.secondary} roughness={0.48} /></mesh></group>
    <group ref={rightArm} position={[0.23, 1.08, 0]}><mesh castShadow position={[0, -0.25, 0]}><capsuleGeometry args={[0.06, 0.36, 6, 12]} /><meshStandardMaterial color={avatar.secondary} roughness={0.48} /></mesh></group>
    <group ref={leftLeg} position={[-0.115, 0.64, 0]}><mesh castShadow position={[0, -0.33, 0]}><capsuleGeometry args={[0.085, 0.46, 6, 12]} /><meshStandardMaterial color={avatar.primary} roughness={0.42} /></mesh><mesh position={[0, -0.62, 0.07]} castShadow><boxGeometry args={[0.13, 0.08, 0.3]} /><meshStandardMaterial color={avatar.secondary} /></mesh></group>
    <group ref={rightLeg} position={[0.115, 0.64, 0]}><mesh castShadow position={[0, -0.33, 0]}><capsuleGeometry args={[0.085, 0.46, 6, 12]} /><meshStandardMaterial color={avatar.primary} roughness={0.42} /></mesh><mesh position={[0, -0.62, 0.07]} castShadow><boxGeometry args={[0.13, 0.08, 0.3]} /><meshStandardMaterial color={avatar.secondary} /></mesh></group>
  </group>;
}

function Scene({ drill, athlete, isPlaying, isComplete, showPath, showLabels, avatarId, landscape }: Drill3DSceneProps) {
  const cones = drill?.cones ?? [];
  const segmentPath = useMemo(() => drill?.path.map((segment) => {
    const from = cones.find((cone) => cone.id === segment.from);
    const to = cones.find((cone) => cone.id === segment.to);
    return from && to ? { from, to, movement: segment.movement } : null;
  }).filter(Boolean) ?? [], [cones, drill?.path]);
  const palette = fieldColors(landscape);

  return <>
    <color attach="background" args={[palette.sky]} />
    <ambientLight intensity={1.15} />
    <hemisphereLight intensity={0.85} color="#d9f9ff" groundColor={palette.surface} />
    <spotLight position={[2.8, 8, 2.5]} angle={0.48} penumbra={0.7} intensity={2.2} color="#ffffff" castShadow />
    <pointLight position={[-4, 2.5, -2.5]} intensity={2} color={getRunnerAvatar(avatarId).accent} />
    <PerspectiveCamera makeDefault position={[0, 7.2, 8.7]} fov={46} />
    <Field landscape={landscape} />
    {showPath && segmentPath.map((segment, index) => segment && <Line key={`${segment.from.id}-${segment.to.id}`} points={[toWorld(segment.from), toWorld(segment.to)]} color={MOVEMENT_COLORS[segment.movement]} transparent opacity={0.84} lineWidth={1.8} />)}
    {cones.map((cone) => {
      const active = drill && isPlaying && !isComplete && (drill.path[athlete.segmentIndex]?.from === cone.id || drill.path[athlete.segmentIndex]?.to === cone.id);
      const touched = drill ? athlete.segmentIndex > drill.path.findIndex((segment) => segment.to === cone.id) : false;
      return <Cone key={cone.id} cone={cone} active={Boolean(active)} touched={touched} label={cone.label} showLabels={showLabels} />;
    })}
    {drill && <RunnerBody avatarId={avatarId} athlete={athlete} isPlaying={isPlaying && !isComplete} />}
    <OrbitControls enablePan={false} minDistance={6.5} maxDistance={13} maxPolarAngle={1.38} minPolarAngle={0.55} target={[0, 0.25, 0]} />
  </>;
}

export default function Drill3DScene(props: Drill3DSceneProps) {
  return <div className="absolute inset-0 overflow-hidden bg-[#07100d]" data-testid="drill-3d-scene">
    <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: false }}>
      <Scene {...props} />
    </Canvas>
    <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/45 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-white/60 backdrop-blur-sm">3D field · drag to orbit</div>
  </div>;
}
