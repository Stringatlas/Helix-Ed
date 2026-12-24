/**
 * The buzzer's sounds. Most are made in the browser: imitations of familiar
 * joke sounds, not copies of anyone's recording. One with a `recording` plays
 * that file from /static once it has loaded, and `made`, if any, until then.
 * Only add recordings we may publish, and credit them on
 * helix-ed.org/attributions if their licence asks for it.
 *
 * `level` evens out how loud they are; `length` is in seconds.
 */
type Play = (ctx: BaseAudioContext, out: AudioNode, t: number) => void;
type Version = { length: number; level: number };
export type BuzzerSound = {
    name: string;
    made?: Version & { play: Play };
    recording?: Version & { src: string };
};

type Tone = {
    at?: number;
    len: number;
    from: number;
    to?: number;
    type?: OscillatorType;
    gain?: number;
    attack?: number;
    /** Dies away from the start, like something struck, instead of holding. */
    struck?: boolean;
};

function tone(ctx: BaseAudioContext, out: AudioNode, t: number, o: Tone): OscillatorNode {
    const start = t + (o.at ?? 0);
    const end = start + o.len;
    const gain = o.gain ?? 1;
    const attack = o.attack ?? 0.008;
    const osc = ctx.createOscillator();
    osc.type = o.type ?? "sine";
    osc.frequency.setValueAtTime(o.from, start);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, end);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + attack);
    if (o.struck) g.gain.exponentialRampToValueAtTime(0.001, end);
    else {
        g.gain.setValueAtTime(gain, Math.max(start + attack, end - 0.03));
        g.gain.linearRampToValueAtTime(0, end);
    }
    osc.connect(g).connect(out);
    osc.start(start);
    osc.stop(end);
    return osc;
}

/** A burst of hiss: cymbals, skin of a drum, scratches. */
function hiss(ctx: BaseAudioContext, out: AudioNode, t: number, o: { at?: number; len: number; type: BiquadFilterType; freq: number; to?: number; q?: number; gain: number }) {
    const start = t + (o.at ?? 0);
    const end = start + o.len;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * o.len), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const f = filter(ctx, o.type, o.freq, o.q);
    f.frequency.setValueAtTime(o.freq, start);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, end);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(o.gain, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, end);
    source.connect(f).connect(g).connect(out);
    source.start(start);
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
}

/** Overdrive. It also adds higher notes, so deep sounds survive phone speakers. */
function drive(ctx: BaseAudioContext, amount: number): WaveShaperNode {
    const curve = new Float32Array(1025);
    for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh((i / 512 - 1) * amount);
    const w = ctx.createWaveShaper();
    w.curve = curve;
    return w;
}

/** Wobbles a note's pitch by `depth` hertz. */
function wobble(ctx: BaseAudioContext, osc: OscillatorNode, start: number, len: number, rate: number, depth: number, depthEnd = depth) {
    const lfo = ctx.createOscillator();
    const g = ctx.createGain();
    lfo.frequency.value = rate;
    g.gain.setValueAtTime(depth, start);
    g.gain.linearRampToValueAtTime(depthEnd, start + len);
    lfo.connect(g).connect(osc.frequency);
    lfo.start(start);
    lfo.stop(start + len);
}

const airHorn: Play = (ctx, out, t) => {
    const dirt = drive(ctx, 2.2);
    dirt.connect(filter(ctx, "highpass", 320)).connect(filter(ctx, "lowpass", 5200)).connect(out);
    for (const [at, len] of [[0, 0.1], [0.15, 0.1], [0.3, 0.1], [0.45, 0.85]])
        for (const pitch of [466, 470, 587, 698]) {
            const horn = tone(ctx, dirt, t, { at, len, from: pitch, type: "sawtooth", gain: 0.3, attack: 0.012 });
            // The air takes a moment to build up, and sags at the end.
            horn.detune.setValueAtTime(-180, t + at);
            horn.detune.linearRampToValueAtTime(0, t + at + 0.04);
            if (len > 0.5) horn.detune.setValueAtTime(0, t + at + len - 0.12), horn.detune.linearRampToValueAtTime(-250, t + at + len);
        }
};

const sadTrombone: Play = (ctx, out, t) => {
    const notes = [[0, 0.32, 311], [0.38, 0.32, 294], [0.76, 0.32, 277], [1.14, 1.1, 262]];
    for (const [at, len, pitch] of notes) {
        const mute = filter(ctx, "lowpass", 500, 5);
        mute.frequency.setValueAtTime(380, t + at);
        mute.frequency.linearRampToValueAtTime(1700, t + at + 0.12);
        mute.frequency.linearRampToValueAtTime(520, t + at + len);
        mute.connect(out);
        for (const off of [0, 1.2]) {
            const horn = tone(ctx, mute, t, { at, len, from: pitch + off, to: len > 1 ? pitch * 0.94 : pitch * 0.985, type: "sawtooth", gain: 0.4, attack: 0.03 });
            if (len > 1) wobble(ctx, horn, t + at, len, 6, 3, 14);
        }
    }
};

const boom: Play = (ctx, out, t) => {
    const dirt = drive(ctx, 5);
    dirt.connect(filter(ctx, "lowpass", 900)).connect(out);
    tone(ctx, dirt, t, { len: 1.5, from: 150, to: 42, gain: 0.95, attack: 0.003, struck: true });
    tone(ctx, dirt, t, { at: 0.004, len: 0.9, from: 92, to: 60, gain: 0.5, struck: true });
    hiss(ctx, out, t, { len: 0.09, type: "lowpass", freq: 1800, gain: 0.9 });
    hiss(ctx, out, t, { at: 0.02, len: 1.3, type: "lowpass", freq: 420, to: 120, gain: 0.7 });
};

const boing: Play = (ctx, out, t) => {
    const spring = tone(ctx, out, t, { len: 1.1, from: 190, to: 330, type: "triangle", gain: 0.9, attack: 0.004, struck: true });
    wobble(ctx, spring, t, 1.1, 13, 95, 15);
    const metal = tone(ctx, out, t, { len: 0.8, from: 570, to: 990, gain: 0.35, attack: 0.004, struck: true });
    wobble(ctx, metal, t, 0.8, 13, 280, 40);
};

const baDumTss: Play = (ctx, out, t) => {
    for (const [at, pitch] of [[0, 210], [0.17, 140]]) {
        tone(ctx, out, t, { at, len: 0.24, from: pitch, to: pitch * 0.6, type: "triangle", gain: 1, attack: 0.002, struck: true });
        hiss(ctx, out, t, { at, len: 0.09, type: "bandpass", freq: 1600, gain: 0.8 });
    }
    hiss(ctx, out, t, { at: 0.46, len: 1.1, type: "highpass", freq: 5200, gain: 0.75 });
    hiss(ctx, out, t, { at: 0.46, len: 0.18, type: "bandpass", freq: 2600, gain: 0.7 });
    tone(ctx, out, t, { at: 0.46, len: 0.16, from: 95, to: 48, gain: 0.9, attack: 0.002, struck: true });
};

const quack: Play = (ctx, out, t) => {
    for (const [at, len, pitch] of [[0, 0.2, 235], [0.29, 0.15, 225], [0.5, 0.13, 215]]) {
        const mix = ctx.createGain();
        mix.connect(out);
        // Two throat shapes make it nasal; both close as the beak does.
        for (const [freq, end, g] of [[1150, 850, 1], [2500, 1900, 0.6]]) {
            const throat = filter(ctx, "bandpass", freq, 4.5);
            throat.frequency.setValueAtTime(freq, t + at);
            throat.frequency.linearRampToValueAtTime(end, t + at + len);
            const amount = ctx.createGain();
            amount.gain.value = g;
            throat.connect(amount).connect(mix);
            const voice = tone(ctx, throat, t, { at, len, from: pitch, to: pitch * 0.72, type: "sawtooth", gain: 1, attack: 0.012 });
            wobble(ctx, voice, t + at, len, 70, 22);
        }
    }
};

const slideWhistle: Play = (ctx, out, t) => {
    for (const [at, len, from, to] of [[0, 0.42, 620, 1750], [0.46, 0.75, 1750, 380]]) {
        const pipe = tone(ctx, out, t, { at, len, from, to, gain: 0.8, attack: 0.03 });
        wobble(ctx, pipe, t + at, len, 7, 14, 26);
        tone(ctx, out, t, { at, len, from: from * 3, to: to * 3, gain: 0.07, attack: 0.03 });
    }
};

const dunDunDun: Play = (ctx, out, t) => {
    const hall = filter(ctx, "lowpass", 2600);
    hall.connect(out);
    for (const [at, len, root] of [[0, 0.26, 147], [0.32, 0.26, 147], [0.66, 1.4, 104]])
        for (const step of [0.5, 1, 1.189, 1.414, 2])
            for (const off of [-0.8, 0.9]) {
                const horn = tone(ctx, hall, t, { at, len, from: root * step + off, type: "sawtooth", gain: 0.22, attack: 0.015 });
                if (len > 1) wobble(ctx, horn, t + at, len, 5.5, 0.5, 4);
            }
    for (const at of [0, 0.32, 0.66]) hiss(ctx, out, t, { at, len: 0.35, type: "lowpass", freq: 300, gain: 0.9 });
};

const wrongAnswer: Play = (ctx, out, t) => {
    const soft = filter(ctx, "lowpass", 2200);
    soft.connect(out);
    for (const [at, len] of [[0, 0.2], [0.27, 0.65]])
        for (const pitch of [117, 124, 233]) tone(ctx, soft, t, { at, len, from: pitch, type: "square", gain: 0.3, attack: 0.004 });
};

export const buzzerSounds: BuzzerSound[] = [
    { name: "Air horn", made: { length: 1.3, level: 0.1, play: airHorn } },
    { name: "Boom", made: { length: 1.2, level: 0.12, play: boom } },
    { name: "Boing", made: { length: 0.8, level: 0.27, play: boing } },
    { name: "Ba dum tss", made: { length: 1.2, level: 0.27, play: baDumTss } },
    { name: "Quack", made: { length: 0.65, level: 0.6, play: quack } },
    { name: "Slide whistle", made: { length: 1.25, level: 0.1, play: slideWhistle } },
    { name: "Dun dun dunnn", made: { length: 2.1, level: 0.2, play: dunDunDun } },
    { name: "Wrong answer", made: { length: 0.95, level: 0.18, play: wrongAnswer } },
    {
        name: "Sad trombone",
        made: { length: 2.25, level: 0.2, play: sadTrombone },
        // "Sad Trombone" by Joe Lamb, CC BY 3.0, shortened. The credit is on the Attributions page.
        recording: { src: "/sounds/sad-trombone.mp3", length: 3.7, level: 0.1 },
    },
    // These are trimmed from Wikimedia Commons files that are in the public
    // domain or CC0, so they need no credit. The file's name there is given.
    // "American Elk Bugling.ogg", Jim Pisarowicz. Wind noise reduced.
    { name: "Elk, for real", recording: { src: "/sounds/elk.mp3", length: 4, level: 0.22 } },
    // "WWII submarine dive klaxon.ogg", United States Navy
    { name: "Ahooga", recording: { src: "/sounds/ahooga.mp3", length: 1.85, level: 0.18 } },
    // "Sheep bleating.ogg", earthcalling
    { name: "Baa", recording: { src: "/sounds/sheep.mp3", length: 1.65, level: 0.23 } },
    // "Luftrüssel.ogg", Flo Sorg
    { name: "Party horn", recording: { src: "/sounds/party-horn.mp3", length: 1.15, level: 0.22 } },
    // "218318 splicesound referee-whistle-blow-gymnasium.wav", SpliceSound
    { name: "Foul!", recording: { src: "/sounds/referee.mp3", length: 1.4, level: 0.12 } },
];
