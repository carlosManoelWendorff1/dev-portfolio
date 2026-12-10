"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Effect } from "postprocessing";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Scene layout (metres). The TV screen is the main light source.
const DESK_Y = 0.75;
const TV = { x: 0.25, w: 0.62, h: 0.52, d: 0.5 };
const TV_Y = DESK_Y + TV.h / 2;
const SCREEN = { w: 0.42, h: 0.315, x: TV.x - 0.05, y: TV_Y + 0.02, z: TV.d / 2 + 0.006 };
// frame around the screen: same width on all four sides, inner edge exactly on the screen edge
const FRAME = { t: 0.016, d: 0.012 };
// the frame's front face: the HTML site is pinned on this plane, flush with the frame, so it can never overlap it
const FACE_Z = TV.d / 2 + FRAME.d;
const CAM_START = new THREE.Vector3(-0.3, 1.38, 2.15);
const LOOK_START = new THREE.Vector3(0.05, 1.0, 0);
const FOV = 35;
// distance where the screen fills most of the viewport height, with the TV frame still around it (the site lives in there)
const ZOOM_DIST = (SCREEN.h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))) * 1.22;
const ZOOM_SECONDS = 1.0;
// first-person walk from where you stand to leaning over the desk
const WALK_END = new THREE.Vector3(0.08, 1.24, 1.05);
const WALK_SECONDS = 2.0;
const STEPS = 4;
// how far the head turns towards the mouse
const MAX_YAW = THREE.MathUtils.degToRad(9);
const MAX_PITCH = THREE.MathUtils.degToRad(5);


/* ---------- PSX look ---------- */

// PS1 had no sub-pixel precision: vertices snap to a coarse screen grid, so geometry "swims" as the camera moves
const SNAP = `#include <project_vertex>
  gl_Position.xy = floor(gl_Position.xy / gl_Position.w * vec2(160.0, 120.0)) / vec2(160.0, 120.0) * gl_Position.w;`;

/** Patches every material in the scene with the vertex snap. Mounted last, so all meshes exist. */
function PsxSnap() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.traverse((o) => {
      const mats = (o as THREE.Mesh).material;
      for (const m of Array.isArray(mats) ? mats : mats ? [mats] : []) {
        if (m.userData.psx) continue;
        m.userData.psx = true;
        m.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", SNAP);
        };
        m.needsUpdate = true;
      }
    });
  }, [scene]);
  return null;
}

// 4x4 ordered dither + 5 bits per channel (the console's 15-bit colour), done in gamma space so darks keep detail
const DITHER = /* glsl */ `
const float BAYER[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  ivec2 p = ivec2(mod(gl_FragCoord.xy, 4.0));
  float d = BAYER[p.x + p.y * 4] / 16.0 - 0.5;
  vec3 g = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
  g = floor(g * 31.0 + 0.5 + d) / 31.0;
  outputColor = vec4(pow(g, vec3(2.2)), inputColor.a);
}`;
class DitherEffect extends Effect {
  constructor() {
    super("PsxDither", DITHER);
  }
}
function Dither() {
  const effect = useMemo(() => new DitherEffect(), []);
  return <primitive object={effect} dispose={null} />;
}

/** Tiny hand-painted-looking textures, drawn once on a canvas and shown with nearest filtering. */
function pixelTexture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D, rnd: () => number) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  let seed = 7; // fixed seed: same room on every visit
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  paint(c.getContext("2d")!, rnd);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, n: number) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
    ctx.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1);
  }
}

function useRoomTextures() {
  return useMemo(
    () => ({
      wall: pixelTexture(32, 32, (ctx, rnd) => {
        ctx.fillStyle = "#1A2A4A";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#1E3054";
        for (let x = 0; x < 32; x += 8) ctx.fillRect(x, 0, 3, 32);
        speckle(ctx, 32, 32, rnd, 160);
      }, [12, 4]),
      floor: pixelTexture(64, 64, (ctx, rnd) => {
        for (let row = 0; row < 4; row++) {
          const shade = 16 + Math.floor(rnd() * 8);
          ctx.fillStyle = `rgb(${shade + 6},${shade + 2},${shade})`;
          ctx.fillRect(0, row * 16, 64, 16);
          ctx.fillStyle = "#07060A";
          ctx.fillRect(0, row * 16, 64, 1);
          ctx.fillRect(Math.floor(rnd() * 64), row * 16, 1, 16);
        }
        speckle(ctx, 64, 64, rnd, 300);
      }, [6, 6]),
      wood: pixelTexture(64, 16, (ctx, rnd) => {
        ctx.fillStyle = "#6B4A36";
        ctx.fillRect(0, 0, 64, 16);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = rnd() > 0.5 ? "#5A3D2C" : "#7A5640";
          ctx.fillRect(Math.floor(rnd() * 64), Math.floor(rnd() * 16), 4 + Math.floor(rnd() * 14), 1);
        }
      }, [3, 1]),
      // original "night drive" poster: sunset, striped sun, grid floor
      poster: pixelTexture(32, 44, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 26);
        g.addColorStop(0, "#1B1036");
        g.addColorStop(1, "#C2456A");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 32, 26);
        ctx.fillStyle = "#FFC845";
        ctx.beginPath();
        ctx.arc(16, 24, 9, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#C2456A";
        for (let y = 18; y < 26; y += 3) ctx.fillRect(0, y, 32, 1);
        ctx.fillStyle = "#120A22";
        ctx.fillRect(0, 26, 32, 18);
        ctx.fillStyle = "#7A3FA8";
        for (let y = 27, s = 1; y < 44; y += s, s++) ctx.fillRect(0, y, 32, 1);
        for (let x = -32; x <= 64; x += 8) {
          ctx.beginPath();
          ctx.moveTo(16, 26);
          ctx.lineTo(x, 44);
          ctx.strokeStyle = "#7A3FA8";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.strokeStyle = "#EDEAE0";
        ctx.strokeRect(0.5, 0.5, 31, 43);
      }),
      curtain: pixelTexture(16, 8, (ctx) => {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = x % 4 < 2 ? "#2A2236" : "#1C1726";
          ctx.fillRect(x, 0, 1, 8);
        }
      }, [2, 1]),
      // white so the book colour tints it; two gold bands and a title block on the spine
      bookBand: pixelTexture(4, 16, (ctx) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, 4, 16);
        ctx.fillStyle = "#E8C070";
        ctx.fillRect(0, 2, 4, 1);
        ctx.fillRect(0, 13, 4, 1);
        ctx.fillStyle = "#B8B0A0";
        ctx.fillRect(1, 5, 2, 5);
      }),
      rug: pixelTexture(32, 32, (ctx) => {
        ctx.fillStyle = "#3A1F2B";
        ctx.fillRect(0, 0, 32, 32);
        ctx.strokeStyle = "#6E3442";
        ctx.strokeRect(2.5, 2.5, 27, 27);
        ctx.fillStyle = "#6E3442";
        for (let y = 8; y < 28; y += 8)
          for (let x = 8; x < 28; x += 8) ctx.fillRect(x - 1, y - 1, 3, 3);
      }),
    }),
    [],
  );
}

const WINDOW = { x: -1.3, y: 1.85, w: 1, h: 1.15 };
/** Book: cover colour on the sides, cream page block on top, spine with printed bands facing out. */
function Book({
  color,
  band,
  size,
  position,
  tilt = 0,
  yaw = 0,
  spineFront = true,
}: {
  color: string;
  band: THREE.Texture;
  size: [number, number, number];
  position: [number, number, number];
  tilt?: number;
  yaw?: number;
  spineFront?: boolean;
}) {
  const pages = "#D8CFB8";
  // box faces: +x, -x, +y, -y, +z, -z
  const faces = spineFront ? [color, color, pages, color, "spine", color] : [pages, "spine", color, color, pages, pages];
  return (
    <mesh position={position} rotation={[0, yaw, tilt]}>
      <boxGeometry args={size} />
      {faces.map((f, k) =>
        f === "spine" ? (
          <meshStandardMaterial key={k} attach={`material-${k}`} color={color} map={band} roughness={0.8} />
        ) : (
          <meshStandardMaterial key={k} attach={`material-${k}`} color={f} roughness={0.85} />
        ),
      )}
    </mesh>
  );
}

const BOOKS = ["#3A1F2B", "#1D2A45", "#5A4A2A", "#24342A", "#2E2A3E", "#6E3442", "#1D2A45", "#4A3A5A"];

function Room() {
  const tex = useRoomTextures();
  return (
    <group>
      {/* floor + rug + wall */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={tex.floor} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-0.2, 0.004, 1.1]}>
        <planeGeometry args={[1.8, 1.2]} />
        <meshStandardMaterial map={tex.rug} roughness={1} />
      </mesh>
      <mesh position={[0, 2, -1.2]}>
        <planeGeometry args={[12, 4]} />
        <meshStandardMaterial map={tex.wall} roughness={1} />
      </mesh>

      {/* moonlit window with curtains */}
      <group position={[WINDOW.x, WINDOW.y, -1.19]}>
        <mesh position-z={-0.01}>
          <planeGeometry args={[WINDOW.w + 0.1, WINDOW.h + 0.1]} />
          <meshBasicMaterial color="#10182A" />
        </mesh>
        <mesh>
          <planeGeometry args={[WINDOW.w, WINDOW.h]} />
          <meshBasicMaterial color="#2A4C86" toneMapped={false} />
        </mesh>
        <mesh position={[0.25, 0.3, 0.005]}>
          <circleGeometry args={[0.07, 12]} />
          <meshBasicMaterial color="#E4EAF4" toneMapped={false} />
        </mesh>
        {/* far-away buildings */}
        {[[-0.36, 0.22], [-0.18, 0.36], [0.02, 0.18], [0.2, 0.3], [0.38, 0.14]].map(([x, h]) => (
          <mesh key={x} position={[x, -WINDOW.h / 2 + h / 2, 0.004]}>
            <planeGeometry args={[0.17, h]} />
            <meshBasicMaterial color="#14213C" />
          </mesh>
        ))}
        {[[-0.33, -0.42], [-0.2, -0.3], [0.22, -0.36], [0.05, -0.5]].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.006]}>
            <planeGeometry args={[0.02, 0.025]} />
            <meshBasicMaterial color="#FFC845" toneMapped={false} />
          </mesh>
        ))}
        <mesh position-z={0.01}>
          <boxGeometry args={[0.04, WINDOW.h, 0.02]} />
          <meshBasicMaterial color="#10182A" />
        </mesh>
        <mesh position-z={0.01}>
          <boxGeometry args={[WINDOW.w, 0.04, 0.02]} />
          <meshBasicMaterial color="#10182A" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * (WINDOW.w / 2 + 0.08), -0.05, 0.06]}>
            <boxGeometry args={[0.28, WINDOW.h + 0.4, 0.04]} />
            <meshStandardMaterial map={tex.curtain} roughness={1} />
          </mesh>
        ))}
      </group>

      {/* faint moonbeam falling on the desk, with dust drifting in it */}
      <mesh position={[WINDOW.x + 0.15, 1.45, -0.5]} rotation-x={-0.95} raycast={() => null}>
        <planeGeometry args={[0.9, 1.6]} />
        <meshBasicMaterial color="#8FB0E8" transparent opacity={0.045} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Dust />

      {/* poster + shelf with books */}
      <mesh position={[-0.3, 1.9, -1.185]}>
        <planeGeometry args={[0.42, 0.58]} />
        <meshStandardMaterial map={tex.poster} roughness={0.9} />
      </mesh>
      <group position={[1.05, 1.62, -1.08]}>
        <mesh>
          <boxGeometry args={[0.9, 0.03, 0.22]} />
          <meshStandardMaterial map={tex.wood} roughness={0.8} />
        </mesh>
        {BOOKS.map((c, i) => {
          const h = 0.17 + ((i * 37) % 7) * 0.013;
          const w = 0.03 + ((i * 13) % 3) * 0.008;
          const x = -0.4 + BOOKS.slice(0, i).reduce((a, _, k) => a + 0.034 + ((k * 13) % 3) * 0.008, 0);
          return <Book key={i} color={c} band={tex.bookBand} size={[w, h, 0.15]} position={[x, 0.015 + h / 2, 0]} tilt={i === 7 ? 0.22 : 0} />;
        })}
        {/* two books lying flat + a bookend */}
        <Book color="#5A2E3A" band={tex.bookBand} size={[0.17, 0.03, 0.13]} position={[0.08, 0.03, 0.01]} spineFront={false} />
        <Book color="#2E3E5A" band={tex.bookBand} size={[0.15, 0.025, 0.12]} position={[0.085, 0.0575, 0.01]} spineFront={false} yaw={0.12} />
        <mesh position={[-0.42, 0.08, 0]}>
          <boxGeometry args={[0.012, 0.13, 0.1]} />
          <meshStandardMaterial color="#3A3B40" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* little potted plant */}
        <mesh position={[0.3, 0.06, 0]}>
          <cylinderGeometry args={[0.05, 0.04, 0.09, 8]} />
          <meshStandardMaterial color="#7A4A34" roughness={1} />
        </mesh>
        <mesh position={[0.3, 0.16, 0]}>
          <icosahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial color="#24412E" roughness={1} flatShading />
        </mesh>
      </group>

      {/* desk */}
      <mesh position={[0, DESK_Y - 0.03, 0]}>
        <boxGeometry args={[3.4, 0.06, 1.2]} />
        <meshStandardMaterial map={tex.wood} roughness={0.8} />
      </mesh>
      <mesh position={[0, DESK_Y / 2 - 0.03, 0.55]}>
        <boxGeometry args={[3.4, DESK_Y - 0.06, 0.04]} />
        <meshStandardMaterial color="#1A120F" roughness={1} />
      </mesh>

      <Mug />
      <DeskLamp />
    </group>
  );
}

/** Ceramic mug turned on a lathe (rim, inner wall, coffee), with a striped band and a real handle loop. */
function Mug() {
  const body = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0], [0.03, 0], [0.034, 0.004], [0.035, 0.05], [0.037, 0.095], [0.035, 0.1], [0.031, 0.098], [0.03, 0.012], [0, 0.012],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        14,
      ),
    [],
  );
  return (
    <group position={[0.8, DESK_Y, 0.32]} rotation-y={-0.5}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#D9D2C2" roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.06}>
        <cylinderGeometry args={[0.0362, 0.0358, 0.014, 14, 1, true]} />
        <meshStandardMaterial color="#C2456A" roughness={0.45} />
      </mesh>
      <mesh position-y={0.082} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.0305, 14]} />
        <meshStandardMaterial color="#2A160C" roughness={0.2} />
      </mesh>
      <mesh position={[0.036, 0.052, 0]} rotation-z={-Math.PI / 2}>
        <torusGeometry args={[0.024, 0.006, 6, 10, Math.PI]} />
        <meshStandardMaterial color="#D9D2C2" roughness={0.45} />
      </mesh>
    </group>
  );
}

// where the lamp head sits and what it points at (the books on the shelf)
const LAMP_HEAD = new THREE.Vector3(1.28, DESK_Y + 0.4, -0.38);
const LAMP_AIM = new THREE.Vector3(0.78, 1.74, -1.1);

/** Desk lamp, switched on: warm spot aimed at the bookshelf corner, plus a soft glow on the desk. */
function DeskLamp() {
  const head = useRef<THREE.Group>(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.copy(LAMP_AIM);
    return o;
  }, []);
  const shade = useMemo(() => {
    const g = new THREE.LatheGeometry(
      [[0.018, 0], [0.026, 0.012], [0.07, 0.1], [0.074, 0.104]].map(([x, y]) => new THREE.Vector2(x, y)),
      12,
    );
    g.rotateX(Math.PI / 2); // opening faces +z, which lookAt points at the target
    return g;
  }, []);
  useLayoutEffect(() => {
    head.current?.lookAt(LAMP_AIM);
  }, []);
  const base: [number, number, number] = [LAMP_HEAD.x + 0.05, DESK_Y, LAMP_HEAD.z + 0.12];
  const elbow: [number, number, number] = [LAMP_HEAD.x + 0.1, DESK_Y + 0.25, LAMP_HEAD.z + 0.02];
  return (
    <group>
      <mesh position={[base[0], DESK_Y + 0.012, base[2]]}>
        <cylinderGeometry args={[0.075, 0.085, 0.024, 12]} />
        <meshStandardMaterial color="#202226" roughness={0.45} />
      </mesh>
      <Rod from={[base[0], DESK_Y + 0.024, base[2]]} to={elbow} />
      <Rod from={elbow} to={LAMP_HEAD.toArray()} />
      <mesh position={elbow}>
        <sphereGeometry args={[0.014, 8, 6]} />
        <meshStandardMaterial color="#2A2C31" />
      </mesh>
      <group ref={head} position={LAMP_HEAD}>
        <mesh geometry={shade}>
          <meshStandardMaterial color="#2F4A3A" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-z={0.05}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshBasicMaterial color="#FFE2A8" toneMapped={false} />
        </mesh>
        <spotLight target={target} position-z={0.06} color="#FFB45C" intensity={14} distance={3} decay={1.3} angle={0.55} penumbra={0.7} />
        <pointLight position-z={0.03} color="#FFB45C" intensity={0.5} distance={0.9} decay={1.5} />
      </group>
      <primitive object={target} />
    </group>
  );
}

/** Thin cylinder between two points (lamp arm segments). */
function Rod({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.007, 0.007, length, 6]} />
      <meshStandardMaterial color="#2A2C31" roughness={0.4} metalness={0.4} />
    </mesh>
  );
}

const DUST_N = 50;
// fixed pseudo-random start positions inside the moonbeam
const DUST = (() => {
  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Float32Array.from({ length: DUST_N * 3 }, (_, i) =>
    // below the window sill and in front of the wall, so specks never read as stars in the window
    i % 3 === 0 ? WINDOW.x - 0.3 + rnd() * 0.7 : i % 3 === 1 ? DESK_Y + 0.08 + rnd() * 0.42 : -0.75 + rnd() * 1.0,
  );
})();

/** Dust specks slowly drifting through the moonbeam. */
function Dust() {
  const N = DUST_N;
  const base = DUST;
  const ref = useRef<THREE.Points>(null);
  const start = useMemo(() => base.slice(), [base]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const attr = ref.current.geometry.attributes.position;
    const pos = attr.array as Float32Array;
    const t = clock.elapsedTime;
    for (let i = 0; i < N; i++) {
      pos[i * 3] = base[i * 3] + Math.sin(t * 0.2 + i) * 0.03;
      pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.13 + i * 1.7) * 0.05;
    }
    attr.needsUpdate = true;
  });
  return (
    <points ref={ref} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[start, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#C8D8F4" size={0.008} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/** Plane bulged towards the viewer, like a CRT tube. */
function useTubeGeometry() {
  return useMemo(() => {
    const g = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 12, 9);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (SCREEN.w / 2);
      const v = p.getY(i) / (SCREEN.h / 2);
      p.setZ(i, 0.012 * (1 - 0.5 * u * u - 0.5 * v * v));
    }
    g.computeVertexNormals();
    return g;
  }, []);
}

/** Square frustum (unit front, half-size back) along -z: the bulky back of a CRT. */
function useHousingGeometry() {
  return useMemo(() => {
    const g = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 / 2, 0.3, 4, 1);
    g.rotateY(Math.PI / 4);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
}

/**
 * The tube itself always stays dark: once switched on, the HTML site is pinned over it (see SiteProjector),
 * so the only thing that changes in 3D is the glow the screen throws into the room.
 */
function Tv({ on, onPick }: { on: boolean; onPick: () => void }) {
  const tube = useTubeGeometry();
  const housing = useHousingGeometry();
  // painted reflection on the glass, top-left only, so it never covers the menu text
  const glare = useMemo(
    () =>
      pixelTexture(32, 24, (ctx) => {
        ctx.fillStyle = "rgba(200,215,240,0.13)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(12, 0);
        ctx.lineTo(0, 9);
        ctx.fill();
        ctx.fillStyle = "rgba(200,215,240,0.07)";
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(0, 11);
        ctx.fill();
      }),
    [],
  );
  const light = useRef<THREE.PointLight>(null);
  const onAt = useRef<number | null>(null);
  useFrame(({ clock }) => {
    // the picture never holds perfectly still: fast flicker, slow pulse, and the odd dip
    const t = clock.elapsedTime;
    const k = 1 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 23.1) * 0.03 - (Math.random() < 0.015 ? 0.25 : 0);
    if (!on) onAt.current = null;
    else onAt.current ??= t;
    // power-on: the room light overshoots into a flash, then settles (matches the site's own power-on)
    const since = onAt.current === null ? -1 : t - onAt.current;
    const p = since < 0 ? 0 : since < 0.12 ? (since / 0.12) * 2.2 : since < 0.4 ? 2.2 - ((since - 0.12) / 0.28) * 1.2 : 1;
    if (light.current) light.current.intensity = 0.15 + 2.05 * k * p;
  });
  return (
    <group position={[TV.x, TV_Y, 0]}>
      <pointLight ref={light} position={[SCREEN.x - TV.x, SCREEN.y - TV_Y, SCREEN.z + 0.35]} intensity={2.2} distance={3.2} decay={1.4} color="#6E98E8" />
      {/* front shell + tapered tube housing behind it */}
      <RoundedBox args={[TV.w, TV.h, 0.2]} radius={0.035} smoothness={3} position-z={TV.d / 2 - 0.1}>
        <meshStandardMaterial color="#2E2F34" roughness={0.55} />
      </RoundedBox>
      <mesh geometry={housing} position-z={TV.d / 2 - 0.2 - 0.15} scale={[TV.w - 0.06, TV.h - 0.06, 1]}>
        <meshStandardMaterial color="#27282C" roughness={0.7} flatShading />
      </mesh>
      {/* top vents, feet, rabbit-ear antenna */}
      {[-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15].map((x) => (
        <mesh key={x} position={[x, TV.h / 2 + 0.001, TV.d / 2 - 0.12]}>
          <boxGeometry args={[0.025, 0.002, 0.12]} />
          <meshBasicMaterial color="#141518" />
        </mesh>
      ))}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (TV.w / 2 - 0.07), -TV.h / 2 - 0.008, TV.d / 2 - 0.12]}>
          <boxGeometry args={[0.08, 0.016, 0.14]} />
          <meshStandardMaterial color="#18191C" />
        </mesh>
      ))}
      <group position={[0.05, TV.h / 2, TV.d / 2 - 0.3]}>
        <mesh>
          <sphereGeometry args={[0.035, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1E1F23" roughness={0.5} />
        </mesh>
        {[-1, 1].map((sx) => (
          <group key={sx} rotation-z={sx * -0.42} rotation-x={-0.15}>
            <mesh position-y={0.15}>
              <cylinderGeometry args={[0.003, 0.004, 0.3, 4]} />
              <meshStandardMaterial color="#9DA2AB" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position-y={0.3}>
              <sphereGeometry args={[0.007, 6, 4]} />
              <meshStandardMaterial color="#9DA2AB" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
      {/* bezel */}
      <mesh position={[SCREEN.x - TV.x, SCREEN.y - TV_Y, TV.d / 2 + 0.001]}>
        <planeGeometry args={[SCREEN.w + 0.06, SCREEN.h + 0.06]} />
        <meshStandardMaterial color="#111215" roughness={0.9} />
      </mesh>
      {[
        // top/bottom span exactly the screen width, sides take the corners: every opening corner is a vertex
        // of both neighbouring bars, so after the PSX vertex snap the opening still matches the site's corners
        [0, SCREEN.h / 2 + FRAME.t / 2, SCREEN.w, FRAME.t],
        [0, -SCREEN.h / 2 - FRAME.t / 2, SCREEN.w, FRAME.t],
        [SCREEN.w / 2 + FRAME.t / 2, 0, FRAME.t, SCREEN.h + 2 * FRAME.t],
        [-SCREEN.w / 2 - FRAME.t / 2, 0, FRAME.t, SCREEN.h + 2 * FRAME.t],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[SCREEN.x - TV.x + x, SCREEN.y - TV_Y + y, TV.d / 2 + FRAME.d / 2]}>
          <boxGeometry args={[w, h, FRAME.d]} />
          <meshStandardMaterial color="#232428" roughness={0.6} />
        </mesh>
      ))}
      {/* screen: emissive, so it glows and feeds the bloom; bulged like a tube, with glass on top */}
      <mesh
        geometry={tube}
        position={[SCREEN.x - TV.x, SCREEN.y - TV_Y, SCREEN.z - 0.004]}
        onClick={(e) => {
          e.stopPropagation();
          onPick();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <meshBasicMaterial color="#030405" />
      </mesh>
      <mesh geometry={tube} position={[SCREEN.x - TV.x, SCREEN.y - TV_Y, SCREEN.z - 0.001]} raycast={() => null}>
        <meshBasicMaterial map={glare} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* side panel: ridged knobs, push buttons, speaker grille, power LED; plus a blank badge under the screen */}
      {[0.1, 0.0].map((y) => (
        <group key={y} position={[0.25, y, TV.d / 2 + 0.012]} rotation-x={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.027, 0.03, 0.024, 12]} />
            <meshStandardMaterial color="#18191C" roughness={0.5} flatShading />
          </mesh>
          <mesh position={[0, 0.0125, -0.016]}>
            <boxGeometry args={[0.004, 0.002, 0.018]} />
            <meshBasicMaterial color="#9DA2AB" />
          </mesh>
        </group>
      ))}
      {[0.225, 0.25, 0.275].map((x) => (
        <mesh key={x} position={[x, -0.06, TV.d / 2 + 0.004]}>
          <boxGeometry args={[0.016, 0.01, 0.008]} />
          <meshStandardMaterial color="#3A3B40" roughness={0.5} />
        </mesh>
      ))}
      {[-0.09, -0.104, -0.118, -0.132, -0.146, -0.16, -0.174].map((y) => (
        <mesh key={y} position={[0.25, y, TV.d / 2 + 0.001]}>
          <planeGeometry args={[0.07, 0.006]} />
          <meshBasicMaterial color="#121316" />
        </mesh>
      ))}
      <mesh position={[0.26, -0.21, TV.d / 2 + 0.002]}>
        <circleGeometry args={[0.006, 8]} />
        <meshBasicMaterial color="#FF4A3D" toneMapped={false} />
      </mesh>
      <mesh position={[SCREEN.x - TV.x, -0.205, TV.d / 2 + 0.001]}>
        <planeGeometry args={[0.07, 0.014]} />
        <meshStandardMaterial color="#8C9099" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

const GREY = "#B9B6AE";
const DARK = "#2A2A2E";

/** Top-view outline of a generic two-grip gamepad (x = right, y = away from the player). */
function padShape() {
  const sh = new THREE.Shape();
  sh.moveTo(-0.05, 0.026);
  sh.lineTo(0.05, 0.026);
  sh.quadraticCurveTo(0.085, 0.026, 0.087, 0.0);
  sh.quadraticCurveTo(0.09, -0.04, 0.072, -0.058);
  sh.quadraticCurveTo(0.052, -0.07, 0.042, -0.045);
  sh.quadraticCurveTo(0.034, -0.022, 0.0, -0.022);
  sh.quadraticCurveTo(-0.034, -0.022, -0.042, -0.045);
  sh.quadraticCurveTo(-0.052, -0.07, -0.072, -0.058);
  sh.quadraticCurveTo(-0.09, -0.04, -0.087, 0.0);
  sh.quadraticCurveTo(-0.085, 0.026, -0.05, 0.026);
  return sh;
}

function Controller() {
  const body = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(padShape(), { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); // shape lies flat, extrusion points up
    return g;
  }, []);
  const top = 0.019;
  return (
    <group position={[-0.08, DESK_Y + 0.005, 0.42]} rotation-y={-0.2}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#B8B5AD" roughness={0.65} />
      </mesh>
      {/* d-pad */}
      {[[0.026, 0.008], [0.008, 0.026]].map(([w, d], k) => (
        <mesh key={k} position={[-0.05, top + 0.002, 0]}>
          <boxGeometry args={[w, 0.004, d]} />
          <meshStandardMaterial color={DARK} roughness={0.5} />
        </mesh>
      ))}
      {/* four plain face buttons, no symbols */}
      {[[0, -0.01], [0.01, 0], [0, 0.01], [-0.01, 0]].map(([x, z], k) => (
        <mesh key={k} position={[0.05 + x, top + 0.002, z]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.004, 8]} />
          <meshStandardMaterial color={DARK} roughness={0.4} />
        </mesh>
      ))}
      {/* two small center buttons */}
      {[-0.012, 0.012].map((x) => (
        <mesh key={x} position={[x, top + 0.001, 0.002]} rotation-y={0.4}>
          <boxGeometry args={[0.012, 0.003, 0.005]} />
          <meshStandardMaterial color="#6E6C67" />
        </mesh>
      ))}
      {/* shoulder buttons */}
      {[-0.055, 0.055].map((x) => (
        <mesh key={x} position={[x, 0.012, -0.03]}>
          <boxGeometry args={[0.03, 0.01, 0.01]} />
          <meshStandardMaterial color="#A6A39B" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Generic grey 90s CD console. Deliberately no logos and not any real product's shape: square flip hatch, ribbed front. */
function Console() {
  // disc-access LED: flickers in bursts, like the game is loading
  const access = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (access.current) access.current.visible = Math.sin(clock.elapsedTime * 0.7) > 0.3 && Math.random() > 0.4;
  });
  const cable = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, DESK_Y + 0.02, 0.33),
        new THREE.Vector3(-0.58, DESK_Y + 0.006, 0.5),
        new THREE.Vector3(-0.3, DESK_Y + 0.006, 0.44),
        new THREE.Vector3(-0.1, DESK_Y + 0.012, 0.39),
      ]),
    [],
  );
  const covers = useGameCovers();
  return (
    <group>
      <group position={[-0.6, DESK_Y, 0.2]} rotation-y={0.12}>
        {/* body: lower tray + slightly smaller upper deck */}
        <RoundedBox args={[0.36, 0.035, 0.26]} radius={0.008} smoothness={2} position-y={0.02}>
          <meshStandardMaterial color={GREY} roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.025, 0.22]} radius={0.008} smoothness={2} position={[0, 0.045, -0.015]}>
          <meshStandardMaterial color={GREY} roughness={0.7} />
        </RoundedBox>
        {/* square flip hatch with seam + grip notch */}
        <mesh position={[-0.055, 0.058, -0.02]}>
          <boxGeometry args={[0.17, 0.003, 0.16]} />
          <meshStandardMaterial color="#A9A69E" roughness={0.6} />
        </mesh>
        <mesh position={[-0.055, 0.0595, 0.055]}>
          <boxGeometry args={[0.05, 0.002, 0.008]} />
          <meshBasicMaterial color="#77746D" />
        </mesh>
        {/* power / reset / open buttons */}
        {[[0.08, 0.03, "#8C8982"], [0.12, 0.03, "#8C8982"], [0.1, -0.06, "#7C7972"]].map(([x, z, c]) => (
          <mesh key={`${x}${z}`} position={[x as number, 0.06, z as number]}>
            <cylinderGeometry args={[0.013, 0.014, 0.006, 10]} />
            <meshStandardMaterial color={c as string} roughness={0.6} />
          </mesh>
        ))}
        {/* vent ribs on the deck */}
        {[0.06, 0.08, 0.1, 0.12, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.0581, -0.1]}>
            <boxGeometry args={[0.008, 0.001, 0.05]} />
            <meshBasicMaterial color="#8E8B84" />
          </mesh>
        ))}
        {/* front: two pad ports + card slots above them, ribbed strip */}
        {[-0.05, 0.05].map((x) => (
          <group key={x} position={[x, 0, 0.1305]}>
            <mesh position-y={0.016}>
              <boxGeometry args={[0.05, 0.014, 0.002]} />
              <meshStandardMaterial color={DARK} />
            </mesh>
            <mesh position-y={0.03}>
              <boxGeometry args={[0.045, 0.004, 0.002]} />
              <meshStandardMaterial color={DARK} />
            </mesh>
          </group>
        ))}
        {[0.012, 0.022, 0.032].map((y) => (
          <mesh key={y} position={[0.14, y, 0.1305]}>
            <boxGeometry args={[0.05, 0.003, 0.002]} />
            <meshBasicMaterial color="#8E8B84" />
          </mesh>
        ))}
        <mesh position={[-0.15, 0.015, 0.131]}>
          <circleGeometry args={[0.004, 8]} />
          <meshBasicMaterial color="#7CFF8A" toneMapped={false} />
        </mesh>
        <mesh ref={access} position={[-0.13, 0.015, 0.131]}>
          <circleGeometry args={[0.004, 8]} />
          <meshBasicMaterial color="#FFC845" toneMapped={false} />
        </mesh>
      </group>

      <mesh>
        <tubeGeometry args={[cable, 24, 0.004, 5, false]} />
        <meshStandardMaterial color="#1B1B1E" roughness={0.6} />
      </mesh>
      <Controller />

      {/* stack of game cases: thin jewel cases with original pixel-art covers facing up */}
      {covers.map((cover, i) => (
        <group key={i} position={[1.05, DESK_Y + 0.006 + i * 0.012, 0.15]} rotation-y={[0.08, -0.12, 0.2, -0.05][i]}>
          <mesh>
            <boxGeometry args={[0.142, 0.01, 0.125]} />
            <meshStandardMaterial color="#1A1B1F" roughness={0.3} />
          </mesh>
          <mesh position-y={0.0052} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.12, 0.12]} />
            <meshStandardMaterial map={cover} roughness={0.35} />
          </mesh>
          {/* hinge spine */}
          <mesh position-x={-0.068}>
            <boxGeometry args={[0.008, 0.0105, 0.125]} />
            <meshStandardMaterial color="#0E0F12" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Four made-up game covers: title bar, a big shape, a little "logo" block. */
function useGameCovers() {
  return useMemo(
    () =>
      [
        ["#1D2A45", "#FFC845", "#C2456A"],
        ["#3A1F2B", "#7CFF8A", "#EDEAE0"],
        ["#24342A", "#EDEAE0", "#FF4A3D"],
        ["#2E2A3E", "#6E98E8", "#FFC845"],
      ].map(([bg, a, b], k) =>
        pixelTexture(24, 24, (ctx, rnd) => {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, 24, 24);
          ctx.fillStyle = b;
          ctx.fillRect(0, 0, 24, 5);
          ctx.fillStyle = bg;
          for (let x = 2; x < 22; x += 3) ctx.fillRect(x, 2, 2, 1);
          ctx.fillStyle = a;
          if (k % 2) {
            ctx.beginPath();
            ctx.arc(12, 14, 6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(4, 21);
            ctx.lineTo(12, 8);
            ctx.lineTo(20, 21);
            ctx.fill();
          }
          for (let n = 0; n < 12; n++) ctx.fillRect(Math.floor(rnd() * 24), 6 + Math.floor(rnd() * 18), 1, 1);
          ctx.fillStyle = "#EDEAE0";
          ctx.fillRect(18, 20, 4, 2);
        }),
      ),
    [],
  );
}


/**
 * First-person camera. Idle: breathes and looks towards the mouse, like turning your head.
 * On pick: walks up to the desk with head bob (bounce per step, side sway, slight roll), then leans into the screen.
 * Mouse look fades out during the lean so the hand-off to the 2D menu lines up exactly.
 */
function Rig({ zooming, jump, onDone }: { zooming: boolean; jump: boolean; onDone: () => void }) {
  const { camera } = useThree();
  // window-level pointer: once the site sits on the screen, the mouse is over HTML, not the canvas
  const pointer = useRef(new THREE.Vector2());
  useEffect(() => {
    const onMove = (e: PointerEvent) => pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const t = useRef(0);
  const done = useRef(false);
  const lookOff = useRef(new THREE.Vector2()); // smoothed mouse look, radians (yaw, pitch)
  const lookRef = useRef(new THREE.Vector3());
  const posRef = useRef(new THREE.Vector3());
  const screenCenter = useMemo(() => new THREE.Vector3(SCREEN.x, SCREEN.y, SCREEN.z), []);
  const camEnd = useMemo(() => screenCenter.clone().add(new THREE.Vector3(0, 0, ZOOM_DIST)), [screenCenter]);
  const from = useRef(CAM_START.clone());

  useFrame((state, dt) => {
    const look = lookRef.current;
    const pos = posRef.current;
    const s = state.clock.elapsedTime;
    let lookAmount = 1; // how much the mouse may turn the head
    let roll = 0;

    if (!zooming) {
      // idle: standing, breathing a little
      pos.set(CAM_START.x + Math.sin(s * 0.3) * 0.05, CAM_START.y + Math.sin(s * 0.5) * 0.02, CAM_START.z);
      from.current.copy(pos);
      look.copy(LOOK_START);
    } else {
      // "skip intro": land at the TV straight away
      t.current = jump ? WALK_SECONDS + ZOOM_SECONDS : Math.min(WALK_SECONDS + ZOOM_SECONDS, t.current + dt);
      if (t.current < WALK_SECONDS) {
        // constant walking speed (no ease): the lean that follows starts at about the same speed
        const w = t.current / WALK_SECONDS;
        const k = w;
        pos.lerpVectors(from.current, WALK_END, k);
        look.lerpVectors(LOOK_START, screenCenter, k * 0.6);
        // head bob: amplitude ramps in and out so the first and last step are soft
        const env = Math.sin(Math.PI * w);
        const step = k * STEPS * Math.PI;
        pos.y += Math.abs(Math.sin(step)) * 0.035 * env - 0.012 * env;
        pos.x += Math.sin(step) * 0.018 * env;
        roll = Math.sin(step) * 0.012 * env;
        lookAmount = 0.5;
      } else {
        const z = (t.current - WALK_SECONDS) / ZOOM_SECONDS;
        const k = 1 - (1 - z) ** 2; // ease-out: carries the walking speed in, then slows to a stop
        const lookFrom = new THREE.Vector3().lerpVectors(LOOK_START, screenCenter, 0.6);
        pos.lerpVectors(WALK_END, camEnd, k);
        look.lerpVectors(lookFrom, screenCenter, k);
        // at the TV the head still moves a touch, so the room stays alive around the site
        lookAmount = 0.5 * (1 - k) + 0.12 * k;
        // signal early (screen already fills most of the view) so the 2D menu can cross-fade in while the camera keeps moving
        if (z >= 0.7 && !done.current) {
          done.current = true;
          onDone();
        }
      }
    }

    // mouse look, smoothed so the head turns rather than snaps
    const a = 1 - Math.exp(-dt * 4);
    lookOff.current.x += (-pointer.current.x * MAX_YAW * lookAmount - lookOff.current.x) * a;
    lookOff.current.y += (pointer.current.y * MAX_PITCH * lookAmount - lookOff.current.y) * a;

    camera.position.copy(pos);
    camera.lookAt(look);
    camera.rotateY(lookOff.current.x);
    camera.rotateX(lookOff.current.y);
    camera.rotateZ(roll);
  });
  return null;
}

/**
 * Solves the 2D homography that maps the site box (0,0)-(w,h) onto 4 screen points, as a CSS matrix3d.
 * u = (a x + b y + c) / (g x + h y + 1), v = (d x + e y + f) / (g x + h y + 1)
 */
function quadMatrix(w: number, h: number, dst: [number, number][]) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [];
  src.forEach(([x, y], i) => {
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -x * u, -y * u, u]);
    A.push([0, 0, 0, x, y, 1, -x * v, -y * v, v]);
  });
  // gaussian elimination with partial pivoting on the 8x9 augmented matrix
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
    }
  }
  const [a, b, c, d, e, f, g, hh] = A.map((row, i) => row[8] / row[i]);
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}

/** Every frame, pins the HTML site onto the TV screen's four corners. */
function SiteProjector({ site }: { site: { w: number; h: number; onProject: (transform: string) => void } }) {
  const corners = useMemo(
    () =>
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sy]) => new THREE.Vector3(SCREEN.x + (sx * SCREEN.w) / 2, SCREEN.y + (sy * SCREEN.h) / 2, FACE_Z)),
    [],
  );
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    // the Rig moved the camera this frame; without this the site would trail one frame behind the TV
    camera.updateMatrixWorld();
    const dst = corners.map((c) => {
      v.copy(c).project(camera);
      // same vertex snap as the PSX shader, so the site moves in lockstep with the (snapped) frame
      const x = Math.floor(v.x * 160) / 160;
      const y = Math.floor(v.y * 120) / 120;
      return [((x + 1) / 2) * size.width, ((1 - y) / 2) * size.height] as [number, number];
    });
    site.onProject(quadMatrix(site.w, site.h, dst));
  });
  return null;
}

export default function IntroScene({
  zooming,
  jump,
  on,
  site,
  onPick,
  onZoomDone,
}: {
  zooming: boolean;
  jump: boolean;
  on: boolean;
  site: { w: number; h: number; onProject: (transform: string) => void };
  onPick: () => void;
  onZoomDone: () => void;
}) {
  return (
    <Canvas
      // low internal resolution + pixelated upscale = PSX look, and it is cheap
      dpr={0.5}
      style={{ imageRendering: "pixelated" }}
      camera={{ fov: FOV, position: CAM_START.toArray(), near: 0.05, far: 30 }}
      gl={{ antialias: false }}
      onPointerMissed={onPick}
    >
      <color attach="background" args={["#05070D"]} />
      <fog attach="fog" args={["#05070D", 3, 8]} />
      <ambientLight intensity={0.25} color="#5A78B8" />
      {/* moonlight from the window */}
      <directionalLight position={[-3, 3, 1]} intensity={0.6} color="#8FB0E8" />
      {/* the screen is the key light: see Tv */}
      <Tv on={on} onPick={onPick} />
      <Room />
      <Console />
      <Rig zooming={zooming} jump={jump} onDone={onZoomDone} />
      <SiteProjector site={site} />
      <PsxSnap />
      <EffectComposer>
        <Bloom intensity={0.6} luminanceThreshold={0.35} mipmapBlur />
        <Dither />
      </EffectComposer>
    </Canvas>
  );
}
