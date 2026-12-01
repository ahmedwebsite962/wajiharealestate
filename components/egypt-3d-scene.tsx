"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Environment, Lightformer, Line, Sparkles } from "@react-three/drei";

/* ------------------------------------------------------------------ */
/* الأنواع                                                             */
/* ------------------------------------------------------------------ */
export type SceneCity = { id: string; name: string; lon: number; lat: number };

type Props = {
  cities: SceneCity[];
  activeId: string;
  onSelect: (id: string) => void;
  paused: boolean;
  reduced: boolean;
};

/* ------------------------------------------------------------------ */
/* حدود مصر (تقريبية: lon, lat) – مرتبة مع عقارب الساعة من الشمال الغربي */
/* ------------------------------------------------------------------ */
const EGYPT: [number, number][] = [
  [25.0, 31.66], [25.15, 31.57], [26.2, 31.6], [27.25, 31.35], [28.1, 31.05], [28.95, 30.83],
  [29.6, 31.1], [29.9, 31.2], [30.35, 31.4], [30.9, 31.58], [31.5, 31.55], [31.85, 31.5],
  [32.3, 31.27], [32.8, 31.1], [33.5, 31.1], [34.0, 31.2], [34.25, 31.3],
  /* حدود سيناء الشرقية */
  [34.27, 31.22], [34.5, 30.5], [34.82, 29.95], [34.9, 29.5],
  /* خليج العقبة ثم طرف سيناء */
  [34.65, 29.03], [34.5, 28.5], [34.33, 27.9], [34.25, 27.73],
  /* خليج السويس (الضفة الشرقية) */
  [33.7, 28.2], [33.15, 28.9], [32.85, 29.4], [32.6, 29.8], [32.55, 29.97],
  /* الضفة الغربية للخليج ثم البحر الأحمر */
  [32.45, 29.9], [32.35, 29.6], [32.65, 29.1], [33.1, 28.35], [33.8, 27.25], [33.93, 26.75],
  [34.28, 26.1], [34.9, 25.07], [35.48, 23.95], [35.8, 23.9], [36.0, 23.4], [36.65, 22.4], [36.9, 22.0],
  /* الحدود الجنوبية والغربية */
  [25.0, 22.0],
];

/* مجرى النيل (من أسوان للقاهرة) + فرعي الدلتا */
const NILE_MAIN: [number, number][] = [
  [32.9, 24.09], [32.87, 24.98], [32.65, 25.7], [32.72, 26.16], [31.7, 26.56], [31.18, 27.18],
  [30.75, 28.1], [31.1, 29.07], [31.25, 30.05],
];
const NILE_ROSETTA: [number, number][] = [[31.25, 30.05], [31.0, 30.5], [30.9, 30.9], [30.4, 31.45]];
const NILE_DAMIETTA: [number, number][] = [[31.25, 30.05], [31.5, 30.6], [31.7, 31.1], [31.8, 31.45]];

/* ------------------------------------------------------------------ */
/* الإسقاط والثوابت                                                    */
/* ------------------------------------------------------------------ */
const LON_C = 30.95;
const LAT_C = 26.83;
const KX = Math.cos((27 * Math.PI) / 180);
const proj = (lon: number, lat: number): [number, number] => [(lon - LON_C) * KX, lat - LAT_C];

const DEPTH = 0.35;
const BEVEL = 0.025;
const TOP = DEPTH + BEVEL; // ارتفاع سطح الخريطة
const SCALE = 0.72; // حجم الخريطة كلها
const PIN = 0.7; // حجم الدبوس

const GOLD = "#d4a63c";
const GOLD_LIGHT = "#f2d48a";

/* نقطة (lon,lat) → إحداثيات 3D (الشمال = -z) */
const to3 = (lon: number, lat: number, y = TOP): [number, number, number] => {
  const [x, z] = proj(lon, lat);
  return [x, y, -z];
};

/* ------------------------------------------------------------------ */
/* خامة التضاريس (ضوضاء مُولّدة بالكود – بدون ملفات صور)                  */
/* ------------------------------------------------------------------ */
function makeTerrain() {
  const N = 512;
  const octs = [
    { s: 6, a: 1 },
    { s: 12, a: 0.5 },
    { s: 24, a: 0.25 },
    { s: 48, a: 0.125 },
  ];
  const grids = octs.map((o) => {
    const g = new Float32Array(o.s * o.s);
    for (let i = 0; i < g.length; i++) g[i] = Math.random();
    return g;
  });
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const sample = (g: Float32Array, size: number, x: number, y: number) => {
    const fx = x * size;
    const fy = y * size;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = smooth(fx - x0);
    const ty = smooth(fy - y0);
    const x1 = (x0 + 1) % size;
    const y1 = (y0 + 1) % size;
    const a = g[y0 * size + x0];
    const b = g[y0 * size + x1];
    const c = g[y1 * size + x0];
    const d = g[y1 * size + x1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };

  const height = document.createElement("canvas");
  const color = document.createElement("canvas");
  height.width = height.height = color.width = color.height = N;
  const hc = height.getContext("2d")!;
  const cc = color.getContext("2d")!;
  const hi = hc.createImageData(N, N);
  const ci = cc.createImageData(N, N);
  const total = octs.reduce((s, o) => s + o.a, 0);

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let v = 0;
      octs.forEach((o, k) => {
        v += o.a * sample(grids[k], o.s, x / N, y / N);
      });
      v /= total;
      const ridged = 1 - Math.abs(2 * v - 1);
      const val = v * 0.45 + ridged * 0.55;
      const i = (y * N + x) * 4;
      const g = Math.round(val * 255);
      hi.data[i] = hi.data[i + 1] = hi.data[i + 2] = g;
      hi.data[i + 3] = 255;
      ci.data[i] = 9 + val * 34;
      ci.data[i + 1] = 9 + val * 30;
      ci.data[i + 2] = 11 + val * 27;
      ci.data[i + 3] = 255;
    }
  }
  hc.putImageData(hi, 0, 0);
  cc.putImageData(ci, 0, 0);

  const bump = new THREE.CanvasTexture(height);
  const albedo = new THREE.CanvasTexture(color);
  albedo.colorSpace = THREE.SRGBColorSpace;
  [bump, albedo].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(0.16, 0.16);
    t.anisotropy = 4;
  });
  return { bump, albedo };
}

/* ------------------------------------------------------------------ */
/* جسم مصر                                                             */
/* ------------------------------------------------------------------ */
function EgyptBody() {
  const { geo, bump, albedo } = useMemo(() => {
    const shape = new THREE.Shape();
    EGYPT.forEach(([lo, la], i) => {
      const [x, y] = proj(lo, la);
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 2,
      curveSegments: 1,
    });
    g.rotateX(-Math.PI / 2); // الشمال → -z ، الارتفاع → y
    const t = makeTerrain();
    return { geo: g, ...t };
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
      bump.dispose();
      albedo.dispose();
    };
  }, [geo, bump, albedo]);

  return (
    <group>
      {/* الجسم الأسود المعدني بتضاريس */}
      <mesh geometry={geo}>
        <meshStandardMaterial
          attach="material-0"
          map={albedo}
          bumpMap={bump}
          bumpScale={5}
          metalness={0.8}
          roughness={0.42}
          envMapIntensity={1.1}
        />
        <meshStandardMaterial
          attach="material-1"
          color="#0b0a08"
          metalness={0.9}
          roughness={0.35}
          emissive={GOLD}
          emissiveIntensity={0.06}
        />
        <Edges threshold={30} color={GOLD_LIGHT} />
      </mesh>

      {/* قاعدة ذهبية متوهجة تحت الخريطة */}
      <mesh geometry={geo} scale={[1.02, 0.35, 1.02]} position={[0, -0.07, 0]}>
        <meshStandardMaterial
          color="#2a1f08"
          emissive={GOLD}
          emissiveIntensity={1.4}
          metalness={1}
          roughness={0.3}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* النيل + نبضات تتحرك عليه                                             */
/* ------------------------------------------------------------------ */
function Nile({ animate }: { animate: boolean }) {
  const y = TOP + 0.012;
  const toPts = (arr: [number, number][]) => arr.map(([lo, la]) => to3(lo, la, y));
  const main = useMemo(() => toPts(NILE_MAIN), []); // eslint-disable-line react-hooks/exhaustive-deps
  const rosetta = useMemo(() => toPts(NILE_ROSETTA), []); // eslint-disable-line react-hooks/exhaustive-deps
  const damietta = useMemo(() => toPts(NILE_DAMIETTA), []); // eslint-disable-line react-hooks/exhaustive-deps

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [...main, ...rosetta.slice(1)].map((p) => new THREE.Vector3(...p))
      ),
    [main, rosetta]
  );

  const dots = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    if (!animate) return;
    dots.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.07 + i / 5) % 1;
      m.position.copy(curve.getPoint(t));
    });
  });

  return (
    <group>
      {[main, rosetta, damietta].map((pts, i) => (
        <Line key={i} points={pts} color={GOLD_LIGHT} lineWidth={2.2} toneMapped={false} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            dots.current[i] = m;
          }}
        >
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color="#fff3c4" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* الدبوس + أبراج المدينة النشطة                                         */
/* ------------------------------------------------------------------ */
const SKY = [
  { x: -0.17, z: 0.05, w: 0.1, h: 0.42 },
  { x: -0.05, z: -0.07, w: 0.13, h: 0.85 },
  { x: 0.09, z: 0.04, w: 0.1, h: 0.6 },
  { x: 0.2, z: -0.05, w: 0.09, h: 0.36 },
  { x: 0.0, z: 0.13, w: 0.08, h: 0.28 },
];

function Pin({
  city,
  pos,
  index,
  active,
  hovered,
  reduced,
  onSelect,
  onHover,
}: {
  city: SceneCity;
  pos: [number, number, number];
  index: number;
  active: boolean;
  hovered: boolean;
  reduced: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const root = useRef<THREE.Group>(null);
  const drop = useRef<THREE.Group>(null);
  const sky = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);
  const beamMat = useRef<THREE.MeshBasicMaterial>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => index * 1.7, [index]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const k = reduced ? 1 : 1 - Math.exp(-delta * 6);
    const L = THREE.MathUtils.lerp;
    const bob = reduced ? 0 : Math.sin(t * 2 + phase) * 0.03;

    if (root.current) {
      root.current.scale.setScalar(L(root.current.scale.x, active ? 1.35 : hovered ? 1.18 : 1, k));
    }
    if (drop.current) {
      drop.current.position.y = L(drop.current.position.y, (active ? 1.25 : 0.04) + bob, k);
    }
    if (sky.current) {
      sky.current.scale.setScalar(L(sky.current.scale.x, active ? 1 : 0.001, k));
    }
    if (beamMat.current && beam.current) {
      beamMat.current.opacity = L(beamMat.current.opacity, active ? 0.32 : 0, k);
      beam.current.visible = beamMat.current.opacity > 0.01;
    }
    [ringA, ringB].forEach((r, i) => {
      const m = r.current;
      if (!m) return;
      m.visible = active;
      if (!active) return;
      const p = reduced ? 0.5 : (t * 0.7 + i * 0.5) % 1;
      const s = 0.6 + p * 2.6;
      m.scale.set(s, s, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
    });
  });

  const gold = (
    <meshStandardMaterial
      color={GOLD_LIGHT}
      metalness={1}
      roughness={0.22}
      emissive={GOLD}
      emissiveIntensity={active ? 0.7 : hovered ? 0.55 : 0.3}
      envMapIntensity={1.6}
    />
  );

  return (
    <group position={pos}>
      <group ref={root} scale={PIN}>
        {/* منطقة لمس أكبر (شفافة) */}
        <mesh
          position={[0, 0.3, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(city.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover(city.id);
          }}
          onPointerOut={() => onHover(null)}
        >
          <sphereGeometry args={[0.38, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* حلقة القاعدة */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.16, 0.2, 40]} />
          <meshBasicMaterial color={GOLD_LIGHT} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>

        {/* موجات النبض */}
        {[ringA, ringB].map((r, i) => (
          <mesh key={i} ref={r} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} visible={false}>
            <ringGeometry args={[0.2, 0.235, 48]} />
            <meshBasicMaterial
              color={GOLD_LIGHT}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {/* شعاع ضوء */}
        <mesh ref={beam} position={[0, 0.9, 0]} visible={false}>
          <cylinderGeometry args={[0.022, 0.022, 1.8, 12, 1, true]} />
          <meshBasicMaterial
            ref={beamMat}
            color={GOLD_LIGHT}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>

        {/* أبراج المدينة النشطة */}
        <group ref={sky} scale={0.001}>
          {SKY.map((b, i) => (
            <mesh key={i} position={[b.x, b.h / 2, b.z]}>
              <boxGeometry args={[b.w, b.h, b.w]} />
              <meshStandardMaterial
                color={GOLD}
                metalness={1}
                roughness={0.25}
                emissive={GOLD}
                emissiveIntensity={0.35}
                envMapIntensity={1.5}
              />
              <Edges threshold={15} color="#fff3c4" />
            </mesh>
          ))}
        </group>

        {/* الدبوس (قطرة ذهبية) */}
        <group ref={drop} position={[0, 0.04, 0]}>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.13, 24, 24]} />
            {gold}
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation-x={Math.PI}>
            <coneGeometry args={[0.1, 0.3, 24]} />
            {gold}
          </mesh>
          <mesh position={[0, 0.34, 0.08]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshBasicMaterial color="#1a1204" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* إسقاط مواقع التسميات من 3D إلى HTML عادي (بدون drei Html)           */
/* ------------------------------------------------------------------ */
function TagProjector({
  activePos,
  hoveredPos,
  activeRef,
  hoverRef,
}: {
  activePos: [number, number, number] | null;
  hoveredPos: [number, number, number] | null;
  activeRef: RefObject<HTMLDivElement | null>;
  hoverRef: RefObject<HTMLDivElement | null>;
}) {
  const { camera, size } = useThree();
  const vec = useMemo(() => new THREE.Vector3(), []);

  const sync = () => {
    const place = (el: HTMLDivElement | null, pos: [number, number, number] | null) => {
      if (!el) return;
      if (!pos) {
        el.style.opacity = "0";
        return;
      }
      vec.set(pos[0] * SCALE, pos[1] * SCALE, pos[2] * SCALE).project(camera);
      if (vec.z > 1) {
        el.style.opacity = "0";
        return;
      }
      const x = (vec.x * 0.5 + 0.5) * size.width;
      const y = (-vec.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = "1";
    };

    place(activeRef.current, activePos);
    place(hoverRef.current, hoveredPos);
  };

  useFrame(sync);
  useEffect(sync, [activePos, hoveredPos, size.width, size.height, camera]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

/* ------------------------------------------------------------------ */
/* الكاميرا: بتتحرك ناحية المدينة المختارة                               */
/* ------------------------------------------------------------------ */
function Rig({ target, reduced }: { target: THREE.Vector3; reduced: boolean }) {
  const size = useThree((s) => s.size);
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const want = useRef(new THREE.Vector3());
  const wantLook = useRef(new THREE.Vector3());

  useFrame(({ camera, pointer }, delta) => {
    const k = reduced ? 1 : 1 - Math.exp(-delta * 3);
    const aspect = size.width / size.height;
    const fit = Math.max(1, 1.2 / aspect);
    const px = reduced ? 0 : pointer.x * 0.5;
    const pz = reduced ? 0 : -pointer.y * 0.3;

    want.current.set(target.x * 0.6 + px, 7.4 * fit, target.z * 0.6 + 7.2 * fit + pz);
    wantLook.current.set(target.x * 0.6, 0, target.z * 0.6);
    camera.position.lerp(want.current, k);
    look.current.lerp(wantLook.current, k);
    camera.lookAt(look.current);
  });
  return null;
}

/* توهّج دائري تحت الخريطة */
function GroundGlow() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(212,166,60,0.55)");
    grad.addColorStop(0.5, "rgba(212,166,60,0.12)");
    grad.addColorStop(1, "rgba(212,166,60,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.12, 0]}>
      <planeGeometry args={[14, 14]} />
      <meshBasicMaterial
        map={tex}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* المشهد                                                              */
/* ------------------------------------------------------------------ */
export default function Egypt3DScene({ cities, activeId, onSelect, paused, reduced }: Props) {
  const [hover, setHover] = useState<string | null>(null);
  const activeTagRef = useRef<HTMLDivElement | null>(null);
  const hoverTagRef = useRef<HTMLDivElement | null>(null);

  const positions = useMemo(() => cities.map((c) => to3(c.lon, c.lat)), [cities]);
  const activeIndex = Math.max(0, cities.findIndex((c) => c.id === activeId));
  const activeCity = cities[activeIndex] ?? null;

  const activePos = useMemo<[number, number, number] | null>(() => {
    const p = positions[activeIndex];
    return p ? [p[0], p[1] + 2.05, p[2]] : null;
  }, [positions, activeIndex]);

  const hoveredIndex = hover ? cities.findIndex((c) => c.id === hover) : -1;
  const showHoverTag = hoveredIndex >= 0 && hover !== activeId;
  const hoveredCity = showHoverTag ? cities[hoveredIndex] : null;

  const hoveredPos = useMemo<[number, number, number] | null>(() => {
    if (!showHoverTag) return null;
    const p = positions[hoveredIndex];
    return p ? [p[0], p[1] + 0.75, p[2]] : null;
  }, [showHoverTag, positions, hoveredIndex]);

  const target = useMemo(() => {
    const p = positions[activeIndex] ?? [0, 0, 0];
    return new THREE.Vector3(p[0] * SCALE, 0, p[2] * SCALE);
  }, [positions, activeIndex]);

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hover]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 8, 8], fov: 32 }}
        frameloop={paused ? "never" : "always"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Environment resolution={256}>
          <group rotation={[0, 0.6, 0]}>
            <Lightformer form="rect" intensity={4} position={[0, 6, -4]} scale={[12, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={3} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} color="#ffd9a0" />
            <Lightformer form="rect" intensity={2.5} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} color="#ffe8c2" />
            <Lightformer form="ring" intensity={2} position={[0, 3, 8]} scale={4} color="#ffffff" />
          </group>
        </Environment>

        <ambientLight intensity={0.25} />
        <directionalLight position={[-6, 10, 6]} intensity={2.2} color="#ffe3a8" />
        <spotLight position={[6, 9, -4]} angle={0.5} penumbra={1} intensity={120} color={GOLD} />

        <GroundGlow />

        <group scale={SCALE}>
          <EgyptBody />
          <Nile animate={!reduced} />
          {cities.map((c, i) => (
            <Pin
              key={c.id}
              city={c}
              pos={positions[i]}
              index={i}
              active={c.id === activeId}
              hovered={hover === c.id}
              reduced={reduced}
              onSelect={onSelect}
              onHover={setHover}
            />
          ))}
        </group>

        <Sparkles
          count={reduced ? 0 : 60}
          scale={[10, 4, 9]}
          position={[0, 1.5, 0]}
          size={2}
          speed={0.25}
          opacity={0.7}
          color={GOLD_LIGHT}
        />

        <Rig target={target} reduced={reduced} />
        <TagProjector
          activePos={activePos}
          hoveredPos={hoveredPos}
          activeRef={activeTagRef}
          hoverRef={hoverTagRef}
        />
      </Canvas>

      {/* تسميات المدن كطبقة HTML عادية — بدون أي تعارض مع React 19 */}
      <div
        ref={activeTagRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 10,
          pointerEvents: "none",
          opacity: 0,
          willChange: "transform",
        }}
      >
        {activeCity && <div className="wj-map-tag">{activeCity.name}</div>}
      </div>

      <div
        ref={hoverTagRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 11,
          pointerEvents: "none",
          opacity: 0,
          willChange: "transform",
        }}
      >
        {hoveredCity && <div className="wj-map-tag">{hoveredCity.name}</div>}
      </div>
    </div>
  );
}