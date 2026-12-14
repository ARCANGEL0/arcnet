"use client";
import { useState } from "react";
import Ic from "./Ic";
import { CONTACT } from "@/lib/data";
import { useT } from "@/lib/lang";

export default function CopyMail() {
  const t = useT();
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setOk(true);
      setMsg(t.copiedMsg);
    } catch {
      setOk(false);
      setMsg(`${t.blocked} ${CONTACT.email}.`);
    }
  };
  return (
    <div className="mail">
      <a className="addr" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t.subj)}`}>{CONTACT.email}</a>
      <button className="btn" type="button" onClick={copy}><Ic n={ok ? "check" : "copy"} />{ok ? t.copied : t.copy}</button>
      <p className="copied" role="status">{msg}</p>
    </div>
  );
}
