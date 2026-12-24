// Types for the untyped 3D module scene.js.
import type { Program } from "./content";

export interface HeroState {
    /** 0 the blastocyst, 1 inside a cell's nucleus, 2 down at the DNA. */
    level: 0 | 1 | 2;
    /** The camera is travelling (true) or has arrived. */
    busy: boolean;
    program: number;
    unit: number;
    scale: [title: string, note: string];
}

export interface Blastocyst {
    openProgram(i: number): void;
    openUnit(i: number): void;
    /** To the blastocyst (0) or the nucleus (1). */
    backTo(level: 0 | 1): void;
    /** Light up a chromosome from outside the canvas; -1 for none. */
    hoverUnit(i: number): void;
    /** Stop drawing while off screen. */
    setActive(on: boolean): void;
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
    /** True once the component is gone, so a half-finished build stops. */
    cancelled(): boolean;
}): Promise<Blastocyst | null>;
