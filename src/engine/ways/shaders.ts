export const VERTEX = /* glsl */ `#version 300 es
      out vec2 p; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); p = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }`

export const FRAGMENT = /* glsl */ `#version 300 es
      precision highp float;
      in vec2 p; out vec4 c;
      uniform sampler2D T, D; uniform vec4 fit; uniform vec2 par; uniform float t, o; uniform vec3 head, tint;
      vec2 spot(vec2 q){                                   // where in the picture this point looks, given its depth
        vec2 s = fit.xy + q * fit.zw, k = s - par * (texture(D, s).r - .5);
        float d = texture(D, k).r; k = s - par * (d - .5);
        return k + vec2(sin(t * .7 + s.y * 5.), cos(t * .9 + s.x * 6.)) * .0011 * d;
      }
      void main(){
        vec2 k = spot(p); vec2 e = step(vec2(0.), k) * step(k, vec2(1.));
        vec4 a = texture(T, k) * e.x * e.y;
        vec4 soft = textureLod(T, k, 3.2) * e.x * e.y;
        vec3 u = a.rgb / max(a.a, .004), us = soft.rgb / max(soft.a, .004);
        u += (u - us) * .1 * smoothstep(.5, 1., a.a);       // the carving comes forward
        u = clamp(mix(vec3(dot(u, vec3(.3, .59, .11))), u, 1.12), 0., 1.); u = mix(u, u * u * (3. - 2. * u), .12) * 1.06;
        vec2 hq = (k - head.xy) * vec2(16. / 9., 1.); float hd = dot(hq, hq);
        u *= 1. - .2 * exp(-hd * hd / .0011) * smoothstep(.12, .42, u.r - u.b) * smoothstep(.55, .85, dot(u, vec3(.3, .59, .11)));      // only the glare of the halo is softened
        u += u * .16 * exp(-hd / .0042);            // and His face is lifted a little
        u += tint * smoothstep(.12, .6, 1. - soft.a) * smoothstep(.85, 1., a.a) * .22 * smoothstep(.1, .55, dot(u, vec3(.3, .59, .11))) * exp(-hd * 1.6);   // His light catches their edges
        a.rgb = min(u, 1.) * a.a;
        float fl = smoothstep(.8, 1., a.r) * smoothstep(.55, .8, a.g) * smoothstep(.22, .5, a.r - a.b);   // flames and gold
        a.rgb *= 1. + fl * .1 * (sin(t * 7.3 + k.x * 90.) * .6 + sin(t * 11.9 + k.y * 70. + k.x * 40.) * .4);
        c = min(a, 1.) * o;
      }`
