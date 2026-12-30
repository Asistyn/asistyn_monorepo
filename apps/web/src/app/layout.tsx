import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BRAND } from "@asistyn/core";
import "./globals.css";
export const metadata: Metadata = { title: BRAND.name, description: BRAND.line };
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
