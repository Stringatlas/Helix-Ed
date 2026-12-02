// Types for the untyped geometry module karyotype.js (ported from the design).
export interface Gene {
    key: string;
    name: string;
    pos: number; // % down the chromosome
    col: string;
    ink: string; // text-safe version of col on white
    band: string;
    desc: string;
}
export interface Arm {
    title: string;
    tube: [string, string, string];
    band: string;
}
export interface Chromosome {
    num: string;
    title: string;
    locusPre: string;
    H: number;
    cen: number;
    bands: number[][];
    genes: Gene[];
    arm: Arm;
    bandK: number;
}
export interface DNANode { i: number; [k: string]: unknown }
export type DNANodes = DNANode[] & { pt: (f: number, strand: number) => { x: number; y: number; z: number } };

export const CHROMS: Chromosome[];
export const ORDER: { ci: number; g: Gene }[];
export const WORDS: string[];
export function buildDNA(o: {
    cx: number; cy: number; top: number; n: number; s: number; r: number;
    rot: number; tilt?: number; sep?: (i: number) => number; from?: number; to?: number;
}): DNANodes;
export function drawDNA(
    ctx: CanvasRenderingContext2D,
    nodes: DNANodes,
    o: { alpha?: (i: number) => number; glow?: (i: number) => string | null; width?: number }
): void;
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): { W: number; H: number } | null;
export function tipFadeAt(t: number): number;
export function chromosomeSVG(o: {
    W: number; H: number; cy: number; tube: string[]; band: string; bands: number[][];
    bandK?: number; n?: number; glowOnly?: boolean; wc?: number; we?: number;
    genes: { y: number; col: string; on: boolean }[];
}): string;
export function inBiobrawlSeason(d: Date): boolean;
