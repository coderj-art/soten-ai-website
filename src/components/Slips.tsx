"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { skyFrame } from "@/lib/site";

const vert = /* glsl */ `
attribute vec3 aChaos; attribute vec3 aStream; attribute vec3 aOrder;
attribute vec4 aRand; attribute float aPick;
uniform float uP, uT, uMotion, uFit; varying vec3 vC; varying vec2 vUv; varying float vL; varying float vDim;
mat3 rot(vec3 r){ vec3 c=cos(r), s=sin(r);
  return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x); }
void main(){
  float d=aRand.x*.25;
  float a=smoothstep(.12+d*.5,.42+d*.5,uP), b=smoothstep(.45+d,.72+d,uP);
  vec3 drift=vec3(sin(uT*.4+aRand.y*6.3),cos(uT*.35+aRand.z*6.3),sin(uT*.3+aRand.w*6.3))*.28*(1.-b)*uMotion;
  vec3 p=mix(mix(aChaos,aStream,a),aOrder,b)+drift;
  p.z+=sin(b*3.1416)*1.2;
  vec3 r=(aRand.yzw-.5)*5.5*(1.-a)*(1.-b)+vec3(0.,.35,.12)*a*(1.-b);
  r+=vec3(uT*.12*(aRand.y-.5))*(1.-a)*uMotion;
  mat3 R=rot(r);
  float k=smoothstep(.74,.96,uP), pick=step(.5,aPick)*k;
  p=mix(p,vec3(0.,(2.-aPick)*2.15*uFit,3.1+sin(uT*.8+aPick)*.12*uMotion),pick);
  vDim=k*(1.-step(.5,aPick));
  vec3 n=R*vec3(0.,0.,1.); vL=.72+.28*abs(n.z);
  vUv=uv;
  vec3 pale=mix(vec3(1.),vec3(.74,.80,1.),step(.6,aRand.z));
  vC=aPick>.5||(aRand.w>.97)?vec3(1.,.42,.22):pale;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(R*(position*(1.+pick*5.2*uFit))+p,1.);
}`;
const frag = /* glsl */ `
varying vec3 vC; varying vec2 vUv; varying float vL; varying float vDim;
void main(){
  float l=step(abs(vUv.y-.68),.045)*step(.12,vUv.x)*step(vUv.x,.7)
         +step(abs(vUv.y-.45),.03)*step(.12,vUv.x)*step(vUv.x,.86)
         +step(abs(vUv.y-.27),.03)*step(.12,vUv.x)*step(vUv.x,.55);
  vec3 c=mix(vC*vL,vec3(.10,.15,.62),l*.55);
  gl_FragColor=vec4(mix(c,vec3(.72,.86,.97),vDim*.65),1.);
}`;

// Sky: two frames of the cloud clip blended on the GPU, plus haze, sun and the fade into the next section.
const skyVert = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.999,1.); }`;
const skyFrag = /* glsl */ `
varying vec2 vUv; uniform sampler2D tA, tB; uniform float uF, uK, uH, uS, uD, uAsp, uImg, uOn;
void main(){
  vec2 s=vUv;
  float bot=-uK*.12, sc=1.; vec2 c=vec2(.5,bot+.65); vec2 b=(s-c)/sc+c;
  vec2 v=vec2(b.x,(b.y-bot)/1.12); float boxA=uAsp/1.12; vec2 iu;
  if(boxA>uImg){ iu=vec2(v.x,v.y*uImg/boxA); } else { iu=vec2((v.x-.5)*boxA/uImg+.5,v.y); }
  iu=clamp(iu,0.,1.);
  vec3 col=mix(texture2D(tA,iu).rgb,texture2D(tB,iu).rgb,uF);
  col=mix(vec3(.36,.5,.66),col,uOn);
  vec3 hz=mix(vec3(.84,.87,.9),vec3(.70,.74,.79),s.y); col=mix(col,col*hz,uH);
  vec2 sd=(s-vec2(.92,.96))/vec2(.6,.55); float d=length(sd);
  float I=d<.4?mix(.85,.25,d/.4):(d<.7?mix(.25,0.,(d-.4)/.3):0.);
  col=1.-(1.-col)*(1.-vec3(1.,.94,.80)*I*uS);
  float t=1.-s.y; float fa=t<.1?0.:(t<.55?mix(0.,.55,(t-.1)/.45):mix(.55,1.,(t-.55)/.45));
  col=mix(col,vec3(.494,.784,.961),fa*uD);
  gl_FragColor=vec4(col,1.);
}`;
// 81 frames cut at 8.1 fps from the 10 s MAGI-2 storm-to-clear clip (Tein, 4 Dec 2026),
// enough that the two lightning flashes land on a frame. The last DRIFT frames loop gently once clear.
const FRAMES = 81, DRIFT = 9;
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Loose slips that file themselves into one wall. `progress` is read every frame. */
export default function Slips({ progress, still }: { progress: React.RefObject<number>; still: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // the solid ground stands on its own
    }
    const small = innerWidth < 760;
    gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
    el.appendChild(gl.domElement);

    const cols = small ? 12 : 22, rows = small ? 16 : 22, n = cols * rows;
    const geo = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(0.42, 0.3);
    geo.index = plane.index;
    geo.setAttribute("position", plane.attributes.position);
    geo.setAttribute("uv", plane.attributes.uv);
    geo.instanceCount = n;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const C = new Float32Array(n * 3), S = new Float32Array(n * 3), O = new Float32Array(n * 3), R = new Float32Array(n * 4), K = new Float32Array(n);
    [0.31, 0.52, 0.74].forEach((f, i) => { K[Math.floor(n * f) + i * 3] = i + 1; });
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols), lane = i % 3;
      C.set([(rnd() - 0.5) * (small ? 8 : 10.5), (rnd() - 0.5) * (small ? 6.5 : 13), (rnd() - 0.5) * (small ? 4 : 6)], i * 3);
      const t = (i / n - 0.5) * 2;
      S.set([t * (small ? 4 : 5), (lane - 1) * 1.7 + Math.sin(t * 4 + lane) * 0.5, Math.cos(t * 3 + lane * 2) * 1.2], i * 3);
      const x = (c - (cols - 1) / 2) * 0.5;
      O.set([x, (r - (rows - 1) / 2) * 0.38, -x * x * 0.07], i * 3);
      R.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    }
    for (const [k, v, s] of [["aChaos", C, 3], ["aStream", S, 3], ["aOrder", O, 3], ["aRand", R, 4], ["aPick", K, 1]] as const)
      geo.setAttribute(k, new THREE.InstancedBufferAttribute(v, s));
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide,
      uniforms: { uP: { value: 0 }, uT: { value: 0 }, uMotion: { value: still ? 0 : 1 }, uFit: { value: 1 } },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene().add(mesh);

    // Cloud frames load in the background; the first one first.
    const frames: HTMLImageElement[] = [];
    const mkT = () => { const t = new THREE.Texture(); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
    const tA = mkT(), tB = mkT();
    let iA = -1, iB = -1;
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVert, fragmentShader: skyFrag, depthWrite: false, depthTest: false,
      uniforms: { tA: { value: tA }, tB: { value: tB }, uF: { value: 0 }, uK: { value: 0 }, uH: { value: 0.5 }, uS: { value: 0 }, uD: { value: 0 }, uAsp: { value: 1.6 }, uImg: { value: 1920 / 1080 }, uOn: { value: 0 } },
    });
    const skyGeo = new THREE.PlaneGeometry(2, 2);
    const sky = new THREE.Mesh(skyGeo, skyMat);
    sky.frustumCulled = false; sky.renderOrder = -2;
    scene.add(sky);
    const setT = (t: THREE.Texture, i: number) => { const im = frames[i]; if (!im?.complete || !im.naturalWidth) return false; t.image = im; t.needsUpdate = true; return true; };
    const skyAt = (q: number, ms: number) => {
      // idle drift is small in the storm (so it never peeks at the clearing) and full once the sky is clear
      const L = FRAMES - 1, wave = (Math.sin((ms / 1000) * 0.35) * 0.5 + 0.5) * (0.3 + 0.7 * sstep(0.6, 0.78, q));
      const f = Math.min(L, skyFrame(q, L - DRIFT) + (still ? 0 : wave * DRIFT)), i = Math.floor(f), j = Math.min(L, i + 1);
      if (i !== iA && setT(tA, i)) iA = i;
      if (j !== iB && setT(tB, j)) iB = j;
      const u = skyMat.uniforms;
      u.uOn.value = iA >= 0 && iB >= 0 ? 1 : 0;
      u.uF.value = f - i;
      u.uK.value = sstep(0.42, 0.85, q);
      u.uH.value = (1 - sstep(0.4, 0.62, q)) * 0.5;
      u.uS.value = Math.min(1, Math.max(0, (q - 0.62) / 0.3)); // no sun until the storm breaks
      u.uD.value = Math.min(1, Math.max(0, (q - 0.6) / 0.35));
    };
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image();
      im.decoding = "async";
      if (i === 0 || (still && i === FRAMES - 1)) im.onload = () => { skyAt(still ? 1 : p, 0); draw(); };
      im.src = `/sky/f${String(i + 1).padStart(3, "0")}.webp`;
      frames.push(im);
    }
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60);

    const draw = () => gl.render(scene, cam);
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      gl.setSize(w, h);
      cam.aspect = w / h;
      skyMat.uniforms.uAsp.value = w / h;
      const narrow = w < 760;
      cam.position.z = 13;
      cam.updateProjectionMatrix();
      mesh.position.set(narrow ? 0 : 3.6, narrow ? -2.4 : -0.1, 0);
      mesh.scale.setScalar(narrow ? 0.58 : 0.66);
      mat.uniforms.uFit.value = narrow ? 0.72 : 1;
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);

    let mx = 0, my = 0, raf = 0, p = 0, seen = true;
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      p += (progress.current - p) * 0.12;
      mat.uniforms.uP.value = p;
      mat.uniforms.uT.value = ms / 1000;
      skyAt(p, ms);
      mesh.rotation.y += (-0.22 + mx * 0.25 - mesh.rotation.y) * 0.05;
      mesh.rotation.x += (my * 0.15 - mesh.rotation.x) * 0.05;
      draw();
    };
    const run = () => { cancelAnimationFrame(raf); if (seen && !document.hidden) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
    if (still) {
      mat.uniforms.uP.value = 1;
      mesh.rotation.y = -0.22;
      skyAt(1, 0);
      size();
    } else {
      io.observe(el);
      addEventListener("pointermove", move, { passive: true });
      document.addEventListener("visibilitychange", run);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", run);
      geo.dispose(); plane.dispose(); mat.dispose(); skyGeo.dispose(); skyMat.dispose(); tA.dispose(); tB.dispose(); gl.dispose(); gl.domElement.remove();
    };
  }, [progress, still]);
  return <div ref={host} className="slips" aria-hidden="true" />;
}
