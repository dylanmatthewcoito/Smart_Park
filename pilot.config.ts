export type PilotLot = {
  id: string;
  areaHint: string;
  sampleLikelyOpen: number;
};

export const PILOT_LOTS: PilotLot[] = [
  { id: 'A', areaHint: 'East side', sampleLikelyOpen: 4 },
  { id: 'B', areaHint: 'East side', sampleLikelyOpen: 2 },
  { id: 'C', areaHint: 'South side', sampleLikelyOpen: 0 },
  { id: 'D', areaHint: 'South side', sampleLikelyOpen: 5 },
  { id: 'E', areaHint: 'South side', sampleLikelyOpen: 3 },
  { id: 'F', areaHint: 'South side', sampleLikelyOpen: 2 },
  { id: 'G', areaHint: 'West side', sampleLikelyOpen: 4 },
  { id: 'H', areaHint: 'West side', sampleLikelyOpen: 1 },
  { id: 'I', areaHint: 'Northwest side', sampleLikelyOpen: 3 },
  { id: 'K', areaHint: 'North entrance', sampleLikelyOpen: 2 },
];

export const SAMPLE_SEARCHERS = 6;
