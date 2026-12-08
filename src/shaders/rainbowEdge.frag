uniform float uTime;
uniform float uIntensity;
uniform vec2 uResolution;

varying vec2 vUv;

vec3 hsl2rgb(vec3 c) {
  vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Distance from nearest viewport edge
  float dLeft = uv.x;
  float dRight = 1.0 - uv.x;
  float dBottom = uv.y;
  float dTop = 1.0 - uv.y;
  float edgeDist = min(min(dLeft * aspect, dRight * aspect), min(dBottom, dTop));

  // Sweeping neon rainbow around perimeter
  vec2 centered = uv - 0.5;
  float angle = atan(centered.y, centered.x) / 6.2831853 + 0.5;
  float hue = fract(angle - uTime * 0.22);
  vec3 rainbow = hsl2rgb(vec3(hue, 0.95, 0.58));

  // Crisp outer bloom + soft inner falloff
  float outer = exp(-edgeDist * 28.0);
  float bloom = exp(-edgeDist * 7.5) * 0.65;
  float alpha = clamp((outer + bloom) * uIntensity, 0.0, 0.95);

  gl_FragColor = vec4(rainbow * (1.25 + outer * 0.5), alpha);
}
