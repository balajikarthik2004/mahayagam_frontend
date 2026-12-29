export const VERTEX = /* glsl */ `
      uniform float uTime, uForm0, uForm1, uDiss, uPR, uSize, uAspect, uTrail, uStir, uFrame, uVid, uFillA, uSh, uImg, uShA, uAt, uExp, uHR, uSp, uAtA;
      uniform highp sampler2D uPic;
      uniform vec2 uMouse, uFS, uShS, uVW; uniform vec3 uFC, uShC, uHC;
      attribute vec4 aSh; attribute vec3 aShC;
      attribute vec3 aNormal, aColor, aFrame, aFCol;
      attribute vec4 aMeta, aScat4;
      #define aSize aMeta.x
      #define aSeed aMeta.y
      #define aCloth aMeta.z
      #define aKind aMeta.w
      #define aScatter aScat4.xyz
      #define aPart aScat4.w
      varying vec3 vColor; varying float vAlpha;
      float hh(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      vec4 pic(float n){ int k = gl_VertexID * 5 + int(n + 0.5); return texelFetch(uPic, ivec2(k % 512, k / 512), 0); }
      vec3 hue(float c){ return vec3(floor(c / 65536.0), floor(mod(c, 65536.0) / 256.0), mod(c, 256.0)) / 255.0; }
      // round the figures, two slow ribbons of light, a colour for each of the four, and a few sparks rising
      void way(float n, out vec3 P, out vec3 C, out float A, out float Z){
        float s2 = hh(aSeed * 7.13 + 0.1), s3 = hh(aSeed * 3.71 + 0.3), s4 = hh(aSeed * 11.7 + 0.6), s5 = hh(aSeed * 5.3 + 0.9), T = uTime;
        vec3 G = vec3(1.0, 0.76, 0.4), CH = vec3(1.0, 0.9, 0.74);
        vec3 tone = n < 0.5 ? vec3(0.72, 0.6, 1.0) : n < 1.5 ? vec3(1.0, 0.56, 0.22) : n < 2.5 ? CH : vec3(1.0, 0.68, 0.3);
        float sg = step(0.5, s2) * 2.0 - 1.0, a = s3 * 6.2831853 + T * 0.1 * sg, tl = 0.1 * sg;
        vec2 q = vec2(cos(a) * uShS.x * 1.0, sin(a) * uShS.y * 1.14) * (1.0 + 0.03 * sin(a * 3.0 + T * 0.8 * sg)) + (vec2(s5, s4) - 0.5) * 0.09;
        q = mat2(cos(tl), sin(tl), -sin(tl), cos(tl)) * q;
        A = 0.5 * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(a * 5.0 - T * 1.4 * sg), 2.0)); C = mix(G, tone, s5); Z = 0.6;
        A *= mix(0.15, 1.0, smoothstep(0.8, 1.02, length(q / (uShS * vec2(1.0, 1.1)))));
        if (s4 > 0.8) {
          float y = fract(s2 + T * (0.02 + 0.03 * s5));
          q = vec2((s3 * 2.0 - 1.0) * uShS.x * 1.05, (y * 2.0 - 1.0) * uShS.y * 1.3);
          A = 0.3 * sin(3.14159 * y); Z = 0.6 + s5 * 0.4;
        }
        P = uShC + vec3(q, 0.0);
      }
      void main(){
        vec3 p = position, nrm = aNormal;
        float glow = 1.0;
        if (aKind > 0.5) {                                              // dust: orbits and spirals up the form
          float a = position.z + uTime * aNormal.x;
          float yy = mod(position.y + uTime * (0.12 + aSeed * 0.25) + 5.5, 11.0) - 5.5;
          float r = position.x * (1.0 + 0.08 * sin(uTime * 0.7 + aSeed * 30.0));
          p = vec3(cos(a) * r, yy, sin(a) * r * 0.75);
          glow = smoothstep(-5.5, -4.2, yy) * smoothstep(5.5, 4.2, yy) * (0.55 + 0.45 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 40.0));
          nrm = vec3(0.0, 0.0, 1.0);
        } else {
          if (aCloth >= 0.0) {                                          // the cloth flows
            float u = aCloth;
            p.x += sin(uTime * 1.5 - u * 5.0) * 0.22 * u;
            p.z += sin(uTime * 1.2 - u * 4.2 + 1.3) * 0.35 * u;
            p.y += sin(uTime * 1.0 - u * 3.0) * 0.08 * u;
          }
          float w = uTime * (0.6 + aSeed * 0.9) + aSeed * 80.0;         // every mote circles its place on the form
          p += vec3(cos(w), sin(w * 1.3), sin(w)) * mix(0.014, 0.035, aPart);
          float off = pow(max(0.0, sin(uTime * 0.45 + aSeed * 61.0)), 26.0);   // and now and then wanders off and rejoins
          p += (aNormal * 0.6 + vec3(sin(aSeed * 17.0), 0.6, cos(aSeed * 23.0)) * 0.5) * off;
          p += vec3(sin(aSeed * 37.0 + uTime * 0.9), cos(aSeed * 53.0 + uTime * 0.7), sin(aSeed * 71.0 + uTime * 0.8)) * uStir * (0.12 + aSeed * 0.4);   // scatters while moving, re-forms at rest
        }
        float f = smoothstep(aSeed * 0.55, aSeed * 0.55 + 0.45, mix(uForm0, uForm1, aPart));
        float flare = f * (1.0 - f) * (1.0 - aPart);                   // each mote of the trishula flares as it lights
        p = mix(aScatter, p, f);
        float k = smoothstep(aSeed * 0.55, aSeed * 0.55 + 0.45, uDiss);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        wp.xyz += vec3(-2.2 + sin(aSeed * 47.0) * 3.6 - aSeed * 2.0, sin(aSeed * 91.0) * 1.9 + 0.3, cos(aSeed * 57.0) * 2.5) * k;   // it bursts back across the open stage, so the dark never empties
        wp.x -= uTrail * aSeed * aSeed * mix(0.3, 1.5, aKind);          // a trail streams out behind it
        float kf = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uFrame), ke = kf * kf * (3.0 - 2.0 * kf);
        if (kf > 0.0) {                                                 // then it is swept, on a curve, into the frame
          vec3 tgt = uFC + vec3(aFrame.x * uFS.x, aFrame.y * uFS.y, 0.0);
          tgt.xy += vec2(sin(uTime * 0.8 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 33.0)) * mix(0.01, 0.018, aFrame.z);   // and keeps breathing there
          vec3 sw = vec3(sin(aSeed * 29.0 + uTime * 0.4), cos(aSeed * 41.0 + uTime * 0.3), sin(aSeed * 13.0)) * 2.4;
          wp.xyz = mix(wp.xyz, tgt, ke) + sw * ke * (1.0 - ke);
        }
        float ks = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uSh), kse = ks * ks * (3.0 - 2.0 * ks), shA = 0.0;
        vec3 shCol = vec3(0.0);
        if (ks > 0.0) {                                                 // then the light gathers to the centre, and draws Him
          vec3 st = uShC + vec3(aSh.x * uShS.x, aSh.y * uShS.y, 0.0);
          st.xy += vec2(sin(uTime * 0.7 + aSeed * 40.0), cos(uTime * 0.6 + aSeed * 33.0)) * 0.012;
          vec3 sw3 = vec3(cos(aSeed * 19.0 + uTime * 0.25), sin(aSeed * 31.0 + uTime * 0.3), 0.0) * 2.2;
          wp.xyz = mix(wp.xyz, st, kse) + sw3 * kse * (1.0 - kse);
          shCol = mix(vec3(1.0, 0.8, 0.46), aShC, smoothstep(0.7, 1.0, ks));   // golden as it travels, His own colours as it lands
          shA = 0.9 * uShA * (1.0 - uImg) * (1.0 + 1.5 * kse * (1.0 - kse));
        }
        float ka = smoothstep(aSeed * 0.5, aSeed * 0.5 + 0.5, uAt), kae = ka * ka * (3.0 - 2.0 * ka), atA = 0.0, atZ = 1.0;
        vec3 atCol = vec3(0.0);
        if (ka > 0.0) {                                                 // and lets Him go, into the world around Him, which changes with each
          float i0 = floor(uExp + 1e-4), n1 = min(i0 + 1.0, 4.0), ex = uExp - i0, r0 = hh(aSeed * 2.9), r1 = hh(aSeed * 9.7 + 0.2);
          vec3 PA, PB, CA, CB, at; float AA, AB, ZA, ZB;
          way(i0, PA, CA, AA, ZA); way(n1, PB, CB, AB, ZB);
          float e = smoothstep(r0 * 0.5, r0 * 0.5 + 0.5, ex);
          at = mix(PA, PB, e); atCol = mix(CA, CB, e); atA = mix(AA, AB, e) * uAtA; atZ = mix(ZA, ZB, e);
          if (r1 > 0.12) {                                              // most of the light is kept for the change: it lifts off one picture, swirls, and settles as the next
            vec4 a4 = pic(i0), b4 = pic(n1);
            float st = 0.1 + 0.2 * (a4.x * 0.5 + 0.5) + 0.16 * r0, go = smoothstep(st, st + 0.42, ex), mid = 4.0 * go * (1.0 - go);   // it sweeps across from the left
            vec2 q = mix(a4.xy, b4.xy, go) * uShS;
            float an = aSeed * 43.0 + uTime * 0.35;
            q += (vec2(cos(an), sin(an * 1.3)) * (0.35 + 0.65 * r1) + vec2(-q.y, q.x) / (length(uShS) + 0.001) * 0.7) * mid * uHR * 0.75;   // out into the night on a slow curl
            q += vec2(sin(uTime * 0.8 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 33.0)) * 0.012;
            at = uShC + vec3(q, 0.0);
            atCol = mix(mix(hue(a4.z), hue(b4.z), go), vec3(1.0, 0.8, 0.46), mid * 0.45);      // turning gold on the way
            atA = 0.95 * uShA * smoothstep(0.02, 0.16, ex) * (1.0 - smoothstep(0.8, 1.0, ex)) * (1.0 + 0.7 * mid);
            atZ = 1.3;
          }
          vec3 sw4 = vec3(sin(aSeed * 23.0 + uTime * 0.3), cos(aSeed * 17.0 + uTime * 0.35), 0.0) * uHR * 0.8;
          wp.xyz = mix(wp.xyz, at, kae) + sw4 * kae * (1.0 - kae);
        }
        vec4 mv = viewMatrix * wp;
        vec4 clip = projectionMatrix * mv;
        vec2 ndc = clip.xy / clip.w;
        vec2 d = ndc - uMouse; d.x *= uAspect;
        float m = smoothstep(0.3, 0.0, length(d));
        ndc += normalize(d + 1e-5) * m * m * 0.08 / vec2(uAspect, 1.0);  // parts around the cursor
        clip.xy = ndc * clip.w;
        gl_Position = clip;
        vec3 nn = normalize(normalMatrix * nrm), L = normalize(vec3(-0.45, 0.65, 0.62)), V = normalize(-mv.xyz);
        float diff = abs(dot(nn, L)), spec = pow(max(dot(nn, normalize(L + V)), 0.0), 24.0), rim = pow(1.0 - abs(dot(nn, V)), 2.5);
        vec3 lit = aColor * (0.45 + 0.85 * diff) + vec3(0.85, 0.92, 1.0) * spec * 0.8 + aColor * rim * 0.5;
        vColor = mix(mix(mix(mix(lit, aColor, aKind), aFCol, ke), shCol, kse), atCol, kae);
        float depth = clamp(1.0 + (mv.z + 20.0) * 0.14, 0.45, 1.35);    // near motes brighter, far ones dimmer
        float inFrame = mix(0.5 * (1.0 - 0.3 * uVid), 0.95 * (1.0 - uVid) * uFillA, aFrame.z);   // the outline stays, the picture hands over to the film
        vAlpha = mix(mix(mix(glow * f * (1.0 + flare * 2.5) * mix(0.55, 0.5, aKind), inFrame, ke) * depth * mix(1.0 - k * 0.55, 1.0, ke), shA, kse), atA, kae) * (1.0 + m);
        gl_PointSize = uSize * mix(mix(mix(aSize, mix(0.34 + aSeed * 0.3, 0.6 + aSeed * 0.45, aFrame.z), ke), 0.42 + aSeed * 0.36, kse), (0.3 + aSeed * 0.32) * atZ, kae) * uPR / -mv.z * (1.0 + m * 0.6) * (1.0 + flare * 1.2 * (1.0 - ke));
      }`

export const FRAGMENT = /* glsl */ `
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float core = exp(-r * r * 14.0), halo = exp(-r * r * 3.2) * 0.38;
        gl_FragColor = vec4(vColor * (core * 1.4 + halo), (core + halo) * vAlpha);
      }`
