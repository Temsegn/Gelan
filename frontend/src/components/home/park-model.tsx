"use client";

import type * as THREE_NS from "three";
import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type LayerId = "power" | "water" | "wastewater" | "roads" | "telecom" | "security" | "buildings";

export interface ModelShed {
  code: string;
  status: "available" | "reserved" | "occupied" | "under-construction";
  areaSqm: number;
  heightM: number;
}

export const layerColor: Record<LayerId, string> = {
  power: "#e8ae2e",
  water: "#3f8fd2",
  wastewater: "#3fa58a",
  roads: "#e8ae2e",
  telecom: "#9bd26c",
  security: "#d0583f",
  buildings: "#2f8b4a",
};

/* ------------------------------------------------------------------ */
/* Site geometry, in the same plan units as the 2D layout (960 × 580). */
/* ------------------------------------------------------------------ */
const W = 960;
const H = 580;
const S = 0.1; // plan units → scene units
const px = (x: number) => x * S - (W * S) / 2;
const pz = (y: number) => y * S - (H * S) / 2;

type Pt = [number, number];

function shedRect(i: number, s: ModelShed) {
  const north = i < 12;
  const idx = north ? i : i - 12;
  const col = idx % 6;
  const row = Math.floor(idx / 6);
  const w = s.areaSqm >= 5000 ? 96 : s.areaSqm >= 2000 ? 82 : 64;
  return { x: 260 + col * 98 + (96 - w) / 2, y: (north ? 40 : 360) + row * 92, w, h: 70 };
}

const facilities = {
  gate: { x: 20, y: 268, w: 70, h: 44, hgt: 1.2 },
  admin: { x: 110, y: 250, w: 120, h: 80, hgt: 2.4 },
  substation: { x: 850, y: 40, w: 90, h: 70, hgt: 1.6 },
  reservoir: { cx: 895, cy: 505, r: 32, hgt: 3.2 },
  treatment: { x: 850, y: 300, w: 90, h: 90 },
  tower: { cx: 160, cy: 150, hgt: 11 },
};

/** Utility networks as plan polylines; the first point is the source (or, for wastewater, the end). */
const networks: Record<"power" | "water" | "wastewater" | "telecom", Pt[][]> = {
  power: [
    [[895, 110], [837, 110], [837, 286], [247, 286]],
    [[247, 286], [247, 121], [830, 121]],
    [[247, 286], [247, 441], [830, 441]],
    [[247, 121], [247, 30], [830, 30]],
  ],
  water: [
    [[880, 505], [841, 505], [841, 294], [251, 294]],
    [[251, 294], [251, 126], [826, 126]],
    [[251, 294], [251, 446], [826, 446]],
    [[251, 294], [170, 294]],
  ],
  wastewater: [
    [[826, 116], [833, 116], [833, 330], [850, 330]],
    [[826, 436], [833, 436], [833, 360], [850, 360]],
    [[244, 298], [833, 298]],
  ],
  telecom: [
    [[160, 150], [243, 150], [243, 282], [826, 282]],
    [[243, 150], [243, 117], [826, 117]],
    [[243, 282], [243, 437], [826, 437]],
    [[160, 150], [170, 250]],
  ],
};

const roads: { x: number; y: number; w: number; h: number }[] = [
  { x: 8, y: 275, w: 944, h: 30 },
  { x: 240, y: 8, w: 14, h: 564 },
  { x: 830, y: 8, w: 14, h: 564 },
  { x: -120, y: -60, w: 40, h: 700 }, // Addis Ababa–Adama road, outside the boundary
  { x: -80, y: 278, w: 88, h: 24 }, // access road to the main gate
];

const cameraPosts: Pt[] = [[12, 12], [948, 12], [12, 568], [948, 568], [55, 262], [55, 318], [480, 12], [480, 568]];

const statusColor: Record<ModelShed["status"], string> = {
  available: "#2f8b4a",
  reserved: "#e8ae2e",
  occupied: "#9aa59e",
  "under-construction": "#c8d3cb",
};

/* ------------------------------------------------------------------ */

interface Props {
  sheds: ModelShed[];
  layer: LayerId;
  labels: Record<string, string>;
  fallbackImage: string;
  loadingLabel: string;
  dragHint: string;
}

/**
 * Schematic 3D model of the park, built with Three.js and loaded only when the section is near
 * the viewport. The selected utility layer lights up with its network and a slow flow of pulses.
 * Renders only while visible; falls back to a photograph where WebGL is unavailable.
 */
export function ParkModel({ sheds, layer, labels, fallbackImage, loadingLabel, dragHint }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const api = useRef<{ setLayer: (l: LayerId) => void } | null>(null);
  const layerRef = useRef(layer);
  const reduce = useReducedMotion();
  const [state, setState] = useState<"idle" | "ready" | "fallback">("idle");

  layerRef.current = layer;

  useEffect(() => {
    api.current?.setLayer(layer);
  }, [layer]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const start = async () => {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) {
        setState("fallback");
        return;
      }
      const THREE = await import("three");
      if (disposed) return;
      cleanup = build(THREE, el);
      setState("ready");
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);

    function build(THREE: typeof THREE_NS, container: HTMLDivElement) {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.touchAction = "pan-y";
      container.prepend(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 1, 800);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd9c8, 1.35));
      const sun = new THREE.DirectionalLight(0xfff4e0, 1.6);
      sun.position.set(-40, 70, 30);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 50, bottom: -50, near: 1, far: 200 });
      scene.add(sun);

      const geos: THREE_NS.BufferGeometry[] = [];
      const mats: THREE_NS.Material[] = [];
      const mat = (color: string, extra: Partial<THREE_NS.MeshStandardMaterialParameters> = {}) => {
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...extra });
        mats.push(m);
        return m;
      };
      const box = (w: number, h: number, d: number) => {
        const g = new THREE.BoxGeometry(w, h, d);
        geos.push(g);
        return g;
      };

      // Ground
      const ground = new THREE.Mesh(box(420, 0.2, 320), mat("#e8eee3"));
      ground.position.y = -0.1;
      ground.receiveShadow = true;
      scene.add(ground);
      const site = new THREE.Mesh(box(W * S, 0.04, H * S), mat("#f1f5ee"));
      site.position.y = 0.02;
      site.receiveShadow = true;
      scene.add(site);

      // Roads
      const roadMat = mat("#c4cdbf");
      const roadHi = mat(layerColor.roads, { emissive: new THREE.Color(layerColor.roads), emissiveIntensity: 0.25 });
      const roadMeshes = roads.map((r) => {
        const m = new THREE.Mesh(box(r.w * S, 0.06, r.h * S), roadMat);
        m.position.set(px(r.x + r.w / 2), 0.06, pz(r.y + r.h / 2));
        m.receiveShadow = true;
        scene.add(m);
        return m;
      });

      // Sheds
      const shedBase = mat("#fbfbf8");
      const roofBase = mat("#e3e7e1");
      const shedGroup: { body: THREE_NS.Mesh; roof: THREE_NS.Mesh; status: ModelShed["status"] }[] = [];
      sheds.forEach((s, i) => {
        const r = shedRect(i, s);
        const hgt = s.heightM >= 12 ? 3.6 : 2.7;
        const body = new THREE.Mesh(box(r.w * S, hgt, r.h * S), shedBase);
        body.position.set(px(r.x + r.w / 2), hgt / 2 + 0.04, pz(r.y + r.h / 2));
        body.castShadow = true;
        body.receiveShadow = true;
        const roof = new THREE.Mesh(box(r.w * S + 0.2, 0.16, r.h * S + 0.2), roofBase);
        roof.position.set(body.position.x, hgt + 0.12, body.position.z);
        roof.castShadow = true;
        scene.add(body, roof);
        shedGroup.push({ body, roof, status: s.status });
      });

      // Facilities
      const facMat = mat("#ffffff");
      const addBlock = (f: { x: number; y: number; w: number; h: number; hgt: number }) => {
        const m = new THREE.Mesh(box(f.w * S, f.hgt, f.h * S), facMat);
        m.position.set(px(f.x + f.w / 2), f.hgt / 2 + 0.04, pz(f.y + f.h / 2));
        m.castShadow = m.receiveShadow = true;
        scene.add(m);
        return m;
      };
      const gate = addBlock(facilities.gate);
      const admin = addBlock(facilities.admin);
      const substation = addBlock(facilities.substation);

      const cyl = (r: number, h: number) => {
        const g = new THREE.CylinderGeometry(r, r, h, 40);
        geos.push(g);
        return g;
      };
      const reservoir = new THREE.Mesh(cyl(facilities.reservoir.r * S, facilities.reservoir.hgt), facMat);
      reservoir.position.set(px(facilities.reservoir.cx), facilities.reservoir.hgt / 2, pz(facilities.reservoir.cy));
      reservoir.castShadow = true;
      scene.add(reservoir);

      const tanks = [0, 1].map((k) => {
        const t = new THREE.Mesh(cyl(2.0, 1.4), facMat);
        t.position.set(px(facilities.treatment.x + 25 + k * 42), 0.74, pz(facilities.treatment.y + 45));
        t.castShadow = true;
        scene.add(t);
        return t;
      });

      const tower = new THREE.Mesh(box(0.7, facilities.tower.hgt, 0.7), facMat);
      tower.position.set(px(facilities.tower.cx), facilities.tower.hgt / 2, pz(facilities.tower.cy));
      tower.castShadow = true;
      scene.add(tower);

      // Perimeter fence
      const fencePts = [[8, 8], [952, 8], [952, 572], [8, 572], [8, 8]].map(([x, y]) => new THREE.Vector3(px(x), 0.5, pz(y)));
      const fenceGeo = new THREE.BufferGeometry().setFromPoints(fencePts);
      geos.push(fenceGeo);
      const fenceMat = new THREE.LineBasicMaterial({ color: "#7d8a80" });
      mats.push(fenceMat);
      scene.add(new THREE.Line(fenceGeo, fenceMat));

      const posts = cameraPosts.map(([x, y]) => {
        const p = new THREE.Mesh(cyl(0.22, 2.2), facMat);
        p.position.set(px(x), 1.1, pz(y));
        p.castShadow = true;
        scene.add(p);
        return p;
      });

      // Networks: thin ribbons plus moving pulses
      type Net = { group: THREE_NS.Group; paths: THREE_NS.Vector3[][]; pulses: { mesh: THREE_NS.Mesh; path: number; t: number }[] };
      const nets: Partial<Record<LayerId, Net>> = {};
      const pulseGeo = new THREE.SphereGeometry(0.42, 16, 12);
      geos.push(pulseGeo);

      (Object.keys(networks) as (keyof typeof networks)[]).forEach((id) => {
        const color = layerColor[id];
        const group = new THREE.Group();
        const ribbonMat = mat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.35 });
        const pulseMat = new THREE.MeshBasicMaterial({ color });
        mats.push(pulseMat);
        const paths = networks[id].map((pl) => pl.map(([x, y]) => new THREE.Vector3(px(x), 0.22, pz(y))));
        for (const path of paths) {
          for (let i = 0; i < path.length - 1; i++) {
            const a = path[i];
            const b = path[i + 1];
            const len = a.distanceTo(b);
            const seg = new THREE.Mesh(box(len, 0.08, 0.34), ribbonMat);
            seg.position.copy(a).add(b).multiplyScalar(0.5);
            seg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
            group.add(seg);
          }
        }
        const pulses = paths.flatMap((_, pi) =>
          [0, 0.33, 0.66].map((t) => {
            const m = new THREE.Mesh(pulseGeo, pulseMat);
            group.add(m);
            return { mesh: m, path: pi, t };
          }),
        );
        group.visible = false;
        scene.add(group);
        nets[id] = { group, paths, pulses };
      });

      const pointOn = (path: THREE_NS.Vector3[], t: number, out: THREE_NS.Vector3) => {
        let total = 0;
        const lens = path.slice(1).map((p, i) => {
          const l = p.distanceTo(path[i]);
          total += l;
          return l;
        });
        let d = t * total;
        for (let i = 0; i < lens.length; i++) {
          if (d <= lens[i]) return out.copy(path[i]).lerp(path[i + 1], d / lens[i]);
          d -= lens[i];
        }
        return out.copy(path[path.length - 1]);
      };

      // Highlight logic
      const hiMats = new Map<LayerId, THREE_NS.MeshStandardMaterial>();
      (Object.keys(layerColor) as LayerId[]).forEach((id) =>
        hiMats.set(id, mat(layerColor[id], { emissive: new THREE.Color(layerColor[id]), emissiveIntensity: 0.3 })),
      );
      const shedStatusMats = Object.fromEntries(Object.entries(statusColor).map(([k, c]) => [k, mat(c)])) as unknown as Record<ModelShed["status"], THREE_NS.Material>;

      let current: LayerId = layerRef.current;
      const applyLayer = (l: LayerId) => {
        current = l;
        (Object.keys(nets) as LayerId[]).forEach((id) => (nets[id]!.group.visible = id === l));
        roadMeshes.forEach((m) => (m.material = l === "roads" ? roadHi : roadMat));
        shedGroup.forEach((s) => (s.roof.material = l === "buildings" ? shedStatusMats[s.status] : roofBase));
        substation.material = l === "power" ? hiMats.get("power")! : facMat;
        reservoir.material = l === "water" ? hiMats.get("water")! : facMat;
        tanks.forEach((t) => (t.material = l === "wastewater" ? hiMats.get("wastewater")! : facMat));
        tower.material = l === "telecom" ? hiMats.get("telecom")! : facMat;
        [gate, ...posts].forEach((p) => (p.material = l === "security" ? hiMats.get("security")! : facMat));
        admin.material = facMat;
        fenceMat.color.set(l === "security" ? layerColor.security : "#7d8a80");
        needsRender = true;
      };

      // Labels anchored to facilities
      const anchors: Record<string, THREE_NS.Vector3> = {
        substation: new THREE.Vector3(px(895), 3.2, pz(75)),
        reservoir: new THREE.Vector3(px(895), 4.6, pz(505)),
        treatment: new THREE.Vector3(px(895), 2.6, pz(345)),
        tower: new THREE.Vector3(px(160), 12, pz(150)),
        gate: new THREE.Vector3(px(55), 2.4, pz(290)),
        admin: new THREE.Vector3(px(170), 3.8, pz(290)),
      };

      // Camera orbit: gentle automatic sway, drag to turn.
      const azimuth = -0.55;
      let polar = 0.8;
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let userAz = 0;
      let radius = 128;
      const onDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        userAz -= (e.clientX - lastX) * 0.006;
        if (e.pointerType === "mouse") polar = Math.min(1.25, Math.max(0.55, polar - (e.clientY - lastY) * 0.004));
        lastX = e.clientX;
        lastY = e.clientY;
        needsRender = true;
      };
      const onUp = () => (dragging = false);
      renderer.domElement.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = container;
        camera.aspect = w / h;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
        camera.fov = 28;
        // Fit the whole estate (≈104 × 62 units) to the panel, whatever its proportions.
        const vHalf = (camera.fov * Math.PI) / 360;
        const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
        radius = Math.max(54 / Math.tan(hHalf), 44 / Math.tan(vHalf)) * 0.86;
        camera.updateProjectionMatrix();
        needsRender = true;
      };
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      let visible = true;
      const vis = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) loop();
      });
      vis.observe(container);

      let needsRender = true;
      let raf = 0;
      const tmp = new THREE.Vector3();
      let last = performance.now();
      let elapsed = 0;
      const animate = !reduce;

      const loop = () => {
        cancelAnimationFrame(raf);
        if (!visible || disposed) return;
        raf = requestAnimationFrame(loop);
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;
        const t = elapsed;

        if (animate || needsRender) {
          const az = azimuth + userAz + (animate && !dragging ? Math.sin(t * 0.12) * 0.28 : 0);
          camera.position.set(Math.sin(az) * Math.sin(polar) * radius, Math.cos(polar) * radius, Math.cos(az) * Math.sin(polar) * radius);
          camera.lookAt(0, -2, 3);

          const net = nets[current];
          if (net) {
            for (const p of net.pulses) {
              if (animate) p.t = (p.t + dt * 0.09) % 1;
              pointOn(net.paths[p.path], p.t, tmp);
              p.mesh.position.set(tmp.x, 0.42, tmp.z);
            }
          }

          renderer.render(scene, camera);

          const w = container.clientWidth;
          const h = container.clientHeight;
          for (const [k, v] of Object.entries(anchors)) {
            const lab = labelRefs.current[k];
            if (!lab) continue;
            tmp.copy(v).project(camera);
            lab.style.transform = `translate(-50%, -100%) translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px)`;
            const sx = ((tmp.x + 1) / 2) * w;
            const sy = ((1 - tmp.y) / 2) * h;
            lab.style.opacity = tmp.z < 1 && sx > 40 && sx < w - 40 && sy > 24 && sy < h ? "1" : "0";
          }
          needsRender = false;
        }
      };

      api.current = { setLayer: applyLayer };
      applyLayer(current);
      resize();
      loop();

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        vis.disconnect();
        renderer.domElement.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
        api.current = null;
      };
    }

    return () => {
      disposed = true;
      io.disconnect();
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const facilityLayer: Record<string, LayerId | null> = { substation: "power", reservoir: "water", treatment: "wastewater", tower: "telecom", gate: "security", admin: null };

  return (
    <div ref={host} className="relative h-full w-full cursor-grab select-none overflow-hidden active:cursor-grabbing">
      {state === "fallback" && <Image src={fallbackImage} alt="" fill sizes="60vw" className="object-cover" />}
      {state === "idle" && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="survey text-subtle">{loadingLabel}</span>
        </div>
      )}
      {state === "ready" &&
        Object.keys(facilityLayer).map((k) => {
          const on = facilityLayer[k] === layer;
          const always = k === "gate" || k === "admin";
          if (!on && !always) return null;
          return (
            <span
              key={k}
              ref={(el) => {
                labelRefs.current[k] = el;
              }}
              className={cn(
                "pointer-events-none absolute left-0 top-0 whitespace-nowrap px-2 py-1 text-[11px] font-medium transition-colors duration-300",
                on ? "bg-ink text-white" : "bg-white/90 text-ink-soft",
              )}
            >
              {labels[k]}
            </span>
          );
        })}
      {state === "ready" && <span className="survey pointer-events-none absolute bottom-4 right-4 text-subtle">{dragHint}</span>}
    </div>
  );
}
