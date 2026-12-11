"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function EnrollButton({ courseId }: { courseId: string }) {
  const [state, setState] = useState("");
  async function enroll() {
    setState("loading");
    const res = await fetch(`/api/v1/courses/${courseId}/enroll`, { method: "POST" });
    if (res.ok) { setState("done"); window.location.reload(); }
    else if (res.status === 401) setState("login");
    else setState("error");
  }
  if (state === "login") return <a href="/signin"><Button className="w-full">Log in to enroll</Button></a>;
  return <Button className="w-full" onClick={enroll} disabled={state === "loading"}>{state === "loading" ? "Enrolling…" : state === "error" ? "Try again" : "Enroll"}</Button>;
}
