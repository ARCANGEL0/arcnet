"use client";
import { useState } from "react";
import Px from "./Px";
import { CONTACT } from "@/lib/data";

export default function CopyMail() {
  const [msg, setMsg] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setMsg("Email address copied");
    } catch {
      setMsg(`Copy is blocked here. The address is ${CONTACT.email}`);
    }
  };
  return (
    <>
      <div className="mail">
        <a className="addr" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}>{CONTACT.email}</a>
        <button className="btn" type="button" onClick={copy}><Px n="copy" />Copy</button>
      </div>
      <p className="copied" role="status">{msg}</p>
    </>
  );
}
