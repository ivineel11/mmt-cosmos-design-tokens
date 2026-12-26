export const HEX: RegExp;
export function parseHex(hex: string): { r: number; g: number; b: number; a: number };
export function luminance(hex: string): number;
export function contrast(a: string, b: string): number;
export function isFullyTransparent(hex: string): boolean;
export function formatRatio(ratio: number): string;
export function composite(fg: string, alpha: number, bg: string): string;
export function backgroundFor(key: string, colors: Record<string, string>): string;
