"use client";

import { useMemo } from "react";
import { projectState, viewerOf } from "./access";
import { withHeardSections } from "./checks";
import { hearingReport } from "./hearing";
import { useSoko } from "./store";

/** Pages that draw names or quotes should read `records`. National fractions stay on `report`. */
export function useView() {
  const store = useSoko();
  const viewer = viewerOf(store.user);
  const records = useMemo(() => projectState(store.state, viewer), [store.state, viewer]);
  const heard = useMemo(() => withHeardSections(store.state), [store.state]);
  const report = useMemo(() => hearingReport(heard, store.state.gazetteer), [heard, store.state.gazetteer]);
  return { ...store, viewer, records, heard, report };
}
