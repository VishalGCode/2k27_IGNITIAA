uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uMouse;

attribute float aScale;
attribute float aSpeed;
attribute float aPhase;

varying float vAlpha;
varying float vWarmth;

void main() {
  vec3 pos = position;

  // Gentle rising thermal drift
  pos.y = mod(pos.y + uTime * aSpeed + 3.5, 7.0) - 3.5;
  pos.x += sin(uTime * 0.45 + aPhase) * 0.18;
  pos.z += cos(uTime * 0.35 + aPhase * 1.3) * 0.14;

  // Subtle cursor repulsion
  vec2 delta = pos.xy - uMouse * vec2(4.2, 2.4);
  float dist = length(delta);
  float push = smoothstep(1.8, 0.0, dist);
  pos.xy += normalize(delta + vec2(0.0001)) * push * 0.35;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aScale * uPixelRatio * (18.0 / -mvPosition.z);

  float flicker = 0.6 + 0.4 * sin(uTime * 2.2 + aPhase * 4.0);
  vAlpha = flicker * smoothstep(3.5, 1.2, abs(pos.y));
  vWarmth = fract(aPhase * 0.73);
}
