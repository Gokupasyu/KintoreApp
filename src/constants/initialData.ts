import type { ExerciseMaster, RecordType } from "../types";

type Seed = {
  name: string;
  category: string;
  recordType: RecordType;
};

const SEEDS: Seed[] = [
  { name: "ベンチプレス", category: "胸", recordType: "weight_reps" },
  { name: "スクワット", category: "脚", recordType: "weight_reps" },
  { name: "デッドリフト", category: "背中", recordType: "weight_reps" },
  { name: "ショルダープレス", category: "肩", recordType: "weight_reps" },
  { name: "ラットプルダウン", category: "背中", recordType: "weight_reps" },
  { name: "アームカール", category: "二頭筋", recordType: "weight_reps" },
  { name: "トライセプスプレスダウン", category: "三頭筋", recordType: "weight_reps" },
  { name: "懸垂", category: "背中", recordType: "reps_only" },
  { name: "腕立て伏せ", category: "胸", recordType: "reps_only" },
  { name: "プランク", category: "腹筋", recordType: "duration" }
];

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const createInitialMasters = (): ExerciseMaster[] =>
  SEEDS.map((seed) => ({
    id: createId(),
    name: seed.name,
    category: seed.category,
    recordType: seed.recordType,
    defaultRestSeconds: 120,
    memo: ""
  }));
