"use client";

import { useEffect } from "react";
import { registerOfflineApp } from "@/lib/offline";

export function OfflineRegistrar() {
  useEffect(() => {
    void registerOfflineApp();
  }, []);
  return null;
}
