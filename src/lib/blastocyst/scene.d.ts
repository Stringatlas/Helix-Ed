// Types for the untyped 3D module scene.js.
import type { Program } from "./content";

export interface HeroState {
    /** 0 the blastocyst, 1 inside a cell's nucleus, 2 down at the DNA. */
    level: 0 | 1 | 2;
    /** The camera is travelling (true) or has arrived. */
    busy: boolean;
    program: number;
    unit: number;
    /** What is on screen, once inside a cell. */
    scale: [title: string, note: string];
}

export interface Blastocyst {
    /** To the blastocyst (0) or the nucleus (1). */
    backTo(level: 0 | 1): void;
    /** Stop drawing while off screen. */
    setActive(on: boolean): void;
    /** The canvas was given a new size: redraw at once, before the browser paints. */
    fit(): void;
    destroy(): void;
}

export function createBlastocyst(o: {
    canvas: HTMLCanvasElement;
    labels: HTMLElement;
    tip: HTMLElement;
    programs: Program[];
    reducedMotion: boolean;
    onState(s: HeroState): void;
    /** The GPU gave up (context lost): show the still image instead. */
    onLost(): void;
    /** A cell was chosen. Make room for it before the camera sets off. */
    beforeOpen?(): Promise<void>;
    /** True once the component is gone, so a half-finished build stops. */
    cancelled(): boolean;
}): Promise<Blastocyst | null>;
