'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Bounds, Center, Environment, Lightformer, Html } from '@react-three/drei';
import { useGLTF } from '@react-three/drei';
import { useFileURL } from '@/lib/files';

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Bounds fit clip observe margin={1.15}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Bounds>
  );
}

export function ModelViewer({ modelFileId }: { modelFileId: string }) {
  const url = useFileURL(modelFileId);

  if (!url) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-black/40 dark:text-white/40">
        Loading 3D model…
      </div>
    );
  }

  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 40 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 6, 5]} intensity={1.1} />
      <Suspense fallback={<Html center className="text-xs text-black/50">Loading…</Html>}>
        <Model url={url} />
        <Environment resolution={128} frames={1}>
          <mesh scale={40}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color="#1a1a22" side={2} />
          </mesh>
          <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 5, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.6} position={[-5, 1, 1]} rotation={[0, Math.PI / 2, 0]} scale={[5, 6, 1]} color="#bcc6ff" />
        </Environment>
      </Suspense>
      <OrbitControls enablePan enableZoom enableRotate enableDamping autoRotate autoRotateSpeed={2.2} minDistance={1.5} maxDistance={9} />
    </Canvas>
  );
}
