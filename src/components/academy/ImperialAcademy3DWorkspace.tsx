import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { XR, createXRStore } from '@react-three/xr';
import * as THREE from 'three';

type AcademyLocation = 'gate' | 'courtyard' | 'hall';
type KeyState = React.MutableRefObject<Set<string>>;

const GOLD = '#d7b36a';
const STONE = '#d7c49b';
const TIMBER = '#4b3020';
const ROOF = '#172b42';

function Column({ position, height = 3.8, wood = false }: { position: [number, number, number]; height?: number; wood?: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.62, 0.32, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, height / 2 + 0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[wood ? 0.19 : 0.25, wood ? 0.23 : 0.3, height, 12]} />
        <meshStandardMaterial color={wood ? TIMBER : STONE} roughness={wood ? 0.82 : 0.48} />
      </mesh>
      <mesh position={[0, height + 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.43, 0.3, 0.28, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.55} roughness={0.4} />
      </mesh>
    </group>
  );
}

function LayeredRoof({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2].map((layer) => (
        <group key={layer} position={[0, layer * 0.88, 0]}>
          <mesh castShadow receiveShadow rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[4.8 - layer * 0.95, 1.05, 4]} />
            <meshStandardMaterial color={layer === 0 ? ROOF : layer === 1 ? '#213c57' : '#2b4963'} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.48, 0]} castShadow>
            <boxGeometry args={[8.2 - layer * 1.6, 0.12, 8.2 - layer * 1.6]} />
            <meshStandardMaterial color={TIMBER} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <boxGeometry args={[8.35 - layer * 1.6, 0.035, 8.35 - layer * 1.6]} />
            <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AquilaCrest() {
  return (
    <group position={[0, 5.5, 0]}>
      <mesh castShadow rotation={[0, 0, -0.12]} position={[-0.72, 0, 0]}>
        <boxGeometry args={[1.45, 0.16, 0.12]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.24} />
      </mesh>
      <mesh castShadow rotation={[0, 0, 0.12]} position={[0.72, 0, 0]}>
        <boxGeometry args={[1.45, 0.16, 0.12]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.24} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

function AcademyGate() {
  return (
    <group position={[0, 0, -5]}>
      <mesh position={[0, 3.55, 0]} castShadow>
        <boxGeometry args={[8.4, 0.55, 1.1]} />
        <meshStandardMaterial color={STONE} roughness={0.7} />
      </mesh>
      {[-3.5, 3.5].map((x) => <Column key={x} position={[x, 0, 0]} height={3.1} />)}
      <mesh position={[0, 4.1, 0]} castShadow rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[5.1, 1.3, 4]} />
        <meshStandardMaterial color={ROOF} roughness={0.72} />
      </mesh>
      <AquilaCrest />
    </group>
  );
}

function GrandHall() {
  return (
    <group position={[0, 0, -22]}>
      <mesh position={[0, 2.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[11, 3.8, 7.8]} />
        <meshStandardMaterial color="#b9a47b" roughness={0.8} />
      </mesh>
      {[-4.7, -2.8, -0.9, 0.9, 2.8, 4.7].map((x) => <Column key={x} position={[x, 0, 4.25]} height={3.9} wood />)}
      {[-4.6, -1.55, 1.55, 4.6].map((x) => <Column key={x} position={[x, 0, -3.8]} height={3.9} wood />)}
      <mesh position={[0, 4.15, 0.2]} castShadow>
        <boxGeometry args={[12.4, 0.28, 9.4]} />
        <meshStandardMaterial color={TIMBER} roughness={0.78} />
      </mesh>
      <LayeredRoof position={[0, 5.0, 0.2]} scale={1.22} />
      <mesh position={[0, 1.65, 4.02]}>
        <boxGeometry args={[2.8, 1.6, 0.06]} />
        <meshStandardMaterial color="#09203a" emissive="#0b4a73" emissiveIntensity={0.55} transparent opacity={0.88} />
      </mesh>
    </group>
  );
}

function Courtyard() {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, -12]}>
        <planeGeometry args={[48, 42]} />
        <meshStandardMaterial color="#263d3a" roughness={0.94} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, -13]}>
        <planeGeometry args={[5, 28]} />
        <meshStandardMaterial color="#b6a27c" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[8, 0.02, -13]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#173f59" metalness={0.55} roughness={0.2} />
      </mesh>
      <mesh position={[8, 0.22, -13]} castShadow>
        <cylinderGeometry args={[0.32, 0.42, 0.42, 20]} />
        <meshStandardMaterial color={GOLD} metalness={0.72} roughness={0.32} />
      </mesh>
      {[-11, -7, 7, 11].map((x) => (
        <group key={x} position={[x, 0, -12]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2.3, 10]} />
            <meshStandardMaterial color={TIMBER} />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <sphereGeometry args={[1.15, 14, 12]} />
            <meshStandardMaterial color="#315b47" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Hologram({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[2.2, 1.25, 0.035]} />
        <meshBasicMaterial color="#28b9ef" transparent opacity={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[2.12, 1.17, 0.018]} />
        <meshBasicMaterial color="#61d7ff" wireframe />
      </mesh>
      <mesh position={[0, 0.35, 0.06]}>
        <boxGeometry args={[1.1, 0.035, 0.02]} />
        <meshBasicMaterial color="#d7f6ff" />
      </mesh>
    </group>
  );
}

function AcademyWorld({ keys, location }: { keys: KeyState; location: AcademyLocation }) {
  const { camera, gl } = useThree();
  const direction = useMemo(() => new THREE.Vector3(), []);
  const side = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const points: Record<AcademyLocation, { from: [number, number, number]; to: [number, number, number] }> = {
      gate: { from: [0, 1.7, 8.5], to: [0, 2.1, -5] },
      courtyard: { from: [0, 1.7, -10], to: [0, 2.2, -21] },
      hall: { from: [0, 1.7, -14], to: [0, 2.3, -23] },
    };
    camera.position.set(...points[location].from);
    camera.lookAt(...points[location].to);
  }, [camera, location]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keys.current.add(event.key.toLowerCase());
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== gl.domElement) return;
      camera.rotation.y -= event.movementX * 0.002;
      camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - event.movementY * 0.002, -1.25, 1.25);
    };
    const onCanvasClick = () => {
      if (!('xr' in navigator)) gl.domElement.requestPointerLock?.();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    gl.domElement.addEventListener('click', onCanvasClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
      gl.domElement.removeEventListener('click', onCanvasClick);
      if (document.pointerLockElement === gl.domElement) document.exitPointerLock?.();
    };
  }, [camera, gl, keys]);

  useFrame((_, delta) => {
    const active = keys.current;
    const forward = Number(active.has('w') || active.has('arrowup')) - Number(active.has('s') || active.has('arrowdown'));
    const strafe = Number(active.has('d') || active.has('arrowright')) - Number(active.has('a') || active.has('arrowleft'));
    if (!forward && !strafe) return;
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    side.crossVectors(direction, camera.up).normalize();
    const speed = active.has('shift') ? 7 : 3.4;
    camera.position.addScaledVector(direction, forward * speed * delta);
    camera.position.addScaledVector(side, strafe * speed * delta);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.25, 3.2);
  });

  return (
    <>
      <color attach="background" args={['#071323']} />
      <fog attach="fog" args={['#071323', 24, 58]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[8, 15, 8]} intensity={2.1} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[0, 7, -7]} color="#55bde8" intensity={22} distance={28} />
      <Courtyard />
      <AcademyGate />
      <GrandHall />
      <Hologram position={[-6, 2.5, -10]} />
      <Hologram position={[6, 2.5, -10]} />
      <gridHelper args={[80, 80, '#34506a', '#1b3046']} position={[0, -0.1, -12]} />
    </>
  );
}

export function ImperialAcademy3DWorkspace() {
  const [location, setLocation] = useState<AcademyLocation>('gate');
  const [xrSupported, setXrSupported] = useState(false);
  const [xrChecking, setXrChecking] = useState(true);
  const [xrMessage, setXrMessage] = useState('Memeriksa dukungan WebXR…');
  const keys = useRef<Set<string>>(new Set());
  const store = useMemo(() => createXRStore(), []);

  useEffect(() => {
    let active = true;
    const check = async () => {
      if (!window.isSecureContext) {
        if (active) setXrMessage('Mode XR memerlukan HTTPS atau localhost.');
        setXrChecking(false);
        return;
      }
      const xr = (navigator as Navigator & { xr?: { isSessionSupported: (mode: string) => Promise<boolean> } }).xr;
      if (!xr) {
        if (active) setXrMessage('Browser ini belum menyediakan WebXR. Mode 3D desktop tetap tersedia.');
        setXrChecking(false);
        return;
      }
      try {
        const supported = await xr.isSessionSupported('immersive-vr');
        if (active) {
          setXrSupported(supported);
          setXrMessage(supported ? 'Perangkat mendukung sesi XR.' : 'Headset atau browser belum mendukung immersive VR.');
        }
      } catch {
        if (active) setXrMessage('Dukungan XR belum dapat diverifikasi di browser ini.');
      } finally {
        if (active) setXrChecking(false);
      }
    };
    void check();
    return () => { active = false; };
  }, []);

  const enterXR = async () => {
    setXrMessage('Meminta izin masuk ke sesi XR…');
    try {
      await store.enterVR();
      setXrMessage('Sesi XR dimulai.');
    } catch (error) {
      setXrMessage(error instanceof Error ? error.message : 'Sesi XR tidak dapat dimulai.');
    }
  };

  const hold = (key: string, pressed: boolean) => {
    if (pressed) keys.current.add(key);
    else keys.current.delete(key);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-amber-300/25 bg-[#071323] text-white shadow-2xl">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/20 bg-gradient-to-r from-[#071323] via-[#173451] to-[#071323] px-4 py-4 sm:px-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-sky-200">LYCEUM | IX · VIRTUAL WORLD</p>
          <h1 className="mt-1 text-lg font-bold tracking-[0.14em] text-amber-100 sm:text-xl">IMPERIAL ACADEMY</h1>
          <p className="mt-1 text-xs text-slate-300">Roman Imperial × Pajajaran Heritage · React Three Fiber · WebXR</p>
        </div>
        <button type="button" onClick={() => void enterXR()} disabled={!xrSupported || xrChecking}
          className="rounded-xl border border-cyan-200/40 bg-cyan-300/10 px-4 py-2.5 text-xs font-bold text-cyan-100 transition hover:bg-cyan-300/20 disabled:cursor-not-allowed disabled:opacity-40">
          {xrChecking ? 'Memeriksa XR…' : xrSupported ? 'Masuk Mode XR' : 'XR belum tersedia'}
        </button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0b1b2d] px-3 py-3 sm:px-5">
        <div className="flex flex-wrap gap-2">
          {([
            ['gate', 'Imperial Gate'],
            ['courtyard', 'Courtyard'],
            ['hall', 'Grand Hall'],
          ] as [AcademyLocation, string][]).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setLocation(id)}
              className={location === id ? 'rounded-lg border border-amber-200/50 bg-amber-200/15 px-3 py-2 text-[11px] font-semibold text-amber-100' : 'rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300 hover:bg-white/10'}>
              {label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-400" role="status">{xrMessage}</p>
      </div>

      <div className="relative h-[58vh] min-h-[390px] max-h-[760px] w-full bg-[#071323] sm:h-[68vh]">
        <Canvas camera={{ position: [0, 1.7, 8.5], fov: 66 }} dpr={[1, 1.5]} shadows gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <XR store={store}>
            <AcademyWorld keys={keys} location={location} />
          </XR>
        </Canvas>
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-sky-200/20 bg-[#061323]/75 px-3 py-2 text-[10px] text-sky-100 backdrop-blur">
          <div className="font-semibold tracking-wider">EXPLORATION MODE</div>
          <div className="mt-1 text-slate-300">WASD / panah · Shift untuk berlari · Klik scene untuk mouse-look</div>
        </div>
        <div className="absolute bottom-3 right-3 grid grid-cols-3 gap-1 sm:hidden" aria-label="Kontrol gerak layar sentuh">
          <span />
          <button type="button" aria-label="Maju" onPointerDown={() => hold('w', true)} onPointerUp={() => hold('w', false)} onPointerLeave={() => hold('w', false)} className="h-10 w-10 rounded-lg border border-white/20 bg-[#10243a]/85 text-white">↑</button>
          <span />
          <button type="button" aria-label="Kiri" onPointerDown={() => hold('a', true)} onPointerUp={() => hold('a', false)} onPointerLeave={() => hold('a', false)} className="h-10 w-10 rounded-lg border border-white/20 bg-[#10243a]/85 text-white">←</button>
          <button type="button" aria-label="Mundur" onPointerDown={() => hold('s', true)} onPointerUp={() => hold('s', false)} onPointerLeave={() => hold('s', false)} className="h-10 w-10 rounded-lg border border-white/20 bg-[#10243a]/85 text-white">↓</button>
          <button type="button" aria-label="Kanan" onPointerDown={() => hold('d', true)} onPointerUp={() => hold('d', false)} onPointerLeave={() => hold('d', false)} className="h-10 w-10 rounded-lg border border-white/20 bg-[#10243a]/85 text-white">→</button>
        </div>
      </div>
      <footer className="flex flex-col gap-1 border-t border-white/10 bg-[#081727] px-4 py-3 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>Prototype vertical slice: Imperial Gate → Courtyard → Grand Hall.</span>
        <span>XR membutuhkan browser WebXR + headset kompatibel + HTTPS.</span>
      </footer>
    </section>
  );
}
