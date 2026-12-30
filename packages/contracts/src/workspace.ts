import type { InterviewAnswers } from "@asistyn/core";

export interface TeamRow { agentId: string; reason: string; startNow: boolean; active: boolean; level: string }
export interface Overview {
  profile: { answers: InterviewAnswers; summary: string; notices: string[]; confirmedAt: string | null } | null;
  team: TeamRow[]; pending: number; spentUsd: number; limitUsd: number; aiReady: boolean;
}
export interface RequestRow {
  id: string; agentId: string; action: string; title: string; payload: { text: string };
  status: "draft" | "pending" | "approved" | "rejected"; note: string | null; createdAt: string;
}
