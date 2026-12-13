import type { LifeEvent } from "../types";

/** Generic, labelled scenario knobs. They illustrate a tradeoff; they do not predict it. */
export const LIFE_EVENTS: LifeEvent[] = [
  {
    id: "parent-care",
    label: "A parent needs full-time care",
    detail: "About $3,000/month more in family care costs, for example assisted living.",
    retireAgeDelta: 0,
    expenseDelta: 36000,
    assetDelta: 0,
  },
  {
    id: "early-offer",
    label: "An early retirement offer",
    detail: "Retire two years earlier, with a one-time bridge of $25,000.",
    retireAgeDelta: -2,
    expenseDelta: 0,
    assetDelta: 25000,
  },
  {
    id: "new-child",
    label: "A new child in the family",
    detail: "$1,500/month more in family costs and a $100,000 education goal in 18 years.",
    retireAgeDelta: 1,
    expenseDelta: 18000,
    assetDelta: -10000,
  },
];
