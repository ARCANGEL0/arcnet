"use client";
import { CONTACT } from "@/lib/data";
import { useT } from "@/lib/lang";

export default function CopyMail() {
  const t = useT();
  return (
    <div className="mail">
      <a className="addr" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t.subj)}`}>{CONTACT.email}</a>
    </div>
  );
}
