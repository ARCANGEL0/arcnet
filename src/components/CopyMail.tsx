"use client";
import { useState } from "react";
import Ic from "./Ic";
import { CONTACT } from "@/lib/data";

export default function CopyMail() {
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setOk(true);
      setMsg("Email address copied.");
    } catch {
      setOk(false);
      setMsg(`Copying is blocked in this browser. The address is ${CONTACT.email}.`);
    }
  };
  return (
    <div className="mail">
      <a className="addr" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}>{CONTACT.email}</a>
      <button className="btn" type="button" onClick={copy}><Ic n={ok ? "check" : "copy"} />{ok ? "Copied" : "Copy address"}</button>
      <p className="copied" role="status">{msg}</p>
    </div>
  );
}
