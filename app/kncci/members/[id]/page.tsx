"use client";

import { useParams } from "next/navigation";
import { StatusChip } from "@/components/chrome";
import { useSoko } from "@/lib/store";

export default function MemberFile() {
  const params = useParams<{ id: string }>();
  const { state } = useSoko();
  const member = state.members.find((item) => item.id === params.id);
  if (!member) return <p>No member file.</p>;
  const notes = state.sections.filter((section) => section.speakerId === member.id);
  return (
    <div>
      <h1 className="font-display text-4xl">{member.name}</h1>
      <p className="text-muted">{member.contact} · {member.sector}</p>
      <ul className="mt-4">
        {member.documents.map((document) => <li key={document.type} className="flex justify-between border-b border-line py-2"><span>{document.type}</span><StatusChip status={document.status} /></li>)}
      </ul>
      <h2 className="mt-6 text-lg">Sections</h2>
      <ul className="mt-2 text-sm">{notes.map((section) => <li key={section.id}>{section.id} · {section.type} · {section.quoteEn}</li>)}</ul>
    </div>
  );
}
