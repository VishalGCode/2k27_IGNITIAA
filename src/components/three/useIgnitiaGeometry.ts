import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

/**
 * Generates a tileable tactile micro-grain CanvasTexture for matte metallic/ceramic feel.
 */
export function createMicroGrainTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < data.length; i += 4) {
    const base = 110 + Math.floor((rand() - 0.5) * 90);
    const speckle = rand() > 0.96 ? 45 : 0;
    const v = Math.max(0, Math.min(255, base + speckle));
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fallback procedural Ignitia-inspired flame shape if SVG fetch fails.
 */
function buildFallbackFlameShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.1);
  s.bezierCurveTo(0.45, 0.72, 0.72, 0.25, 0.65, -0.32);
  s.bezierCurveTo(0.58, -0.78, 0.34, -0.95, 0.16, -1.1);
  s.bezierCurveTo(0.06, -0.76, -0.28, -0.6, -0.48, -0.3);
  s.bezierCurveTo(-0.72, 0.08, -0.55, 0.64, 0, 1.1);
  return s;
}

/**
 * Deduplicates and uniformly spaces contour points so ExtrudeGeometry bevels
 * never produce degenerate bisectors or self-intersecting spikes at macro zoom.
 */
function sanitizeShape(raw: THREE.Shape): THREE.Shape {
  const sampled = raw.getSpacedPoints(180);
  const filtered: THREE.Vector2[] = [];
  const minDistSq = 1.5 * 1.5;

  for (const pt of sampled) {
    // Flip Y from SVG y-down into Three.js y-up BEFORE ExtrudeGeometry so winding stays outward
    const flipped = new THREE.Vector2(pt.x, -pt.y);
    if (
      filtered.length === 0 ||
      filtered[filtered.length - 1].distanceToSquared(flipped) >= minDistSq
    ) {
      filtered.push(flipped);
    }
  }

  if (
    filtered.length > 2 &&
    filtered[0].distanceToSquared(filtered[filtered.length - 1]) < minDistSq
  ) {
    filtered.pop();
  }

  if (filtered.length < 3) return raw;

  // Counter-clockwise outer contour produces clean outward normals on FrontSide
  const cleanPoints = THREE.ShapeUtils.isClockWise(filtered)
    ? filtered.reverse()
    : filtered;

  return new THREE.Shape(cleanPoints);
}

function buildExtrudedFromShapes(shapes: THREE.Shape[]): THREE.BufferGeometry {
  const cleanShapes = shapes.map(sanitizeShape);
  const geo = new THREE.ExtrudeGeometry(cleanShapes, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.016,
    bevelOffset: 0,
    bevelSegments: 4,
    curveSegments: 24,
  });

  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const center = new THREE.Vector3();
  box.getCenter(center);
  const size = new THREE.Vector3();
  box.getSize(size);

  const targetHeight = 2.2;
  const scale = targetHeight / Math.max(size.y, 0.001);
  geo.translate(-center.x, -center.y, -center.z);
  geo.scale(scale, scale, 1);
  geo.computeVertexNormals();
  return geo;
}

export function useIgnitiaGeometry(): THREE.BufferGeometry {
  const fallbackGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry([buildFallbackFlameShape()], {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 24,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  const [geometry, setGeometry] = useState<THREE.BufferGeometry>(fallbackGeo);

  useEffect(() => {
    let active = true;
    const loader = new SVGLoader();

    loader.load(
      '/logo.svg',
      (data) => {
        if (!active) return;
        const shapes: THREE.Shape[] = [];
        for (const path of data.paths) {
          const pathShapes = SVGLoader.createShapes(path);
          shapes.push(...pathShapes);
        }
        if (shapes.length > 0) {
          const extruded = buildExtrudedFromShapes(shapes);
          setGeometry(extruded);
        }
      },
      undefined,
      () => {
        // Keep fallback procedural flame on network error
      }
    );

    return () => {
      active = false;
    };
  }, []);

  return geometry;
}
