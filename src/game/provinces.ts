import data from '../data/provinces.json';
import type { Province } from './types';

export const PROVINCES = data as Province[];
export const PROVINCE_BY_ID: Record<string, Province> = Object.fromEntries(
  PROVINCES.map((p) => [p.id, p]),
);
