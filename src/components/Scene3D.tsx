import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";
import * as THREE from "three";

function hash(x: number, y: number, z: number): number {
  let h = x * 374761393 + y * 668265263 + z * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash(ix, iy, iz);
  const n100 = hash(ix + 1, iy, iz);
  const n010 = hash(ix, iy + 1, iz);
  const n110 = hash(ix + 1, iy + 1, iz);
  const n001 = hash(ix, iy, iz + 1);
  const n101 = hash(ix + 1, iy, iz + 1);
  const n011 = hash(ix, iy + 1, iz + 1);
  const n111 = hash(ix + 1, iy + 1, iz + 1);
  const nx00 = n000 + ux * (n100 - n000);
  const nx10 = n010 + ux * (n110 - n010);
  const nx01 = n001 + ux * (n101 - n001);
  const nx11 = n011 + ux * (n111 - n011);
  const nxy0 = nx00 + uy * (nx10 - nx00);
  const nxy1 = nx01 + uy * (nx11 - nx01);
  return nxy0 + uz * (nxy1 - nxy0);
}

function fbm(x: number, y: number, z: number, octaves: number = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * smoothNoise3D(x * frequency, y * frequency, z * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return value;
}

interface MorphSphereProps {
  scrollProgress: number;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}

function MorphSphere({ scrollProgress, mousePos }: MorphSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.8, 64);
    const positions = geo.attributes.position.array as Float32Array;
    const originals = new Float32Array(positions.length);
    originals.set(positions);
    geo.setAttribute("originalPosition", new THREE.BufferAttribute(originals, 3));
    return geo;
  }, []);

  const smoothMouse = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const mesh = meshRef.current;

    smoothMouse.current.x += (mousePos.current.x - smoothMouse.current.x) * 0.05;
    smoothMouse.current.y += (mousePos.current.y - smoothMouse.current.y) * 0.05;

    const positions = geometry.attributes.position.array as Float32Array;
    const originals = geometry.attributes.originalPosition.array as Float32Array;

    const noiseFreq = 1.2;
    const mouseInfluence = Math.sqrt(
      smoothMouse.current.x * smoothMouse.current.x +
      smoothMouse.current.y * smoothMouse.current.y
    );
    const noiseAmp = 0.15 + mouseInfluence * 0.12;

    for (let i = 0; i < positions.length; i += 3) {
      const ox = originals[i];
      const oy = originals[i + 1];
      const oz = originals[i + 2];
      const noise = fbm(
        ox * noiseFreq + time * 0.3 + smoothMouse.current.x * 0.5,
        oy * noiseFreq + time * 0.2 + smoothMouse.current.y * 0.5,
        oz * noiseFreq + time * 0.15,
        3
      );
      const len = Math.sqrt(ox * ox + oy * oy + oz * oz);
      const nx = ox / len;
      const ny = oy / len;
      const nz = oz / len;
      const displacement = (noise - 0.5) * 2 * noiseAmp;
      positions[i] = ox + nx * displacement;
      positions[i + 1] = oy + ny * displacement;
      positions[i + 2] = oz + nz * displacement;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();

    const targetX = -scrollProgress * 6;
    const targetScale = 1 - scrollProgress * 0.4;

    mesh.position.x += (targetX - mesh.position.x) * 0.08;
    mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, Math.max(0.3, targetScale), 0.08));

    mesh.rotation.x = time * 0.08 + smoothMouse.current.y * 0.3;
    mesh.rotation.y = time * 0.12 + smoothMouse.current.x * 0.3;

    if (materialRef.current) {
      const hue = (time * 0.02) % 1;
      materialRef.current.color.setHSL(hue, 0.15, 0.12);
      materialRef.current.emissive.setHSL((hue + 0.5) % 1, 0.6, 0.02 + mouseInfluence * 0.02);
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhysicalMaterial
          ref={materialRef}
          color="#1a1a2e"
          metalness={0.95}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.1}
          reflectivity={1}
          envMapIntensity={1.5}
          emissive="#00d4ff"
          emissiveIntensity={0.03}
          transparent
          opacity={0.95}
        />
      </mesh>
    </Float>
  );
}

function Particles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 600;

  const [positions, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const siz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 4 + Math.random() * 12;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      siz[i] = Math.random() * 2 + 0.5;
    }
    return [pos, siz];
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.015;
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#00d4ff" transparent opacity={0.4} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

interface Scene3DProps {
  scrollProgress: number;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}

export default function Scene3D({ scrollProgress, mousePos }: Scene3DProps) {
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2);

  return (
    <div className="canvas-container">
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
      >
        <ambientLight intensity={0.15} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
        <pointLight position={[-5, 2, -5]} intensity={0.6} color="#00d4ff" distance={20} />
        <pointLight position={[3, -4, 2]} intensity={0.3} color="#a855f7" distance={15} />
        <MorphSphere scrollProgress={scrollProgress} mousePos={mousePos} />
        <Particles />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
