"use client";

import Link from "next/link";
import { corpusShape } from "@/lib/atlas";
import { useSoko } from "@/lib/store";

export function FloorPulse() {
  const { state } = useSoko();
  const published = state.members.filter((member) => member.published && !member.held).length;
  const speakers = corpusShape(state.sections).speakers;
  const activeAsks = state.requirements.filter((item) => item.status === "active").length;
  return (
    <div className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
      <Link href="/directory" className="card card-lift text-center">
        <span className="eyebrow">Published</span>
        <p className="figure mt-2 tabular-nums">{published}</p>
        <p className="mt-1 text-sm text-sage">businesses on the floor</p>
      </Link>
      <span className="card text-center">
        <span className="eyebrow">Heard</span>
        <p className="figure mt-2 tabular-nums">{speakers}</p>
        <p className="mt-1 text-sm text-sage">speakers in the hearing</p>
      </span>
      <Link href="/signin?next=/market/requirements" className="card card-lift text-center">
        <span className="eyebrow">Live asks</span>
        <p className="figure mt-2 tabular-nums">{activeAsks}</p>
        <p className="mt-1 text-sm text-sage">active requirements</p>
      </Link>
    </div>
  );
}