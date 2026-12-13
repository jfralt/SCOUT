"use client";

import { useEffect, useRef } from "react";
import { recordPageActivityAction } from "../actions";

/** Mencatat kunjungan tahap timeline sekali saat halaman dibuka. */
export default function RecordActivity({
  type,
}: {
  type: "penyelenggara_list_viewed" | "matchmaking_viewed";
}) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    recordPageActivityAction(type).catch(() => {});
  }, [type]);
  return null;
}
