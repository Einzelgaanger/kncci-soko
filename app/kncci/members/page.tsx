"use client";

import Link from "next/link";
import { useSoko } from "@/lib/store";

export default function MembersPage() {
  const { state } = useSoko();
  const honey = state.members.filter((member) => member.published && member.sector === "honey");
  return (
    <div>
      <h1 className="font-display text-4xl">Members</h1>
      <p className="mt-2 text-sm text-muted">Published honey businesses: {honey.length}</p>
      <ul className="mt-4 divide-y divide-line">
        {state.members.map((member) => (
          <li key={member.id} className="py-2">
            <Link href={`/kncci/members/${member.id}`} className="font-bold">{member.name}</Link>
            <span className="block text-sm text-muted">{member.sector} · {member.published ? "published" : "unpublished"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
