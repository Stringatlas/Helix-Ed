// @ts-nocheck -- dense geometry and shader code; see scene.d.ts for its interface.
/**
 * The home hero's 3D scene: a blastocyst whose nine squeezed-together cells are our programs. Hovering a cell condenses its
 * chromatin into chromosomes (its units); clicking flies into the nucleus, and clicking a chromosome dives past the histones down to the
 * DNA (its topics). Cells and chromosomes can be dragged.
 *
 * Loaded on demand by BlastocystHero.svelte, which owns every bit of text except the labels that follow things on screen.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export async function createBlastocyst({
    canvas,
    labels: labelBox,
    tip,
    programs,
    reducedMotion: reduce,
    onState,
    onLost,
    beforeOpen,
    cancelled,
}) {
    const sm = (a, b, x) => {
        x = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return x * x * (3 - 2 * x);
    };
    const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
        C = (h) => new THREE.Color(h);
    const X1 = V(1, 0, 0),
        Y1 = V(0, 1, 0),
        Z1 = V(0, 0, 1);
    function rng(a) {
        return () => {
            a |= 0;
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    const h01 = (i, k) => {
        const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
        return v - Math.floor(v);
    };
    /* World units are nanometres, Z is up, the camera looks roughly along +Y. */

    /* ================= renderer ================= */
    const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, logarithmicDepthBuffer: true });
    R.setClearColor(0, 0);
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.0;
    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    const key = new THREE.DirectionalLight(0xfff4e6, 2.3);
    key.position.set(-0.6, -1, 1.1);
    scene.add(key);
    const back = new THREE.DirectionalLight(0xdff3ff, 1.3);
    back.position.set(0.8, 1, -0.4);
    scene.add(back);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd6e6d6, 0.7);
    hemi.position.set(0, 0, 1);
    scene.add(hemi);
    const cam = new THREE.PerspectiveCamera(32, 1, 1, 1e6);
    cam.up.set(0, 0, 1);

    /* rim light and dithered fade, added to standard materials */
    function enhance(m, o = {}) {
        const u = { uRim: { value: C(o.rim || "#ffffff").multiplyScalar(o.rimS ?? 0.25) }, uOp: { value: 1 } };
        m.userData.u = u;
        m.onBeforeCompile = (sh) => {
            Object.assign(sh.uniforms, u);
            if (o.vert) o.vert(sh);
            sh.fragmentShader = sh.fragmentShader
                .replace(
                    "#include <common>",
                    "#include <common>\nuniform vec3 uRim;uniform float uOp;" + (o.vFade ? "varying float vFade;" : ""),
                )
                .replace(
                    "#include <clipping_planes_fragment>",
                    "#include <clipping_planes_fragment>\n{float f=uOp" +
                        (o.vFade ? "*vFade" : "") +
                        ";if(f<.999){float n=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(f<=n)discard;}}",
                )
                .replace(
                    "#include <emissivemap_fragment>",
                    "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uRim*pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.5);",
                );
            if (o.frag) o.frag(sh);
        };
        m.customProgramCacheKey = () => "en" + (o.tag || "");
        return m;
    }

    /* ================= geometry helpers ================= */
    /* rotation-minimising frames along a polyline (double reflection), carried both ways from sample i0 */
    function rmf(P, n, i0 = 0, n0 = null) {
        const T = new Float64Array(3 * n),
            N = new Float64Array(3 * n);
        for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - 1),
                b = Math.min(n - 1, i + 1);
            const x = P[3 * b] - P[3 * a],
                y = P[3 * b + 1] - P[3 * a + 1],
                z = P[3 * b + 2] - P[3 * a + 2],
                l = Math.hypot(x, y, z) || 1;
            T[3 * i] = x / l;
            T[3 * i + 1] = y / l;
            T[3 * i + 2] = z / l;
        }
        let nx, ny, nz;
        const tx = T[3 * i0],
            ty = T[3 * i0 + 1],
            tz = T[3 * i0 + 2];
        if (n0) {
            nx = n0.x;
            ny = n0.y;
            nz = n0.z;
        } else if (Math.abs(tz) < 0.9) {
            nx = -ty;
            ny = tx;
            nz = 0;
        } else {
            nx = 0;
            ny = -tz;
            nz = ty;
        }
        {
            const d = nx * tx + ny * ty + nz * tz;
            nx -= d * tx;
            ny -= d * ty;
            nz -= d * tz;
            const l = Math.hypot(nx, ny, nz) || 1;
            N[3 * i0] = nx / l;
            N[3 * i0 + 1] = ny / l;
            N[3 * i0 + 2] = nz / l;
        }
        const step = (i, j) => {
            const v1x = P[3 * j] - P[3 * i],
                v1y = P[3 * j + 1] - P[3 * i + 1],
                v1z = P[3 * j + 2] - P[3 * i + 2],
                c1 = v1x * v1x + v1y * v1y + v1z * v1z;
            let rx = N[3 * i],
                ry = N[3 * i + 1],
                rz = N[3 * i + 2];
            if (c1 > 1e-12) {
                let k = (2 / c1) * (v1x * rx + v1y * ry + v1z * rz);
                rx -= k * v1x;
                ry -= k * v1y;
                rz -= k * v1z;
                let ax = T[3 * i],
                    ay = T[3 * i + 1],
                    az = T[3 * i + 2];
                k = (2 / c1) * (v1x * ax + v1y * ay + v1z * az);
                ax -= k * v1x;
                ay -= k * v1y;
                az -= k * v1z;
                const v2x = T[3 * j] - ax,
                    v2y = T[3 * j + 1] - ay,
                    v2z = T[3 * j + 2] - az,
                    c2 = v2x * v2x + v2y * v2y + v2z * v2z;
                if (c2 > 1e-12) {
                    k = (2 / c2) * (v2x * rx + v2y * ry + v2z * rz);
                    rx -= k * v2x;
                    ry -= k * v2y;
                    rz -= k * v2z;
                }
            }
            N[3 * j] = rx;
            N[3 * j + 1] = ry;
            N[3 * j + 2] = rz;
        };
        for (let i = i0; i < n - 1; i++) step(i, i + 1);
        for (let i = i0; i > 0; i--) step(i, i - 1);
        return { T, N };
    }
    /* ring vertices around a polyline: writes n*sides vertices from vertex o */
    function ring(P, T, N, n, r, sides, pos, nor, o) {
        for (let i = 0; i < n; i++) {
            const tx = T[3 * i],
                ty = T[3 * i + 1],
                tz = T[3 * i + 2];
            let nx = N[3 * i],
                ny = N[3 * i + 1],
                nz = N[3 * i + 2];
            const d = nx * tx + ny * ty + nz * tz;
            nx -= d * tx;
            ny -= d * ty;
            nz -= d * tz;
            const l = Math.hypot(nx, ny, nz) || 1;
            nx /= l;
            ny /= l;
            nz /= l;
            const bx = ty * nz - tz * ny,
                by = tz * nx - tx * nz,
                bz = tx * ny - ty * nx;
            for (let j = 0; j < sides; j++) {
                const a = (2 * Math.PI * j) / sides,
                    c = Math.cos(a),
                    s = Math.sin(a),
                    dx = nx * c + bx * s,
                    dy = ny * c + by * s,
                    dz = nz * c + bz * s,
                    q = 3 * (o + i * sides + j);
                pos[q] = P[3 * i] + r * dx;
                pos[q + 1] = P[3 * i + 1] + r * dy;
                pos[q + 2] = P[3 * i + 2] + r * dz;
                if (nor) {
                    nor[q] = dx;
                    nor[q + 1] = dy;
                    nor[q + 2] = dz;
                }
            }
        }
    }
    function tubeIndex(n, sides, o, idx, io) {
        for (let i = 0; i < n - 1; i++)
            for (let j = 0; j < sides; j++) {
                const a = o + i * sides + j,
                    b = o + i * sides + ((j + 1) % sides);
                idx[io++] = a;
                idx[io++] = b;
                idx[io++] = b + sides;
                idx[io++] = a;
                idx[io++] = b + sides;
                idx[io++] = a + sides;
            }
        return io;
    }
    const flat = (pts) => {
        const P = new Float64Array(pts.length * 3);
        pts.forEach((p, i) => {
            P[3 * i] = p.x;
            P[3 * i + 1] = p.y;
            P[3 * i + 2] = p.z;
        });
        return P;
    };
    /* ================= cells ================= */
    const NODES = 9,
        RC = 9000,
        RN = 4200,
        CH_LEN = 3200,
        CH_R = 270,
        PITCH = 46,
        PPT = 10,
        TL = 30,
        TT = 205,
        U_CEN = 0.797,
        CSIDES = 6;
    const rotX = (a) => new THREE.Matrix4().makeRotationX(a),
        rotY = (a) => new THREE.Matrix4().makeRotationY(a);
    function unitLayout(n, seed) {
        const r = rng(seed),
            U = (a, b) => a + (b - a) * r(),
            out = [];
        for (let i = 0; i < n; i++) {
            const a = (2 * Math.PI * (i + 0.5)) / n + U(-0.2, 0.2),
                rr = n > 1 ? RN * 0.58 : 0,
                centre = V(rr * Math.cos(a), U(-300, 300), rr * Math.sin(a));
            const ax = rotY(a + Math.PI / 2 + U(-0.3, 0.3))
                .multiply(rotX(U(-0.4, 0.4)))
                .multiply(rotX(Math.PI / 2));
            const tc = centre
                .clone()
                .multiplyScalar(0.9)
                .add(V(U(-400, 400), U(-600, 600), U(-400, 400)));
            /* each chromosome its own length, centromere position (metacentric to acrocentric), bend and sister twist */
            const len = CH_LEN * U(0.62, 1.08),
                cr = r(),
                cen = cr < 0.35 ? U(0.47, 0.55) : cr < 0.75 ? U(0.62, 0.72) : U(0.82, 0.88);
            out.push({
                centre,
                ax,
                tc,
                tr: RN * 0.42,
                len,
                cen: r() < 0.5 ? cen : 1 - cen,
                bend: U(-1, 1),
                tw: U(-0.9, 0.9),
            });
        }
        return out;
    }
    function strand(r, u0, side) {
        const len = u0.len,
            cen = u0.cen,
            turns = Math.floor(len / PITCH),
            n = turns * PPT,
            tight = [],
            axis = [],
            loose = [],
            delay = new Float32Array(n),
            band = new Float32Array(n),
            ph = r() * 6.28;
        const bs = u0.bs || (u0.bs = [r() * 6.28, r() * 6.28, 0.8 + 0.5 * r()]),
            J = CH_R * 0.05,
            sn = (x) => 0.5 * Math.sin(x) + 0.3 * Math.sin(2.13 * x + 1.3) + 0.2 * Math.sin(4.37 * x + 2.1);
        let ang = ph;
        /* tight state: the fiber packed irregularly through the chromatid (no regular coil, so no rings): winding speed, radius and axial wander all drift */
        for (let i = 0; i < n; i++) {
            const u = i / (n - 1),
                y = (u - 0.5) * len,
                dc = Math.abs(u - cen),
                cap = Math.sqrt(Math.max(0.02, 1 - (2 * u - 1) ** 10)),
                rad =
                    CH_R *
                    0.3 *
                    (0.5 + 0.5 * sm(0, 0.07, dc)) *
                    cap *
                    (0.25 + 0.75 * (0.5 + 0.5 * sn(i * 0.053 + 3 * ph))),
                spl = side * CH_R * 1.02 * (0.5 + 0.5 * sm(0, 0.1, dc)) * (1 + 0.3 * sm(0.2, 0.5, dc)),
                tw = u0.tw * (u - cen),
                a = (ang += ((2 * Math.PI) / PPT) * (0.3 + 1.4 * (0.5 + 0.5 * sn(i * 0.031 + 5 * ph)))),
                yw = y + 75 * cap * sn(i * 0.071 + 2 * ph),
                bend = u0.bend * CH_R * 1.5 * Math.sin(Math.PI * u);
            tight.push(
                V(
                    spl * Math.cos(tw) + bend + rad * Math.cos(a) + J * (r() - 0.5),
                    yw + J * (r() - 0.5),
                    spl * Math.sin(tw) + rad * Math.sin(a) + J * (r() - 0.5),
                )
                    .applyMatrix4(u0.ax)
                    .add(u0.centre),
            );
            axis.push(
                V(spl * Math.cos(tw) + bend, y, spl * Math.sin(tw))
                    .applyMatrix4(u0.ax)
                    .add(u0.centre),
            );
            delay[i] = dc;
            /* G-bands: the same irregular stripes on both sisters, a dark centromere, pale tips */
            const g = 0.5 + 0.5 * Math.sin(((u * len) / 150) * bs[2] + bs[0] + 1.8 * Math.sin(u * 9 + bs[1]));
            band[i] =
                Math.min(1, sm(0.5, 0.68, g) + 0.7 * (1 - sm(0.015, 0.045, dc))) * sm(0, 0.04, Math.min(u, 1 - u));
        }
        const fr = [];
        for (let k = 0; k < 9; k++) fr.push([1 + 3 * r(), 6.28 * r()]);
        for (let i = 0; i < n; i++) {
            const u = i / (n - 1),
                q = V();
            for (let k = 0; k < 3; k++) {
                const [f1, p1] = fr[3 * k],
                    [f2, p2] = fr[3 * k + 1],
                    [f3, p3] = fr[3 * k + 2];
                q.setComponent(
                    k,
                    Math.sin(2 * Math.PI * f1 * u + p1) * 0.55 +
                        Math.sin(2 * Math.PI * f2 * 3.1 * u + p2) * 0.3 +
                        Math.sin(2 * Math.PI * f3 * 9.3 * u + p3) * 0.15,
                );
            }
            q.add(
                V(Math.sin(u * 410 + ph), Math.cos(u * 370 + 2 * ph), Math.sin(u * 450 + 3 * ph)).multiplyScalar(0.06),
            );
            if (q.length() > 1) q.normalize();
            loose.push(u0.tc.clone().addScaledVector(q, u0.tr));
        }
        return { n, tight, axis, loose, delay, band };
    }
    function wobbleSphere(r, amp, seed) {
        const g = new THREE.IcosahedronGeometry(r, 6),
            p = g.attributes.position,
            v = V(),
            rr = rng(seed),
            f = [0, 1, 2].map(() => [1 + 2 * rr(), 6.28 * rr()]);
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).normalize();
            const k =
                1 +
                (amp *
                    (Math.sin(v.x * f[0][0] * 3 + f[0][1]) +
                        Math.sin(v.y * f[1][0] * 3 + f[1][1]) +
                        Math.sin(v.z * f[2][0] * 3 + f[2][1]))) /
                    3;
            p.setXYZ(i, v.x * r * k, v.y * r * k, v.z * r * k);
        }
        g.computeVertexNormals();
        return g;
    }
    const NCT = 13; /* contact slots per cell: 9 neighbours + the shell, rest spare */
    function shellMat(col, op, ct) {
        const m = new THREE.MeshPhysicalMaterial({
            color: col,
            transparent: true,
            opacity: op,
            roughness: 0.25,
            clearcoat: 1,
            clearcoatRoughness: 0.2,
            depthWrite: false,
            side: THREE.FrontSide,
        });
        const u = { uRim: { value: C(col).multiplyScalar(0.5) } };
        m.onBeforeCompile = (sh) => {
            sh.uniforms.uRim = u.uRim;
            if (ct) {
                Object.assign(
                    sh.uniforms,
                    ct,
                ); /* each contact is a plane (normal, depth): the membrane is pressed flat against it, softly at the rim of the flat patch; the rest of the cell bulges a touch */
                sh.vertexShader =
                    "uniform vec4 uCt[" +
                    NCT +
                    "];uniform float uBul,uR;varying float vCt;\n" +
                    sh.vertexShader
                        .replace(
                            "#include <beginnormal_vertex>",
                            "vCt=0.;vec3 pp=position*(1.+uBul);vec3 objectNormal=normal;float w=uR*.07;for(int k=0;k<" +
                                NCT +
                                ";k++){vec4 c=uCt[k];if(c.w<=0.)continue;float s=dot(pp,c.xyz)-(uR*(1.02+uBul*(1.-smoothstep(0.,uR*.12,c.w)))-c.w);float sp=s>w?s:(s>-w?(s+w)*(s+w)/(4.*w):0.);pp-=c.xyz*sp;objectNormal=normalize(mix(objectNormal,c.xyz,smoothstep(-w,w,s)));vCt=max(vCt,smoothstep(-w*2.,w,s)*min(1.,c.w/(uR*.15)));}",
                        )
                        .replace("#include <begin_vertex>", "vec3 transformed=pp;");
                sh.fragmentShader = sh.fragmentShader
                    .replace("#include <common>", "#include <common>\nvarying float vCt;")
                    .replace(
                        "#include <emissivemap_fragment>",
                        "#include <emissivemap_fragment>\ndiffuseColor.a=min(1.,diffuseColor.a+vCt*.22);totalEmissiveRadiance+=uRim*vCt*1.5;",
                    );
            }
            sh.fragmentShader = sh.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform vec3 uRim;")
                .replace(
                    "#include <emissivemap_fragment>",
                    "#include <emissivemap_fragment>\nfloat fr=pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.2);totalEmissiveRadiance+=uRim*fr;diffuseColor.a=clamp(diffuseColor.a*(1.+fr*7.),0.,1.);",
                );
        };
        m.customProgramCacheKey = () => (ct ? "shellct" : "shell");
        m.userData.base = op;
        return m;
    }
    class Cell {
        constructor(prog, origin, seed) {
            this.p = prog;
            this.seed = seed;
            this.cond = 0;
            this.condT = 0;
            this.op = 1;
            const g = (this.g = new THREE.Group());
            g.position.copy(origin);
            scene.add(g);
            this.memb = new THREE.Mesh(
                wobbleSphere(RC, 0.04, seed),
                shellMat(
                    C(prog.col).lerp(C("#ffffff"), 0.55),
                    0.07,
                    (this.ct = {
                        uCt: { value: [...Array(NCT)].map(() => new THREE.Vector4()) },
                        uBul: { value: 0 },
                        uR: { value: RC },
                    }),
                ),
            );
            this.memb.renderOrder = 3;
            this.memb.userData.cell = this;
            g.add(this.memb);
            this.nuc = new THREE.Mesh(
                wobbleSphere(RN, 0.02, seed + 5),
                shellMat(C(prog.col).lerp(C("#ffffff"), 0.75), 0.08),
            );
            this.nuc.renderOrder = 2;
            g.add(this.nuc);
            this.units = unitLayout(prog.units.length, seed);
            const r = rng(seed * 7 + 1),
                strands = [];
            this.units.forEach((u0, ui) =>
                [-1, 1].forEach((side) => {
                    const s = strand(r, u0, side);
                    s.ui = ui;
                    strands.push(s);
                }),
            );
            /* one mesh holds every strand in both arrangements; the vertex shader blends them */
            let nv = 0,
                ni = 0;
            strands.forEach((s) => {
                nv += s.n * CSIDES;
                ni += (s.n - 1) * CSIDES * 6;
            });
            const pos = new Float32Array(nv * 3),
                nor = new Float32Array(nv * 3),
                tp = new Float32Array(nv * 3),
                tn = new Float32Array(nv * 3),
                dl = new Float32Array(nv),
                un = new Float32Array(nv),
                bd = new Float32Array(nv),
                ax3 = new Float32Array(nv * 3),
                upa = new Float32Array(nv),
                idx = new Uint32Array(ni);
            let o = 0,
                io = 0;
            for (const s of strands) {
                const L = flat(s.loose),
                    T = flat(s.tight),
                    fl = rmf(L, s.n),
                    ft = rmf(T, s.n);
                ring(L, fl.T, fl.N, s.n, TL, CSIDES, pos, nor, o);
                ring(T, ft.T, ft.N, s.n, TT, CSIDES, tp, tn, o);
                for (let i = 0; i < s.n; i++)
                    for (let j = 0; j < CSIDES; j++) {
                        const q = 3 * (o + i * CSIDES + j),
                            A = s.axis[i];
                        {
                            /* shade the chromatid as one rounded body; the lumps stay in the outline */ let x =
                                    tp[q] - A.x,
                                y = tp[q + 1] - A.y,
                                z = tp[q + 2] - A.z,
                                l = Math.hypot(x, y, z) || 1;
                            x = 0.3 * tn[q] + (0.7 * x) / l;
                            y = 0.3 * tn[q + 1] + (0.7 * y) / l;
                            z = 0.3 * tn[q + 2] + (0.7 * z) / l;
                            l = Math.hypot(x, y, z) || 1;
                            tn[q] = x / l;
                            tn[q + 1] = y / l;
                            tn[q + 2] = z / l;
                        }
                        ax3[q] = A.x;
                        ax3[q + 1] = A.y;
                        ax3[q + 2] = A.z;
                        dl[o + i * CSIDES + j] = s.delay[i];
                        un[o + i * CSIDES + j] = s.ui;
                        upa[o + i * CSIDES + j] = i / (s.n - 1);
                        bd[o + i * CSIDES + j] = s.band[i];
                    }
                io = tubeIndex(s.n, CSIDES, o, idx, io);
                o += s.n * CSIDES;
            }
            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
            geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
            geo.setAttribute("aT", new THREE.BufferAttribute(tp, 3));
            geo.setAttribute("aTN", new THREE.BufferAttribute(tn, 3));
            geo.setAttribute("aD", new THREE.BufferAttribute(dl, 1));
            geo.setAttribute("aU", new THREE.BufferAttribute(un, 1));
            geo.setAttribute("aB", new THREE.BufferAttribute(bd, 1));
            geo.setAttribute("aA", new THREE.BufferAttribute(ax3, 3));
            geo.setAttribute("aUp", new THREE.BufferAttribute(upa, 1));
            geo.setIndex(new THREE.BufferAttribute(idx, 1));
            geo.boundingSphere = new THREE.Sphere(V(), RN * 1.1);
            this.strands = strands;
            /* each chromosome is a floppy chain of NODES points along its axis (rest = as built) */
            this.rest = this.units.map((u0) =>
                [...Array(NODES)].map((_, k) => {
                    const u = k / (NODES - 1);
                    return V(u0.bend * CH_R * 1.5 * Math.sin(Math.PI * u), (u - 0.5) * u0.len, 0)
                        .applyMatrix4(u0.ax)
                        .add(u0.centre);
                }),
            );
            this.nx = this.rest.map((R) => R.map((p) => p.clone()));
            this.nv = this.rest.map((R) => R.map(() => V()));
            this.np = this.rest.map((R) => R.map((p) => p.clone()));
            this.seg = this.rest.map((R) => R.slice(1).map((p, k) => p.distanceTo(R[k])));
            this.rc = this.rest.map((R) => R.reduce((a, p) => a.add(p), V()).divideScalar(NODES));
            /* start with no chromosomes overlapping (otherwise the first frames shove them apart): slide them apart rigidly, keep them in the nucleus */
            {
                const rN = CH_R * 1.25,
                    lim = RN * 0.95 - rN,
                    n = this.units.length,
                    acc = [...Array(n)].map(() => V()),
                    d = V();
                for (let it = 0; it < 120; it++) {
                    acc.forEach((a) => a.set(0, 0, 0));
                    let any = false;
                    for (let i = 0; i < n; i++)
                        for (let j = i + 1; j < n; j++)
                            for (const a of this.nx[i])
                                for (const b of this.nx[j]) {
                                    d.subVectors(b, a);
                                    const L = d.length();
                                    if (L < 2 * rN && L > 1e-6) {
                                        any = true;
                                        d.multiplyScalar(((2 * rN - L) / L) * 0.5);
                                        acc[i].sub(d);
                                        acc[j].add(d);
                                    }
                                }
                    if (!any) break;
                    for (let i = 0; i < n; i++) {
                        acc[i].multiplyScalar(0.5);
                        this.nx[i].forEach((p) => p.add(acc[i]));
                        let out = 0;
                        this.nx[i].forEach((p) => (out = Math.max(out, p.length() - lim)));
                        if (out > 0) {
                            const cen = this.nx[i]
                                .reduce((a, p) => a.add(p), V())
                                .divideScalar(NODES)
                                .normalize()
                                .multiplyScalar(-out);
                            this.nx[i].forEach((p) => p.add(cen));
                        }
                    }
                }
                this.np = this.nx.map((X) => X.map((p) => p.clone()));
                this.uhome = this.nx.map((X) => X.reduce((a, p) => a.add(p), V()).divideScalar(NODES));
            }
            /* per-unit condensation and opacity: a hovered chromosome loosens a little, a clicked one unwinds */
            this.uc = new Array(8).fill(1);
            this.ucT = new Array(8).fill(1);
            this.uo = new Array(8).fill(1);
            this.uh = new Array(8).fill(0);
            this.uhT = new Array(8).fill(0);
            this.off = [...Array(8)].map(() => V());
            this.ov = [...Array(8)].map(() => V()); /* where each chromosome has been dragged or knocked to */
            const cu = {
                uC: { value: 0 },
                uUC: { value: this.uc },
                uUO: { value: this.uo },
                uOff: { value: this.off },
                uNT: { value: null },
                uUH: { value: this.uh },
                uTime: { value: 0 },
            };
            this.cu = cu;
            this.ntex = new THREE.DataTexture(
                new Float32Array(NODES * 3 * 8 * 4),
                NODES * 3,
                8,
                THREE.RGBAFormat,
                THREE.FloatType,
            );
            this.ntex.needsUpdate = true;
            cu.uNT.value = this.ntex;
            this.writeNodes();
            const mat = enhance(
                new THREE.MeshPhysicalMaterial({
                    color: C(prog.col),
                    roughness: 0.62,
                    clearcoat: 0.1,
                    clearcoatRoughness: 0.6,
                    sheen: 1,
                    sheenRoughness: 0.45,
                    sheenColor: C(prog.col).lerp(C("#ffffff"), 0.6),
                }),
                {
                    rim: "#ffffff",
                    rimS: 0.22,
                    tag: "chrom",
                    vFade: true,
                    vert: (sh) => {
                        Object.assign(sh.uniforms, cu);
                        sh.vertexShader =
                            "attribute vec3 aT,aTN,aA;attribute float aD,aU,aB,aUp;uniform float uC,uUC[8],uUO[8],uUH[8],uTime;uniform vec3 uOff[8];uniform sampler2D uNT;vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}varying float vFade,vBand,vHov;\n" +
                            sh.vertexShader
                                .replace(
                                    "#include <beginnormal_vertex>",
                                    "int ui=int(aU+.5);float eC=smoothstep(0.,1.,uC*uUC[ui]*1.6-aD*.6);/* the condensed chromosome is skinned to its chain: each node carries a position and a rotation, so arms bend and the whole thing turns without smearing */float fu=clamp(aUp,0.,1.)*" +
                                        (NODES - 1) +
                                        ".;int k0=min(int(floor(fu))," +
                                        (NODES - 2) +
                                        ");float ff=fu-float(k0);vec3 c0=texelFetch(uNT,ivec2(k0*3,ui),0).xyz,c1=texelFetch(uNT,ivec2(k0*3+3,ui),0).xyz,r0=texelFetch(uNT,ivec2(k0*3+1,ui),0).xyz,r1=texelFetch(uNT,ivec2(k0*3+4,ui),0).xyz;vec4 q0=texelFetch(uNT,ivec2(k0*3+2,ui),0),q1=texelFetch(uNT,ivec2(k0*3+5,ui),0);if(dot(q0,q1)<0.)q1=-q1;vec4 qq=normalize(mix(q0,q1,ff));vec3 sk=mix(c0,c1,ff)+qrot(qq,aT-mix(r0,r1,ff));vec3 objectNormal=normalize(mix(normal,qrot(qq,aTN),eC));vFade=uUO[ui];vBand=aB*eC;float hv=uUH[ui];vHov=hv*eC;",
                                )
                                .replace("#include <begin_vertex>", "vec3 transformed=mix(position+uOff[ui],sk,eC);");
                    },
                    frag: (sh) => {
                        sh.fragmentShader = sh.fragmentShader
                            .replace("#include <common>", "#include <common>\nvarying float vBand,vHov;")
                            .replace(
                                "#include <color_fragment>",
                                "#include <color_fragment>\ndiffuseColor.rgb*=1.-vBand*.5*(1.-.5*vHov);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.12+.06,vHov);",
                            );
                    },
                },
            );
            this.chrom = new THREE.Mesh(geo, mat);
            g.add(this.chrom);
            this.chromMat = mat;
        }
        /* frame at the front of unit i's chromosome, where the dive goes in: X runs along the strand we follow, -Y points out of the chromosome */
        unitFrame(i) {
            const u0 = this.units[i],
                Rm = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1);
            return new THREE.Matrix4()
                .makeTranslation(u0.centre.x, u0.centre.y, u0.centre.z)
                .multiply(u0.ax)
                .multiply(new THREE.Matrix4().makeTranslation(-285, 300, 315))
                .multiply(Rm);
        }
        /* chain state to the GPU: per node its current position, rest position and rotation (best-fit shape rotation, then bent to the local tangent) */
        writeNodes() {
            const D = this.ntex.image.data,
                t = V(),
                t0 = V(),
                qa = new THREE.Quaternion(),
                n = this.units.length;
            for (let i = 0; i < n; i++) {
                const X = this.nx[i],
                    R = this.rest[i],
                    q = this.uq?.[i] || qa.identity(),
                    o = this.off[i].set(0, 0, 0);
                for (let k = 0; k < NODES; k++) {
                    const a = Math.max(0, k - 1),
                        b = Math.min(NODES - 1, k + 1);
                    t.subVectors(X[b], X[a]).normalize();
                    t0.subVectors(R[b], R[a]).normalize().applyQuaternion(q);
                    const qk = new THREE.Quaternion().setFromUnitVectors(t0, t).multiply(q),
                        j = (i * NODES * 3 + k * 3) * 4;
                    ((this.nq || (this.nq = []))[i] || (this.nq[i] = []))[k] = qk;
                    D[j] = X[k].x;
                    D[j + 1] = X[k].y;
                    D[j + 2] = X[k].z;
                    D[j + 4] = R[k].x;
                    D[j + 5] = R[k].y;
                    D[j + 6] = R[k].z;
                    D[j + 8] = qk.x;
                    D[j + 9] = qk.y;
                    D[j + 10] = qk.z;
                    D[j + 11] = qk.w;
                    o.add(X[k]).sub(R[k]);
                }
                o.divideScalar(NODES);
            }
            this.ntex.needsUpdate = true;
        }
        /* a point on chromosome i in world space: f=0 the centre, f=±1 its two tips */
        /* a point along chromosome i's chain, world space: f=-1..1 tip to tip (beyond 1 extrapolates) */
        unitPt(i, f = 0) {
            const X = this.nx[i],
                t = ((f + 1) / 2) * (NODES - 1),
                k = Math.max(0, Math.min(NODES - 2, Math.floor(t)));
            return X[k]
                .clone()
                .lerp(X[k + 1], t - k)
                .applyMatrix4(this.g.matrixWorld);
        }
        unitPos(i) {
            return this.unitPt(i);
        }
        setOp(a) {
            this.op = a;
            this.chromMat.userData.u.uOp.value = a;
            for (const m of [this.memb, this.nuc]) m.material.opacity = m.material.userData.base * a;
            this.g.visible = a > 0.002;
        }
        update(dt) {
            this.cond += (this.condT - this.cond) * Math.min(1, dt * (this.condT > this.cond ? 1.3 : 2));
            this.cu.uC.value = this.cond;
            for (let k = 0; k < 8; k++) {
                this.uc[k] += (this.ucT[k] - this.uc[k]) * Math.min(1, dt * 2.2);
                this.uh[k] += (this.uhT[k] - this.uh[k]) * Math.min(1, dt * 3);
            }
            this.cu.uTime.value += dt;
        }
    }
    /* the blastocyst: the program cells, pulled together in the middle; RS is the inside of the thin outer cell layer, RZ the clear shell
       (zona pellucida). In a real one the inner cells sit to one side of a fluid cavity, but that looked lopsided on the page. */
    const RS = RC * 3,
        RZ = RC * 3.65;
    /* where the packing settles, in cell radii, so the page opens on it at rest */
    const PACKED = [
        [-1.63, 0.6],
        [-0.59, 1.67],
        [1.09, 1.63],
        [-0.34, -0.31],
        [0.33, 0.41],
        [1.86, 0.13],
        [-1.67, -1.03],
        [-0.22, -1.88],
        [1.17, -1.2],
    ];
    const cells = [];
    /* one cell per task: together they are a few hundred ms of geometry, which would freeze the page */
    for (const [i, p] of programs.entries()) {
        await new Promise((r) => setTimeout(r));
        if (cancelled()) {
            R.dispose();
            return null;
        }
        cells.push(
            new Cell(
                p,
                V(PACKED[i][0] * RC, 0, PACKED[i][1] * RC),
                [...p.key].reduce((a, c) => a + c.charCodeAt(0), 0),
            ),
        );
    }
    const outer = (() => {
        const g = new THREE.Group(),
            mats = [],
            add = (m, o) => {
                m.renderOrder = o;
                mats.push(m.material);
                g.add(m);
                return m;
            },
            N = 24,
            r = rng(4),
            geo = [1, 2, 3].map((k) => wobbleSphere(1, 0.07, k));
        scene.add(g);
        add(new THREE.Mesh(wobbleSphere(RZ, 0.008, 3), shellMat("#a9d3b0", 0.03)), 0);
        const cm = shellMat("#8fc79c", 0.12),
            nm = shellMat("#4f9a63", 0.3);
        for (let i = 0; i < N; i++) {
            const a = (2 * Math.PI * (i + 0.2 * r())) / N,
                th = RC * 0.2,
                R0 = RS + RC * 0.24;
            for (const [k, m, o] of [
                [1, cm, 1],
                [0.42, nm, 1],
            ]) {
                const c = add(new THREE.Mesh(geo[i % 3], m), o);
                c.position.set(R0 * Math.cos(a), 0, R0 * Math.sin(a));
                c.rotation.y = -a;
                c.scale.set(th * (k < 1 ? 0.6 : 1), RC * 0.5 * k, ((Math.PI * R0) / N) * 1.08 * k);
            }
        }
        return {
            g,
            setOp(a) {
                g.visible = a > 0.002;
                for (const m of new Set(mats)) m.opacity = m.userData.base * a;
            },
        };
    })();

    /* ================= the fiber (nm): beads on a string -> DNA freed from the middle nucleosome ================= */
    const NN = 21,
        KC = 10,
        NR = 4.2,
        NTURN = 1.65,
        NPITCH = 2.6,
        BEAD = 26,
        WL = NTURN * 2 * Math.PI * NR,
        WP = 60;
    const basisQ = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
    const wrapPt = (c, q, s) => {
        const f = s * NTURN * 2 * Math.PI;
        return V(NR * Math.cos(f), NR * Math.sin(f), NPITCH * NTURN * (0.5 - s))
            .applyQuaternion(q)
            .add(c);
    };
    const wrapTan = (q, s) => {
        const f = s * NTURN * 2 * Math.PI,
            k = NTURN * 2 * Math.PI;
        return V(-NR * Math.sin(f) * k, NR * Math.cos(f) * k, -NPITCH * NTURN)
            .normalize()
            .applyQuaternion(q);
    };
    const MID_T = wrapTan(new THREE.Quaternion(), 0.5),
        MID_R = V(Math.cos(0.5 * NTURN * 2 * Math.PI), Math.sin(0.5 * NTURN * 2 * Math.PI), 0);
    const Q_REL = basisQ(MID_T, MID_R.clone().negate(), V().crossVectors(MID_T, MID_R.clone().negate())).invert();
    function beadPose(k) {
        const s = k % 2 ? 1 : -1;
        return [
            V(0, 2.5 * s, -1.8 * s),
            qAxis(X1, 0.55 * s)
                .multiply(qAxis(Y1, 0.9 * k))
                .multiply(qAxis(Z1, 0.3 * s)),
        ];
    }
    /* v: 0 every nucleosome wrapped, 1 the middle one's DNA pulled straight and its histones off to the side */
    function nucleosomes(v) {
        const out = [];
        for (let k = 0; k < NN; k++) {
            const [off, q] = beadPose(k),
                c = V((k - KC) * BEAD, 0, 0).add(off);
            if (k !== KC) c.x += ((Math.sign(k - KC) * WL) / 2) * sm(0, 1, v);
            out.push({ c, q, dc: c, dq: q });
        }
        const n = out[KC],
            rr = sm(0, 0.3, v),
            q = new THREE.Quaternion().slerpQuaternions(n.q, Q_REL, rr),
            mr = MID_R.clone().applyQuaternion(q),
            dc = n.c.clone().addScaledVector(mr, -NR * rr);
        const lv = sm(0.35, 1, v),
            cc = dc.clone().add(
                mr
                    .clone()
                    .multiplyScalar(-22)
                    .add(V(0, 0, 7))
                    .multiplyScalar(lv ** 1.5),
            ),
            cq = q.clone().multiply(qAxis(V(1, 0.4, 0.2), 1.4 * lv));
        out[KC] = { c: cc, q: cq, dc, dq: q };
        return out;
    }
    const linePt = (n, s) =>
        n.dc
            .clone()
            .add(MID_R.clone().multiplyScalar(NR).applyQuaternion(n.dq))
            .addScaledVector(X1, (s - 0.5) * WL);
    function fiberPath(v) {
        const nuc = nucleosomes(v),
            pts = [],
            starts = [];
        const peel = (s) => {
            const u = sm(0.12, 0.95, v),
                edge = Math.min(s, 1 - s);
            return sm(0, 1, (u * 0.85 - edge) / 0.3 + 0.35 * u);
        };
        const wrapped = (k) => {
            const n = nuc[k],
                r = [];
            for (let j = 0; j <= WP; j++) {
                const s = j / WP;
                let p = wrapPt(n.dc, n.dq, s);
                if (k === KC && v > 0) p.lerp(linePt(n, s), peel(s));
                r.push(p);
            }
            return r;
        };
        const tanAt = (k, s) =>
            k === KC && v > 0 ? wrapTan(nuc[KC].dq, s).lerp(X1, peel(s)).normalize() : wrapTan(nuc[k].dq, s);
        const W = [];
        for (let k = 0; k < NN; k++) W.push(wrapped(k));
        const t0 = tanAt(0, 0);
        for (let i = 10; i > 0; i--) pts.push(W[0][0].clone().addScaledVector(t0, -1.5 * i));
        for (let k = 0; k < NN; k++) {
            starts.push(pts.length);
            pts.push(...W[k]);
            if (k < NN - 1) {
                const a = W[k][WP],
                    b = W[k + 1][0],
                    ta = tanAt(k, 1),
                    tb = tanAt(k + 1, 0),
                    L = a.distanceTo(b),
                    n = Math.max(4, Math.ceil(L / 0.8)),
                    a1 = a.clone().addScaledVector(ta, L / 3),
                    b1 = b.clone().addScaledVector(tb, -L / 3);
                for (let i = 1; i < n; i++) {
                    const f = i / n,
                        u = 1 - f;
                    pts.push(
                        a
                            .clone()
                            .multiplyScalar(u * u * u)
                            .addScaledVector(a1, 3 * u * u * f)
                            .addScaledVector(b1, 3 * u * f * f)
                            .addScaledVector(b, f * f * f),
                    );
                }
            }
        }
        const last = pts[pts.length - 1],
            t1 = tanAt(NN - 1, 1);
        for (let i = 1; i <= 10; i++) pts.push(last.clone().addScaledVector(t1, 1.5 * i));
        return { pts, starts, nuc };
    }
    /* histone octamer: H3-H4 in the middle, H2A-H2B dimers on the faces; one merged lumpy mesh with vertex colours */
    const HIST = ["#ff8a3d", "#f26a2e", "#ffa652", "#e85d24"],
        OCT = [
            [0, 1.55, 0.95, 2],
            [0, -1.55, 0.95, 3],
            [1.55, 0, -0.95, 2],
            [-1.55, 0, -0.95, 3],
            [1.3, 1.3, 1.45, 0],
            [-1.3, -1.3, 1.45, 1],
            [1.3, -1.3, -1.45, 1],
            [-1.3, 1.3, -1.45, 0],
        ];
    function coreGeo() {
        const parts = OCT.map(([x, y, z, t], j) => {
            const g = new THREE.IcosahedronGeometry(1.78, 3),
                p = g.attributes.position,
                v = V(),
                col = new Float32Array(p.count * 3),
                cc = C(HIST[t]),
                m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(j, 2 * j, 0));
            for (let i = 0; i < p.count; i++) {
                v.fromBufferAttribute(p, i).applyMatrix4(m);
                const n = v.clone().normalize(),
                    b = 0.18 * Math.sin(n.x * 5 + j) * Math.cos(n.y * 4 + 2 * j) + 0.12 * Math.sin(n.z * 7 + 3 * j);
                v.multiplyScalar(1 + b).add(V(x, y, z));
                p.setXYZ(i, v.x, v.y, v.z);
                col[3 * i] = cc.r;
                col[3 * i + 1] = cc.g;
                col[3 * i + 2] = cc.b;
            }
            g.setAttribute("color", new THREE.BufferAttribute(col, 3));
            g.deleteAttribute("uv");
            return g;
        });
        let n = 0;
        parts.forEach((g) => (n += g.attributes.position.count));
        const pos = new Float32Array(n * 3),
            col = new Float32Array(n * 3),
            idx = [];
        let o = 0;
        for (const g of parts) {
            pos.set(g.attributes.position.array, o * 3);
            col.set(g.attributes.color.array, o * 3);
            const c = g.attributes.position.count;
            if (g.index) for (const i of g.index.array) idx.push(i + o);
            else for (let i = 0; i < c; i++) idx.push(i + o);
            o += c;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }
    /* B-DNA: base pairs every 0.34 nm counted from the middle nucleosome, so each one keeps its place as the fiber changes shape */
    const RISE = 0.34,
        TWIST = (2 * Math.PI) / 10.5,
        RH = 1,
        RBB = 0.24,
        GROOVE = 2.4,
        SUB = 2,
        BBS = 5,
        MAXBP = 7000,
        MAXS = MAXBP * SUB + 1;
    const BASEC = [C("#ff3b5c"), C("#ffc21a"), C("#2fd27a"), C("#2f9bff")],
        PAIRI = [1, 0, 3, 2];
    function makeFiber() {
        const root = new THREE.Group();
        const bbMat = enhance(
            new THREE.MeshPhysicalMaterial({
                color: "#6f7ff0",
                roughness: 0.3,
                clearcoat: 0.8,
                clearcoatRoughness: 0.2,
            }),
            { rimS: 0.2, tag: "bb" },
        );
        const strands = [0, 1].map(() => {
            const g = new THREE.BufferGeometry(),
                pos = new Float32Array(MAXS * BBS * 3),
                nor = new Float32Array(MAXS * BBS * 3),
                idx = new Uint32Array((MAXS - 1) * BBS * 6);
            tubeIndex(MAXS, BBS, 0, idx, 0);
            g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
            g.setAttribute("normal", new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
            g.setIndex(new THREE.BufferAttribute(idx, 1));
            const m = new THREE.Mesh(g, bbMat);
            m.frustumCulled = false;
            root.add(m);
            return { g, pos, nor };
        });
        const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
            rungMat = enhance(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 }), {
                rimS: 0.1,
                tag: "rung",
            });
        const rungs = new THREE.InstancedMesh(box, rungMat, MAXBP * 2);
        rungs.frustumCulled = false;
        rungs.setColorAt(0, C("#fff"));
        root.add(rungs);
        const coreMat = enhance(
            new THREE.MeshPhysicalMaterial({
                vertexColors: true,
                roughness: 0.32,
                clearcoat: 0.6,
                sheen: 0.5,
                sheenColor: C("#ffe0c0"),
            }),
            { rimS: 0.25, tag: "core" },
        );
        const cores = new THREE.InstancedMesh(coreGeo(), coreMat, NN);
        cores.frustumCulled = false;
        root.add(cores);
        const mats = [bbMat, rungMat, coreMat];
        const S = {
            root,
            v: -1,
            mats,
            open: new Float32Array(MAXBP),
            OB: MAXBP >> 1,
            dirty: false,
            t: 0,
            hc: null,
            hcT: 0,
        };
        const opAt = (b) => S.open[Math.max(0, Math.min(MAXBP - 1, b + S.OB))];
        const A1 = new Float64Array(MAXS * 3),
            A2 = new Float64Array(MAXS * 3),
            Ps = new Float64Array(MAXS * 3),
            m4 = new THREE.Matrix4(),
            q4 = V(),
            w4 = V(),
            d4 = V(),
            t4 = V(),
            e4 = V();
        S.build = (v) => {
            if (!S.dirty && Math.abs(v - S.v) < 1e-4) return;
            S.v = v;
            S.dirty = false;
            const { pts, starts, nuc } = fiberPath(v);
            nuc.forEach((n, k) => {
                m4.compose(n.c, n.q, V(1, 1, 1));
                cores.setMatrixAt(k, m4);
            });
            cores.instanceMatrix.needsUpdate = true;
            const n = pts.length,
                cum = new Float64Array(n);
            for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + pts[i].distanceTo(pts[i - 1]);
            const L = cum[n - 1],
                sa = cum[starts[KC] + WP / 2];
            let lo = -Math.floor(sa / RISE),
                hi = Math.floor((L - sa) / RISE);
            while (hi - lo + 1 > MAXBP) {
                lo++;
                hi--;
            }
            const nS = (hi - lo) * SUB + 1,
                i0 = -lo * SUB;
            let j = 0;
            for (let i = 0; i < nS; i++) {
                const s = sa + ((lo * SUB + i) * RISE) / SUB;
                while (j < n - 2 && cum[j + 1] < s) j++;
                const f = Math.min(1, Math.max(0, (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j])));
                Ps[3 * i] = pts[j].x + (pts[j + 1].x - pts[j].x) * f;
                Ps[3 * i + 1] = pts[j].y + (pts[j + 1].y - pts[j].y) * f;
                Ps[3 * i + 2] = pts[j].z + (pts[j + 1].z - pts[j].z) * f;
            }
            const { T, N } = rmf(Ps, nS, i0, Z1.clone().applyQuaternion(nuc[KC].dq));
            for (let i = 0; i < nS; i++) {
                const tx = T[3 * i],
                    ty = T[3 * i + 1],
                    tz = T[3 * i + 2],
                    nx = N[3 * i],
                    ny = N[3 * i + 1],
                    nz = N[3 * i + 2],
                    bx = ty * nz - tz * ny,
                    by = tz * nx - tx * nz,
                    bz = tx * ny - ty * nx,
                    bf = (lo * SUB + i) / SUB,
                    th = bf * TWIST,
                    b0 = Math.floor(bf),
                    fo = bf - b0,
                    e = opAt(b0) * (1 - fo) + opAt(b0 + 1) * fo,
                    ee = e * e * (3 - 2 * e),
                    rr = RH * (1 + 1.7 * ee),
                    wb = ee * 0.5 * Math.sin(S.t * 1.3 + bf * 1.7);
                for (const [A, ph] of [
                    [A1, th + wb],
                    [A2, th + GROOVE - wb],
                ]) {
                    const c = Math.cos(ph),
                        s = Math.sin(ph);
                    A[3 * i] = Ps[3 * i] + rr * (nx * c + bx * s);
                    A[3 * i + 1] = Ps[3 * i + 1] + rr * (ny * c + by * s);
                    A[3 * i + 2] = Ps[3 * i + 2] + rr * (nz * c + bz * s);
                }
            }
            for (const [k, A] of [
                [0, A1],
                [1, A2],
            ]) {
                const f = rmf(A, nS);
                /* use the helix axis normal so the tube twists with it */ ring(
                    A,
                    f.T,
                    N,
                    nS,
                    RBB,
                    BBS,
                    strands[k].pos,
                    strands[k].nor,
                    0,
                );
                const g = strands[k].g;
                g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
                g.setDrawRange(0, (nS - 1) * BBS * 6);
            }
            /* rungs: a flat bar from each backbone to the middle, coloured by base */
            let ri = 0;
            const ic = rungs.instanceColor.array;
            for (let b = lo; b <= hi; b++) {
                const i = (b - lo) * SUB,
                    base = (h01(b, 7) * 4) | 0;
                t4.set(T[3 * i], T[3 * i + 1], T[3 * i + 2]);
                for (const [A, code] of [
                    [A1, base],
                    [A2, PAIRI[base]],
                ]) {
                    const ex = A[3 * i],
                        ey = A[3 * i + 1],
                        ez = A[3 * i + 2],
                        mx = (A1[3 * i] + A2[3 * i]) / 2,
                        my = (A1[3 * i + 1] + A2[3 * i + 1]) / 2,
                        mz = (A1[3 * i + 2] + A2[3 * i + 2]) / 2;
                    d4.set(mx - ex, my - ey, mz - ez);
                    const ln = d4.length();
                    d4.divideScalar(ln || 1);
                    w4.crossVectors(t4, d4).normalize();
                    e4.crossVectors(w4, d4);
                    m4.makeBasis(
                        w4.multiplyScalar(0.48),
                        d4.multiplyScalar(Math.min(ln * 0.97, RH * 0.97)),
                        e4.multiplyScalar(0.18),
                    );
                    m4.setPosition(ex, ey, ez);
                    rungs.setMatrixAt(ri, m4);
                    const cc = BASEC[code];
                    ic[3 * ri] = cc.r;
                    ic[3 * ri + 1] = cc.g;
                    ic[3 * ri + 2] = cc.b;
                    ri++;
                }
            }
            rungs.count = ri;
            rungs.instanceMatrix.needsUpdate = true;
            rungs.instanceColor.needsUpdate = true;
        };
        S.setOp = (a) => {
            for (const m of mats) m.userData.u.uOp.value = a;
            root.visible = a > 0.002;
        };
        /* topics: three stretches along the freed DNA */
        S.sleeves = [0, 1, 2].map((i) => {
            const m = new THREE.Mesh(
                new THREE.CylinderGeometry(2.5, 2.5, 1, 40, 1, true).rotateZ(Math.PI / 2),
                new THREE.MeshBasicMaterial({
                    color: "#fff",
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    side: THREE.DoubleSide,
                }),
            );
            root.add(m);
            return m;
        });
        S.topicAt = (i) => {
            const n = nucleosomes(1)[KC];
            return linePt(n, (i + 0.5) / 3);
        };
        S.placeSleeves = (col, hov, on) =>
            S.sleeves.forEach((s, i) => {
                s.position.copy(S.topicAt(i));
                s.scale.set(WL / 3 - 0.8, 1, 1);
                s.material.color.set(col).offsetHSL(i * 0.05 - 0.05, 0, 0);
                const t = on ? (i === hov ? 0.22 : 0.08) : 0;
                s.material.opacity += (t - s.material.opacity) * 0.15;
            });
        return S;
    }

    /* ================= camera: keys of (target, direction to eye, distance); distance on a log scale ================= */
    const pose = { l: V(), d: V(0, -1, 0), u: V(0, 0, 1), r: 1e5 };
    const cr = (a, b, c, d, u) =>
        0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    function sampleKeys(K, T, out) {
        let i = 0;
        while (i < K.length - 2 && K[i + 1].t < T) i++;
        const u = Math.min(1, Math.max(0, (T - K[i].t) / (K[i + 1].t - K[i].t))),
            g = (j) => K[Math.max(0, Math.min(K.length - 1, j))];
        const a = g(i - 1),
            b = g(i),
            c = g(i + 1),
            d = g(i + 2);
        out.l.set(
            cr(a.l.x, b.l.x, c.l.x, d.l.x, u),
            cr(a.l.y, b.l.y, c.l.y, d.l.y, u),
            cr(a.l.z, b.l.z, c.l.z, d.l.z, u),
        );
        out.d
            .set(
                cr(a.d.x, b.d.x, c.d.x, d.d.x, u),
                cr(a.d.y, b.d.y, c.d.y, d.d.y, u),
                cr(a.d.z, b.d.z, c.d.z, d.d.z, u),
            )
            .normalize();
        out.u
            .set(
                cr(a.u.x, b.u.x, c.u.x, d.u.x, u),
                cr(a.u.y, b.u.y, c.u.y, d.u.y, u),
                cr(a.u.z, b.u.z, c.u.z, d.u.z, u),
            )
            .normalize();
        out.r = Math.exp(cr(Math.log(a.r), Math.log(b.r), Math.log(c.r), Math.log(d.r), u));
        return out;
    }
    const snap = () => ({ l: pose.l.clone(), d: pose.d.clone(), u: pose.u.clone(), r: pose.r });
    let sw = 1,
        sh = 1;
    const narrow = () => sw < 700; /* matches the container query in BlastocystHero.svelte */
    function fitDist(hw, hh) {
        const t = Math.tan((cam.fov * Math.PI) / 360),
            asp = sw / sh;
        return Math.max(hh / t, hw / (t * asp));
    }
    function fieldPose() {
        /* the still image in BlastocystHero.svelte is placed by the same numbers */
        const r = fitDist(RZ, RZ) * 1.07;
        return {
            l: V(),
            d: V(0, -1, 0.06).normalize(),
            u: V(0, 0, 1),
            r,
        };
    }
    function nucleusPose(c) {
        const r = fitDist(RN * 1.05, RN * 1.05) * (narrow() ? 1.15 : 1.05),
            l = c.g.position.clone();
        return { l, d: V(0.08, -1, 0.1).normalize(), u: V(0, 0, 1), r };
    }

    /* ================= state ================= */
    let level = 0,
        focus = null,
        unit = 0,
        hov = null,
        hovUnit = -1,
        outUnit = -1 /* asked for from a label */,
        hovTopic = -1,
        trans = null,
        dive = null,
        lastProg = cells[3];
    const fiber = makeFiber();
    let zoom = null; /* {cell, unit, grp: holds the fiber, keys} */
    /* The dive goes chromosome -> histones -> DNA. In between there is really a coiled 30 nm fiber, but at this speed one stage more made the
   zoom a blur, so the chromosome dissolves straight into its beads. The fiber is drawn FS times life size: that leaves the camera less
   ground to cover in the same time, and nothing else is on screen by then to give the size away. */
    const FS = 8,
        CUT = 0.44;
    function buildZoom(c, i) {
        if (zoom) zoom.grp.removeFromParent();
        c.g.updateMatrixWorld(true);
        /* go in where the chromosome is now: its rest frame, carried by the nearest chain node's position and rotation */
        const F = c.unitFrame(i),
            o = V().setFromMatrixPosition(F);
        let k = 0,
            bd = 1e18;
        c.rest[i].forEach((p, j) => {
            const d = p.distanceTo(o);
            if (d < bd) {
                bd = d;
                k = j;
            }
        });
        const q = c.nq?.[i]?.[k] || new THREE.Quaternion(),
            M0 = new THREE.Matrix4()
                .makeTranslation(c.nx[i][k].x, c.nx[i][k].y, c.nx[i][k].z)
                .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
                .multiply(new THREE.Matrix4().makeTranslation(-c.rest[i][k].x, -c.rest[i][k].y, -c.rest[i][k].z))
                .multiply(F);
        const grp = new THREE.Group();
        grp.matrixAutoUpdate = false;
        grp.matrix.copy(M0);
        c.g.add(grp);
        fiber.root.scale.setScalar(FS);
        grp.add(fiber.root);
        grp.updateMatrixWorld(true);
        const M = grp.matrixWorld,
            Mr = new THREE.Matrix3().setFromMatrix4(M),
            U = Z1.clone().applyMatrix3(Mr).normalize(),
            WZ = V(0, 0, 1);
        /* on a tall screen the view turns as it goes in, so the DNA runs down the length of it */
        const tall = sh > sw * 1.2,
            X = V(-1, 0, 0).applyMatrix3(Mr).normalize();
        const L = (t, l, d, r) => ({
            t,
            l: l.clone().applyMatrix4(M),
            d: d.clone().normalize().applyMatrix3(Mr).normalize(),
            u: WZ.clone()
                .lerp(U, sm(0.08, 0.4, t))
                .lerp(X, tall ? sm(0.4, 0.95, t) : 0)
                .normalize(),
            r,
        });
        /* about the same zoom factor per unit of time all the way down */
        const keys = [
            null,
            L(0.22, V(120, 150, -150), V(0.2, -1, 0.14), 6000),
            L(0.42, V(0, 0, 0), V(0.3, -1, 0.3), 300 * FS),
            L(0.64, V(0, 0, 0), V(0.1, -1, 0.26), 125 * FS),
            L(0.84, V(0, -1, 1.5).multiplyScalar(FS), V(-0.1, -1, 0.22), 66 * FS),
            L(
                1,
                V(0, -2.5, 1.8).multiplyScalar(FS),
                V(-0.12, -1, 0.28),
                (tall ? 104 : 74 * Math.max(1, 1 / cam.aspect)) * FS,
            ),
        ];
        zoom = { cell: c, unit: i, grp, keys, tall };
        return zoom;
    }
    function applyDive(T) {
        const c = zoom.cell,
            i = zoom.unit,
            near = T < CUT;
        for (let k = 0; k < 8; k++) {
            c.ucT[k] = c.uc[k] = 1;
            c.uo[k] = 1 - (k === i ? sm(0.3, CUT, T) : sm(0.05, 0.2, T));
        }
        c.cu.uC.value = 1;
        c.chrom.visible = c.memb.visible = c.nuc.visible = near;
        const others = 1 - sm(0.1, 0.3, T);
        c.memb.material.opacity = c.memb.material.userData.base * (1 - 0.65 * sm(0, 0.1, T)) * others;
        c.nuc.material.opacity = c.nuc.material.userData.base * others;
        for (const o of cells) if (o !== c) o.setOp(REST * others);
        outer.setOp(REST * others);
        const fo = sm(0.3, CUT, T);
        fiber.setOp(fo);
        if (fo > 0) fiber.build(sm(0.5, 0.97, T));
    }
    const SCALE = (T) =>
        T < 0.37
            ? ["Chromosome", "one unit"]
            : T < 0.7
              ? ["Nucleosomes", "DNA wrapped around histones"]
              : ["DNA", "the double helix"];
    /* ================= transitions ================= */
    function tween(B, dur, done) {
        trans = { type: "tween", A: snap(), B, t: 0, dur: reduce ? 0.01 : dur, done };
    }
    const REST = 0.3; /* opacity of everything around the cell we are in */
    function goNucleus(c) {
        if (trans) return;
        focus = c;
        lastProg = c;
        cells.forEach((o) => (o.condT = o === c ? 1 : 0));
        tween(nucleusPose(c), 2.6, () => {
            level = 1;
            settle();
            ui();
        });
        trans.step = (e) => {
            const a = 1 - (1 - REST) * sm(0.2, 0.8, e);
            for (const o of cells) if (o !== c) o.setOp(a);
            outer.setOp(a);
        };
        ui(); // after the tween is set, so it reports busy
    }
    /* the page may give the scene more room first (full screen on touch screens), and the flight has to be planned for that size */
    let opening = false;
    async function openCell(c) {
        if (trans || opening) return;
        opening = true;
        await beforeOpen?.();
        opening = false;
        if (level === 0) goNucleus(c);
    }
    function goField() {
        if (trans) return;
        cells.forEach((o) => (o.condT = 0));
        const c = focus;
        tween(fieldPose(), 2.4, () => {
            level = 0;
            focus = null;
            settle();
            ui();
        });
        level = 0;
        ui();
        trans.step = (e) => {
            const a = REST + (1 - REST) * sm(0, 0.7, e);
            for (const o of cells) o.setOp(o === c ? 1 : a);
            outer.setOp(a);
        };
    }
    function goDive(i) {
        if (trans) return;
        unit = i;
        const z = buildZoom(focus, i);
        z.keys[0] = { t: 0, ...snap() };
        dive = { T: 0, dir: 1 };
        trans = { type: "dive" };
        level = 1.5;
        shownScale = "";
        ui();
    }
    function goUndive() {
        if (trans) return;
        fiber.open.fill(0);
        fiber.dirty = true;
        dive = { T: 1, dir: -1 };
        trans = { type: "dive" };
        level = 1.5;
        shownScale = "";
        ui();
    }

    /* ================= labels ================= */
    const lab = labelBox;
    const pv = V();
    const scr = (v) => {
        pv.copy(v).project(cam);
        return [((pv.x + 1) / 2) * sw, ((1 - pv.y) / 2) * sh, pv.z < 1];
    };
    function labels() {
        const items = [];
        if (level === 0 && !trans)
            cells.forEach((c) =>
                items.push({
                    key: "c" + c.p.key,
                    text: c.p.name,
                    at: c.g.position
                        .clone()
                        .add(c.inner || V())
                        .add(V(0, 0, -RC * 0.45)),
                    col: c.p.col,
                    on: c === hov,
                    click: () => openCell(c),
                    enter: () => {
                        hov = c;
                        lastProg = c;
                        ui();
                    },
                }),
            );
        if (level === 1 && !trans)
            focus.units.forEach((u0, i) =>
                items.push({
                    key: "u" + i,
                    text: focus.p.units[i].name,
                    at: (() => {
                        /* just past whichever tip of this chromosome is lower on screen */ const a = focus.unitPt(
                                i,
                                1.1,
                            ),
                            b = focus.unitPt(i, -1.1);
                        return scr(a)[1] > scr(b)[1] ? a : b;
                    })(),
                    col: focus.p.col,
                    on: i === hovUnit,
                    click: () => goDive(i),
                    enter: () => {
                        outUnit = i;
                    },
                }),
            );
        if (level === 2 && !trans)
            focus.p.units[unit].topics.forEach((t, i) =>
                items.push({
                    key: "t" + i,
                    text: t,
                    at: fiber
                        .topicAt(i)
                        /* side by side they would collide on a phone, so the middle one goes under the strand */
                        .add(V(0, 0, zoom.tall ? -4 : narrow() && i % 2 ? -5.4 : 4.2))
                        .applyMatrix4(fiber.root.matrixWorld),
                    col: focus.p.col,
                    on: i === hovTopic,
                    beside: zoom.tall /* ends at the strand instead of being centred on it */,
                }),
            );
        const have = new Map([...lab.children].map((e) => [e.dataset.key, e]));
        for (const it of items) {
            let el = have.get(it.key);
            have.delete(it.key);
            if (!el) {
                el = document.createElement(it.click ? "button" : "span");
                el.className = "lb";
                if (it.click) el.type = "button";
                el.dataset.key = it.key;
                el.textContent = it.text;
                if (it.click) {
                    el.onclick = it.click;
                    el.onmouseenter = el.onfocus = it.enter;
                    el.onmouseleave = el.onblur = () => {
                        if (level === 0) hov = null;
                        outUnit = -1;
                    };
                }
                lab.append(el);
                el.half = el.offsetWidth / 2;
            }
            el.style.setProperty("--g", it.col);
            el.classList.toggle("on", !!it.on);
            const [x, y, vis] = scr(it.at);
            el.style.visibility = vis ? "" : "hidden";
            /* a long name near the edge stays whole */
            const x1 = Math.min(Math.max(it.beside ? x - el.half : x, el.half), sw - el.half);
            el.style.transform = `translate(${x1}px,${y}px) translateX(-50%)`;
        }
        for (const el of have.values()) el.remove();
    }
    function ui() {
        const c = focus || hov || lastProg,
            n = c.p.units.length;
        const scale =
            level === 0
                ? ["", ""]
                : level === 1 || dive?.dir < 0
                  ? ["Nucleus", `${n} chromosomes, one per unit`]
                  : ["DNA", "the double helix"];
        onState({
            level: level === 1.5 ? (dive.dir > 0 ? 2 : 1) : level,
            busy: !!trans,
            program: cells.indexOf(c),
            unit,
            scale: level === 1.5 ? SCALE(0.5 * dive.T + 0.25 * (1 - Math.cos(Math.PI * dive.T))) : scale,
        });
    }

    /* ================= pointer ================= */
    const ray = new THREE.Raycaster(),
        ptr = new THREE.Vector2(),
        st = { in: false, x: 0, y: 0, down: null, touch: false };
    const setPtr = (e) => {
        const r = canvas.getBoundingClientRect();
        st.x = e.clientX - r.left;
        st.y = e.clientY - r.top;
        ptr.set((st.x / sw) * 2 - 1, -(st.y / sh) * 2 + 1);
    };
    /* a fingertip is about this many pixels across its middle, whatever the zoom */
    const FINGER = 22;
    const worldPx = () => (2 * pose.r * Math.tan((cam.fov * Math.PI) / 360)) / sh;
    /* on a touch screen the names let touches through to the canvas (see BlastocystHero.svelte), so find the one under the finger */
    function pickLabel() {
        if (!st.touch) return null;
        const r = canvas.getBoundingClientRect();
        for (const el of lab.children) {
            const b = el.getBoundingClientRect();
            if (
                el.style.visibility !== "hidden" &&
                Math.abs(st.x + r.left - (b.left + b.right) / 2) < b.width / 2 &&
                Math.abs(st.y + r.top - (b.top + b.bottom) / 2) < b.height / 2
            )
                return el.dataset.key;
        }
        return null;
    }
    function pick() {
        ray.setFromCamera(ptr, cam);
        const named = pickLabel();
        if (level === 0) {
            const c =
                cells.find((c) => "c" + c.p.key === named) ||
                ray.intersectObjects(cells.map((c) => c.memb))[0]?.object.userData.cell;
            return c ? { cell: c, tip: c.p.name } : null;
        }
        if (level === 1) {
            const M = focus.g.matrixWorld;
            let best = -1,
                bd = Math.max(CH_R * 2.4, st.touch ? FINGER * worldPx() : 0) ** 2,
                bk = 0;
            if (named) bd = Infinity;
            focus.units.forEach((u0, i) => {
                if (named && named !== "u" + i) return;
                const X = focus.nx[i];
                for (let k = 0; k < NODES - 1; k++) {
                    const a = X[k].clone().applyMatrix4(M),
                        b = X[k + 1].clone().applyMatrix4(M),
                        d = ray.ray.distanceSqToSegment(a, b);
                    if (d < bd) {
                        bd = d;
                        best = i;
                        bk = ray.ray.distanceSqToPoint(a) < ray.ray.distanceSqToPoint(b) ? k : k + 1;
                    }
                }
            });
            return best < 0 ? null : { unit: best, node: bk, tip: focus.p.units[best].name };
        }
        if (level === 2) {
            /* closest approach between the ray and the freed DNA */ const M = fiber.root.matrixWorld,
                inv = M.clone().invert(),
                o = ray.ray.origin.clone().applyMatrix4(inv),
                d = ray.ray.direction.clone().transformDirection(inv),
                a = fiber.topicAt(0),
                b = fiber.topicAt(2),
                ax = b.clone().sub(a).normalize();
            const w = o.clone().sub(a),
                bb = d.dot(ax),
                den = 1 - bb * bb;
            if (den < 1e-6) return null;
            const tc = (w.dot(ax) - bb * w.dot(d)) / den,
                sc = (bb * w.dot(ax) - w.dot(d)) / den,
                p = o.clone().addScaledVector(d, sc),
                q = a.clone().addScaledVector(ax, tc);
            if (p.distanceTo(q) > Math.max(3.5, st.touch ? (FINGER * worldPx()) / FS : 0)) return null;
            const span = a.distanceTo(b) + WL / 3,
                u = (tc + WL / 6) / span;
            if (u < 0 || u > 1) return null;
            const i = Math.min(2, Math.floor(u * 3)),
                bpi = Math.round((tc - WL / 3) / RISE);
            return { topic: i, bp: bpi, tip: focus.p.units[unit].topics[i] };
        }
        return null;
    }
    canvas.addEventListener("pointermove", (e) => {
        setPtr(e);
        st.touch = e.pointerType === "touch";
        st.in = true;
        if (drag) dragMove();
    });
    canvas.addEventListener("pointerleave", () => {
        st.in = false;
    });
    canvas.addEventListener("pointerdown", (e) => {
        setPtr(e);
        st.touch = e.pointerType === "touch";
        st.in = true;
        st.down = { x: e.clientX, y: e.clientY, px: st.x, py: st.y, slop: st.touch ? 12 : 6 }; /* fingers wobble */
        if (!trans) dragStart(e);
    });
    canvas.addEventListener("pointerup", (e) => {
        const d = st.down;
        st.down = null;
        const was = drag;
        drag = null;
        if (was) canvas.releasePointerCapture?.(e.pointerId);
        if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > d.slop || trans) return;
        setPtr(e);
        const i = pick();
        if (!i) return;
        if (i.cell) openCell(i.cell);
        else if (i.unit != null) goDive(i.unit);
    });

    /* a finger that lands on a cell, a chromosome or the DNA moves that, not the page; one that lands anywhere else scrolls the page
       (touch-action: pan-y), and two fingers still zoom it */
    canvas.addEventListener(
        "touchstart",
        (e) => {
            if (e.touches.length > 1 || trans) return;
            st.touch = true;
            setPtr(e.touches[0]);
            if (pick() && e.cancelable) e.preventDefault();
        },
        { passive: false },
    );
    /* the browser took the gesture over to scroll, so let go */
    canvas.addEventListener("pointercancel", () => {
        st.down = null;
        drag = null;
        st.in = false;
    });

    /* ================= drag and bounce: cells in the field, chromosomes inside the nucleus ================= */
    let drag = null;
    const plane = new THREE.Plane(),
        hitP = V();
    /* cells are soft: where a cell presses on a neighbour or an edge of the view, its membrane flattens against that contact;
   the inside (nucleus, chromatin) is untouched. Cells never pass through each other. */
    cells.forEach((c) => {
        c.vel = V();
        c.home = c.g.position.clone();
        c.cd = new Float32Array(NCT);
        c.cdv = new Float32Array(NCT);
        c.ctT = [...Array(NCT)].map(() => ({ n: V(), d: 0 }));
    });
    const qi = new THREE.Quaternion();
    function squish(dt) {
        for (const c of cells) {
            qi.copy(c.g.quaternion).invert();
            let sum = 0;
            for (let k = 0; k < NCT; k++) {
                const T =
                    c.ctT[
                        k
                    ]; /* depth springs toward the contact, overshoots a little when released (a wobble), but never shows less than the real contact */
                c.cdv[k] += (260 * (T.d - c.cd[k]) - 11 * c.cdv[k]) * dt;
                c.cd[k] += c.cdv[k] * dt;
                const d = Math.min(RC * 0.6, Math.max(T.d, c.cd[k], 0));
                const n = T.n.lengthSq() > 0 ? T.n.clone().applyQuaternion(qi) : V(1, 0, 0);
                c.ct.uCt.value[k].set(n.x, n.y, n.z, d);
                sum += d;
                T.d = 0;
            }
            c.ct.uBul.value = Math.min(0.2, (0.3 * sum) / RC);
            /* the soft inside shifts away from whatever is pressing on the cell */ const io = V();
            for (let k = 0; k < NCT; k++) {
                const u = c.ct.uCt.value[k];
                io.x -= u.x * u.w;
                io.y -= u.y * u.w;
                io.z -= u.z * u.w;
            }
            if (level !== 0) io.set(0, 0, 0);
            io.multiplyScalar(0.15);
            c.inner = (c.inner || V()).lerp(io, Math.min(1, dt * 6));
            c.nuc.position.copy(c.inner);
            c.chrom.position.copy(c.inner);
        }
    }
    function contact(c, k, nx, nz, d, vn = 0) {
        const T = c.ctT[k];
        T.n.set(nx, 0, nz);
        T.d = Math.max(T.d, d);
        /* a hard hit squashes further for a moment (it springs back through the wobble) */ if (vn > 0)
            c.cdv[k] = Math.max(c.cdv[k], Math.min(vn * 1.4, RC * 6));
    }
    /* small steps, so a fast throw or drag can never jump a cell past another one */
    function stepCells(dt) {
        let mx = 0;
        for (const c of cells) mx = Math.max(mx, Math.hypot(c.vel.x, c.vel.z));
        if (drag?.cell) mx = Math.max(mx, RC * 14);
        const n = Math.min(12, Math.max(1, Math.ceil((mx * dt) / (RC * 0.25))));
        for (let s = 0; s < n; s++) stepCells1(dt / n);
    }
    function stepCells1(dt) {
        const held = drag?.cell && drag.moved ? drag.cell : null,
            R = RC * 1.02,
            K = 40,
            PULL = 20,
            limW = 0.4 * R,
            limC = 0.8 * R;
        const wt = (c) =>
            c === held
                ? 0.15
                : 1; /* the held cell can still be pushed back, so it can't drive another cell through the shell or a third cell */
        for (const c of cells) {
            const p = c.g.position;
            if (c === held) {
                c.vel.subVectors(drag.target, p).multiplyScalar(12);
                c.vel.y = 0;
                const v = Math.hypot(c.vel.x, c.vel.z);
                if (v > RC * 14) c.vel.multiplyScalar((RC * 14) / v);
            } else {
                /* cells stick together: each is drawn to the middle of the mass, so a cell pulled away slides back in */ c.vel.x -=
                    p.x * PULL * dt;
                c.vel.z -= p.z * PULL * dt;
                c.vel.multiplyScalar(Math.exp(-3 * dt));
                c.vel.y = (c.home.y - p.y) * 1.5;
            }
            p.addScaledVector(c.vel, dt);
            c.g.rotation.y += ((c.vel.x * dt) / RC) * 0.2;
        }
        /* springy contacts (velocity), soft until they reach their limit */
        for (const c of cells) {
            if (c === held) continue;
            const p = c.g.position,
                D = Math.hypot(p.x, p.z),
                ov = D + R - RS;
            if (ov > 0 && D > 1) {
                const nx = p.x / D,
                    nz = p.z / D,
                    f = K * ov * dt;
                c.vel.x -= nx * f;
                c.vel.z -= nz * f;
            }
        }
        for (let i = 0; i < cells.length; i++)
            for (let j = i + 1; j < cells.length; j++) {
                const A = cells[i],
                    B = cells[j],
                    pa = A.g.position,
                    pb = B.g.position,
                    dx = pb.x - pa.x,
                    dz = pb.z - pa.z,
                    L = Math.hypot(dx, dz),
                    ov = 2 * R - L;
                if (ov <= 0 || L < 1e-6) continue;
                const nx = dx / L,
                    nz = dz / L,
                    wa = A === held ? 0 : 1,
                    wb = B === held ? 0 : 1;
                if (!(wa + wb)) continue;
                const vn = (B.vel.x - A.vel.x) * nx + (B.vel.z - A.vel.z) * nz,
                    F = (K * ov - (vn < 0 ? 5 * vn : 0)) * dt,
                    s = 2 / (wa + wb);
                A.vel.x -= nx * F * wa * s;
                A.vel.z -= nz * F * wa * s;
                B.vel.x += nx * F * wb * s;
                B.vel.z += nz * F * wb * s;
            }
        /* hard limits, solved together: the shell is immovable, cells share corrections by weight, repeated until they agree */
        for (let it = 0; it < 8; it++) {
            for (const c of cells) {
                const p = c.g.position,
                    D = Math.hypot(p.x, p.z),
                    ov = D + R - RS;
                if (ov > limW) {
                    const nx = p.x / D,
                        nz = p.z / D;
                    p.x -= nx * (ov - limW);
                    p.z -= nz * (ov - limW);
                    const v = c.vel.x * nx + c.vel.z * nz;
                    if (v > 0) {
                        c.vel.x -= nx * v;
                        c.vel.z -= nz * v;
                    }
                }
            }
            for (let i = 0; i < cells.length; i++)
                for (let j = i + 1; j < cells.length; j++) {
                    const A = cells[i],
                        B = cells[j],
                        pa = A.g.position,
                        pb = B.g.position,
                        dx = pb.x - pa.x,
                        dz = pb.z - pa.z,
                        L = Math.hypot(dx, dz),
                        ov = 2 * R - L;
                    if (ov <= limC || L < 1e-6) continue;
                    const nx = dx / L,
                        nz = dz / L,
                        wa = wt(A),
                        wb = wt(B),
                        e = (ov - limC) / (wa + wb);
                    pa.x -= nx * e * wa;
                    pa.z -= nz * e * wa;
                    pb.x += nx * e * wb;
                    pb.z += nz * e * wb;
                    const vn = (B.vel.x - A.vel.x) * nx + (B.vel.z - A.vel.z) * nz;
                    if (vn < 0) {
                        const J = vn / (wa + wb);
                        A.vel.x += nx * J * wa;
                        A.vel.z += nz * J * wa;
                        B.vel.x -= nx * J * wb;
                        B.vel.z -= nz * J * wb;
                    }
                }
        }
        showContacts(1);
    }
    /* what each membrane shows: flattened by its share of every contact (also while we are inside a cell and nothing moves: hit=0) */
    function showContacts(hit) {
        const R = RC * 1.02;
        for (let i = 0; i < cells.length; i++)
            for (let j = i + 1; j < cells.length; j++) {
                const A = cells[i],
                    B = cells[j],
                    pa = A.g.position,
                    pb = B.g.position,
                    dx = pb.x - pa.x,
                    dz = pb.z - pa.z,
                    L = Math.hypot(dx, dz),
                    ov = 2 * R - L;
                if (ov <= 0 || L < 1e-6) continue;
                const nx = dx / L,
                    nz = dz / L,
                    vn = hit * Math.max(0, -((B.vel.x - A.vel.x) * nx + (B.vel.z - A.vel.z) * nz)),
                    d = Math.min(ov, 0.8 * R) / 2;
                contact(A, j, nx, nz, d, vn);
                contact(B, i, -nx, -nz, d, vn);
            }
        for (const c of cells) {
            const p = c.g.position,
                D = Math.hypot(p.x, p.z),
                ov = D + R - RS;
            if (ov > 0 && D > 1)
                contact(
                    c,
                    9,
                    p.x / D,
                    p.z / D,
                    Math.min(ov, 0.4 * R),
                    hit * Math.max(0, (c.vel.x * p.x + c.vel.z * p.z) / D),
                );
        }
    }
    for (let i = 0; i < 90; i++) stepCells1(1 / 60);
    cells.forEach((c) => {
        c.vel.set(0, 0, 0);
        c.cdv.fill(0);
        c.ctT.forEach((T, k) => (c.cd[k] = T.d));
    });
    function planeHit() {
        ray.setFromCamera(ptr, cam);
        return ray.ray.intersectPlane(plane, hitP);
    }
    function dragStart(e) {
        const i = pick();
        if (!i) return;
        let p;
        if (i.cell) {
            p = i.cell.g.position.clone();
            drag = { cell: i.cell };
        } else if (i.unit != null) {
            p = focus.nx[i.unit][i.node].clone().applyMatrix4(focus.g.matrixWorld);
            drag = { unit: i.unit, node: i.node };
        } else return;
        plane.setFromNormalAndCoplanarPoint(V().subVectors(cam.position, p).normalize(), p);
        if (!planeHit()) {
            drag = null;
            return;
        }
        drag.grab = hitP.clone().sub(p);
        drag.target = p.clone();
        drag.moved = false;
        canvas.setPointerCapture?.(e.pointerId);
    }
    function dragMove() {
        if (!planeHit()) return;
        drag.target.copy(hitP).sub(drag.grab);
        if (st.down && Math.hypot(st.x - st.down.px, st.y - st.down.py) > st.down.slop) drag.moved = true;
    }
    /* chromosomes: floppy chains (position-based dynamics). Arms keep their length, bend easily, slowly remember their shape,
   and collide node-to-node with every other chromosome (and with their own arms) inside the nucleus. */
    function stepUnits(c, dt) {
        if (!(dt > 1e-4)) return;
        const n = c.units.length,
            Wi = c.g.matrixWorld.clone().invert(),
            hu = drag?.unit != null && drag.moved ? drag.unit : -1,
            hk = drag?.node,
            rN = CH_R * 1.25,
            sub = 3,
            h = Math.min(dt, 0.033) / sub,
            lim = RN * 0.95 - rN;
        const w = (i, k) => (i === hu && k === hk ? 0 : 1),
            tgt = hu >= 0 ? drag.target.clone().applyMatrix4(Wi) : null,
            d = V(),
            cen = V(),
            VMAX = RN * 1.6,
            CC = c.cc || (c.cc = c.rest.map((R) => R.map(() => V())));
        if (tgt && tgt.length() > lim) tgt.setLength(lim); /* the pointer can leave the nucleus, the chromosome can't */
        for (let s = 0; s < sub; s++) {
            for (let i = 0; i < n; i++) {
                const X = c.nx[i],
                    Vv = c.nv[i],
                    P = c.np[i],
                    R = c.rest[i];
                cen.set(0, 0, 0);
                X.forEach((p) => cen.add(p));
                cen.divideScalar(NODES);
                /* shape matching: the best-fit rotation of the rest shape onto the current one (warm-started quaternion iteration), so the arms
      spring back into shape but nothing remembers which way the chromosome pointed (that is what made it chase itself round in circles) */
                const q = (c.uq || (c.uq = c.rest.map(() => new THREE.Quaternion())))[i],
                    om = V(),
                    ra = V(),
                    xa = V();
                for (let it = 0; it < 3; it++) {
                    om.set(0, 0, 0);
                    let den = 0;
                    for (let k = 0; k < NODES; k++) {
                        ra.subVectors(R[k], c.rc[i]).applyQuaternion(q);
                        xa.subVectors(X[k], cen);
                        om.add(V().crossVectors(ra, xa));
                        den += ra.dot(xa);
                    }
                    om.divideScalar(Math.abs(den) + 1e-9);
                    const w = om.length();
                    if (w < 1e-7) break;
                    q.premultiply(new THREE.Quaternion().setFromAxisAngle(om.divideScalar(w), w)).normalize();
                }
                for (let k = 0; k < NODES; k++) {
                    P[k].copy(X[k]);
                    Vv[k].multiplyScalar(Math.exp(-3.2 * h));
                    /* weak shape memory (floppy) and a weaker pull back toward where it started */
                    Vv[k]
                        .addScaledVector(d.subVectors(R[k], c.rc[i]).applyQuaternion(q).add(cen).sub(X[k]), 1.4 * h)
                        .addScaledVector(d.subVectors(c.uhome[i], cen), 0.12 * h);
                    X[k].addScaledVector(Vv[k], h);
                }
            }
            CC.forEach((a) => a.forEach((v) => v.set(0, 0, 0)));
            if (tgt)
                c.nx[hu][hk].lerp(
                    tgt,
                    0.25,
                ); /* the grabbed point follows the pointer smoothly instead of jumping to it */
            for (let it = 0; it < 4; it++) {
                for (let i = 0; i < n; i++) {
                    const X = c.nx[i],
                        L0 = c.seg[i];
                    for (let k = 0; k < NODES - 1; k++) {
                        const wa = w(i, k),
                            wb = w(i, k + 1);
                        if (!(wa + wb)) continue;
                        d.subVectors(X[k + 1], X[k]);
                        const l = d.length() || 1,
                            e = (l - L0[k]) / l / (wa + wb);
                        X[k].addScaledVector(d, e * wa);
                        X[k + 1].addScaledVector(d, -e * wb);
                    }
                }
                for (let i = 0; i < n; i++)
                    for (let j = i; j < n; j++) {
                        const A = c.nx[i],
                            B = c.nx[j];
                        for (let k = 0; k < NODES; k++)
                            for (let l = i === j ? k + 3 : 0; l < NODES; l++) {
                                d.subVectors(B[l], A[k]);
                                const L = d.length();
                                if (L >= 2 * rN || L < 1e-6) continue;
                                const wa = w(i, k),
                                    wb = w(j, l);
                                if (!(wa + wb)) continue;
                                const e = (2 * rN - L) / L / (wa + wb);
                                A[k].addScaledVector(d, -e * wa);
                                B[l].addScaledVector(d, e * wb);
                                CC[i][k].addScaledVector(d, -e * wa);
                                CC[j][l].addScaledVector(d, e * wb);
                            }
                    }
                for (let i = 0; i < n; i++)
                    c.nx[i].forEach((p, k) => {
                        const L = p.length();
                        if (L > lim) {
                            CC[i][k].addScaledVector(p, (lim - L) / L);
                            p.setLength(lim);
                        }
                    });
            }
            for (let i = 0; i < n; i++)
                for (let k = 0; k < NODES; k++) {
                    /* contacts are inelastic: what a collision or the nucleus wall moved doesn't become speed (that is what made them pump energy and spin) */ const v =
                        c.nv[i][k].subVectors(c.nx[i][k], c.np[i][k]).addScaledVector(CC[i][k], -0.9).divideScalar(h);
                    if (v.length() > VMAX) v.setLength(VMAX);
                }
        }
        c.writeNodes();
    }
    /* ================= resize, loop ================= */
    /* where the camera rests at this level, for the size the canvas has now */
    function settle() {
        const p = level === 0 ? fieldPose() : level === 1 ? nucleusPose(focus) : null;
        if (p) {
            pose.l.copy(p.l);
            pose.d.copy(p.d);
            pose.u.copy(p.u);
            pose.r = p.r;
        }
    }
    function resize() {
        const w = canvas.clientWidth,
            h = canvas.clientHeight;
        if (!w || !h || (w === sw && h === sh)) return; /* setting a size, even the same one, blanks the canvas */
        sw = w;
        sh = h;
        R.setPixelRatio(Math.min(devicePixelRatio, narrow() ? 1.5 : 2));
        R.setSize(sw, sh, false);
        cam.aspect = sw / sh;
        cam.updateProjectionMatrix();
        if (!trans) settle();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const clock = new THREE.Clock();
    let raf = 0,
        shownScale = "";
    function draw() {
        /* apply camera */
        const p = V().copy(pose.l).addScaledVector(pose.d, pose.r);
        cam.position.copy(p);
        cam.up.copy(pose.u);
        cam.near = pose.r * 0.003;
        cam.far = pose.r * 600;
        cam.updateProjectionMatrix();
        cam.lookAt(pose.l);
        R.render(scene, cam);
        labels();
    }
    function loop() {
        const dt = Math.min(clock.getDelta(), 0.05),
            t = clock.elapsedTime;
        /* camera */
        if (trans?.type === "tween") {
            trans.t = Math.min(1, trans.t + dt / trans.dur);
            const e = trans.t * trans.t * trans.t * (trans.t * (trans.t * 6 - 15) + 10);
            sampleKeys(
                [
                    { t: 0, ...trans.A },
                    { t: 1, ...trans.B },
                ],
                e,
                pose,
            );
            trans.step?.(e);
            if (trans.t >= 1) {
                const f = trans.done;
                trans = null;
                f?.();
            }
        } else if (trans?.type === "dive") {
            dive.T = Math.min(1, Math.max(0, dive.T + (dive.dir * dt) / (reduce ? 0.01 : dive.dir > 0 ? 2.6 : 1.6)));
            const T = dive.T,
                Te = 0.5 * T + 0.25 * (1 - Math.cos(Math.PI * T));
            sampleKeys(zoom.keys, Te, pose);
            applyDive(Te);
            const s = SCALE(Te)[0];
            if (s !== shownScale) {
                shownScale = s;
                ui();
            }
            if (dive.dir > 0 && T >= 1) {
                trans = null;
                level = 2;
                ui();
            } else if (dive.dir < 0 && T <= 0) {
                trans = null;
                level = 1;
                fiber.setOp(0);
                focus.chrom.visible = focus.memb.visible = focus.nuc.visible = true;
                focus.uc.fill(1);
                focus.ucT.fill(1);
                focus.uo.fill(1);
                focus.setOp(1);
                cells.forEach((o) => o !== focus && o.setOp(REST));
                outer.setOp(REST);
                ui();
                if (dive.then === "field") {
                    dive.then = null;
                    goField();
                }
            }
        }
        /* hover */
        let info = null;
        if (st.in && !trans) info = pick();
        if (level === 0 && !trans) {
            const hc = info?.cell || (lab.matches(":hover,:focus-within") ? hov : null);
            if (hc !== hov) {
                hov = hc;
                if (hc) {
                    lastProg = hc;
                    ui();
                }
            }
            cells.forEach((c) => (c.condT = c === hov ? 1 : 0));
        }
        if (level === 1 && !trans) {
            hovUnit = info?.unit ?? outUnit;
            focus.units.forEach((_, k) => (focus.uhT[k] = k === hovUnit ? 1 : 0));
        }
        if (level === 2) {
            hovTopic = info?.topic ?? -1;
            if (info?.bp != null) {
                fiber.hc = info.bp;
                fiber.hcT = performance.now();
            }
        }
        if (level === 2 && !trans) {
            /* the DNA unzips around the pointer and closes again behind it */ const live =
                fiber.hc != null && performance.now() - fiber.hcT < 400;
            let moving = false;
            fiber.t = t;
            for (let b = -1500; b <= 1500; b++) {
                const k = b + fiber.OB;
                let tg = 0;
                if (live) {
                    const z = (b - fiber.hc) / 6.5;
                    tg = Math.min(1, 1.9 * Math.exp(-z * z));
                }
                const d = tg - fiber.open[k];
                if (Math.abs(d) > 1e-3) {
                    fiber.open[k] += d * Math.min(1, dt * (d > 0 ? 4 : 1.8));
                    moving = true;
                }
            }
            if (moving) {
                fiber.dirty = true;
                fiber.build(1);
            }
        }
        tip.style.opacity = info?.tip && !st.touch ? 1 : 0; /* a finger would cover it */
        if (info?.tip) {
            tip.textContent = info.tip;
            tip.style.transform = `translate(${Math.min(st.x + 14, sw - tip.offsetWidth - 4)}px,${st.y + 16}px)`;
        }
        if (level === 0 && !trans) stepCells(dt);
        else showContacts(0);
        if (level === 1 && !trans && focus) stepUnits(focus, dt);
        /* cells drift slowly in the field */
        cells.forEach((c, i) => {
            c.update(dt);
            if (level === 0 && !trans && !reduce) c.g.rotation.z += dt * 0.05 * (i % 2 ? 1 : -1);
        });
        squish(dt);

        if (zoom && (level === 2 || trans?.type === "dive"))
            fiber.placeSleeves(focus.p.col, hovTopic, level === 2 && !trans);
        draw();
        raf = requestAnimationFrame(loop);
    }

    resize();
    ui();
    /* compile every shader up front, the fiber's too, so neither the first frame nor the first dive stalls */
    scene.add(fiber.root);
    fiber.build(0);
    cam.position.copy(pose.l).addScaledVector(pose.d, pose.r);
    await R.compileAsync(scene, cam);
    fiber.root.removeFromParent();
    fiber.setOp(0);
    function destroy() {
        cancelAnimationFrame(raf);
        raf = 0;
        ro.disconnect();
        canvas.removeEventListener("webglcontextlost", lost);
        lab.replaceChildren();
        scene.traverse((o) => {
            o.geometry?.dispose();
            for (const m of [o.material].flat()) m?.dispose();
        });
        fiber.root.traverse((o) => {
            o.geometry?.dispose();
            o.material?.dispose();
        });
        cells.forEach((c) => c.ntex.dispose());
        scene.environment.dispose();
        R.dispose();
    }
    function lost(e) {
        e.preventDefault();
        destroy();
        onLost();
    }
    canvas.addEventListener("webglcontextlost", lost);
    if (cancelled()) {
        destroy();
        return null;
    }
    loop();
    cancelAnimationFrame(raf);
    raf = 0; /* one frame now, so there is something to show before setActive */
    return {
        backTo: (l) => {
            if (trans) return;
            if (level === 2) {
                goUndive();
                if (l === 0) dive.then = "field";
            } else if (level === 1 && l === 0) goField();
        },
        fit: () => {
            resize();
            draw();
        },
        setActive: (on) => {
            if (on && !raf) {
                clock.getDelta();
                raf = requestAnimationFrame(loop);
            } else if (!on) {
                cancelAnimationFrame(raf);
                raf = 0;
            }
        },
        destroy,
    };
}
