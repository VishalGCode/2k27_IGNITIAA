varying float vAlpha;
varying float vWarmth;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;

  float soft = smoothstep(0.5, 0.05, r);
  vec3 ember = mix(vec3(0.58, 0.18, 0.06), vec3(0.92, 0.55, 0.18), vWarmth);
  gl_FragColor = vec4(ember, soft * vAlpha * 0.75);
}
