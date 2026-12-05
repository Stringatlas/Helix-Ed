// Participating schools shown on the home-page map. x/y are map units (960 x 528).
export type Pin = { n: string; c: string; x: number; y: number; t: boolean; z: number; st: string };
export const MW = 960;
export const MH = 528;
export const HUB = {"x":52.11,"y":244.15};
export const PIN_DATA: Omit<Pin, 'z' | 'st'>[] = [
 {
  "n": "Palo Alto HS",
  "c": "Palo Alto, CA",
  "x": 54.05,
  "y": 252.95,
  "t": true
 },
 {
  "n": "Mission San Jose HS",
  "c": "Fremont, CA",
  "x": 57.76,
  "y": 251.11,
  "t": false
 },
 {
  "n": "Challenger School – Berryessa",
  "c": "San Jose, CA",
  "x": 58.73,
  "y": 253.97,
  "t": false
 },
 {
  "n": "BASIS Independent Silicon Valley",
  "c": "San Jose, CA",
  "x": 58.08,
  "y": 255.2,
  "t": false
 },
 {
  "n": "Lynbrook HS",
  "c": "San Jose, CA",
  "x": 56.47,
  "y": 255.81,
  "t": false
 },
 {
  "n": "BASIS Independent Bellevue",
  "c": "Bellevue, WA",
  "x": 53.41,
  "y": 45.02,
  "t": true
 },
 {
  "n": "Tyee Middle School",
  "c": "Bellevue, WA",
  "x": 54.05,
  "y": 45.43,
  "t": false
 },
 {
  "n": "Evergreen Middle School",
  "c": "Redmond, WA",
  "x": 55.83,
  "y": 43.18,
  "t": true
 },
 {
  "n": "Fossil Ridge HS",
  "c": "Fort Collins, CO",
  "x": 330.43,
  "y": 189.92,
  "t": true
 },
 {
  "n": "Wayzata Central Middle School",
  "c": "Plymouth, MN",
  "x": 516.63,
  "y": 97.62,
  "t": false
 },
 {
  "n": "Harmony School of Innovation – Garland",
  "c": "Garland, TX",
  "x": 465.64,
  "y": 345.66,
  "t": true
 },
 {
  "n": "Dulles HS",
  "c": "Sugar Land, TX",
  "x": 482.1,
  "y": 413.4,
  "t": true
 },
 {
  "n": "Montgomery Blair HS",
  "c": "Silver Spring, MD",
  "x": 782.36,
  "y": 220.61,
  "t": false
 }
];
