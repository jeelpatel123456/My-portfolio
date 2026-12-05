/**
 * Particle morph shaders. Positions live in two float textures (shape A and
 * shape B); each particle picks its own stagger so the transition dissolves
 * instead of snapping.
 */
export const particleVertexShader = /* glsl */ `
  uniform sampler2D uShapeA;
  uniform sampler2D uShapeB;
  uniform vec2 uTexSize;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uScatter;
  uniform float uPointerStrength;
  uniform vec3 uPointer;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  attribute vec4 aRandom;
  attribute float aIndex;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float col = mod(aIndex, uTexSize.x);
    float row = floor(aIndex / uTexSize.x);
    vec2 uv = (vec2(col, row) + 0.5) / uTexSize;

    vec3 a = texture2D(uShapeA, uv).xyz;
    vec3 b = texture2D(uShapeB, uv).xyz;

    // Per-particle stagger, so the cloud resolves as a wave, not a cut.
    float stagger = clamp((uProgress - aRandom.w * 0.32) / 0.68, 0.0, 1.0);
    float eased = stagger * stagger * (3.0 - 2.0 * stagger);
    vec3 pos = mix(a, b, eased);

    vec3 drift = vec3(
      sin(uTime * 0.55 + aRandom.x * 31.0),
      sin(uTime * 0.45 + aRandom.y * 27.0),
      sin(uTime * 0.65 + aRandom.z * 19.0)
    );

    // Mid-morph the cloud bursts outward, then settles into the new shape.
    float burst = sin(eased * 3.14159265);
    pos += drift * (0.03 + uScatter * 0.6) * (0.5 + aRandom.y);
    pos += drift * burst * 0.8;

    // Cursor pushes nearby points away; strength springs back to zero.
    float distanceToPointer = distance(pos, uPointer);
    pos += normalize(pos - uPointer + vec3(0.0001))
      * smoothstep(1.9, 0.0, distanceToPointer)
      * uPointerStrength * 0.7;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = uSize * uPixelRatio * (1.0 / max(0.5, -mvPosition.z));

    float seed = aRandom.x;
    vColor = mix(uColorA, uColorB, step(0.74, seed));
    vColor = mix(vColor, uColorC, step(0.972, seed));
    // Kept low on purpose: 50k additive points overlap heavily, and a higher
    // alpha turns the assembled shape into a solid white slab.
    vAlpha = 0.05 + aRandom.z * 0.14;
  }
`

export const particleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, alpha * vAlpha);
  }
`
