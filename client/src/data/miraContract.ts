export type MiraGroundingStatus = "grounded" | "partially_grounded" | "not_found";
export type MiraConfidence = "high" | "medium" | "low";

export type MiraGroundedAction = {
  type: "open_section" | "download_resume" | "external_link" | "contact";
  label: string;
  sectionId?: string | null;
  url?: string | null;
};

export type MiraGroundedResponse = {
  answer: string;
  confidence: MiraConfidence;
  grounding: {
    status: MiraGroundingStatus;
    sources: Array<{
      type: "resume" | "portfolio" | "user-provided project detail";
      id: string;
      claim: string;
    }>;
    unknowns: string[];
  };
  actions: MiraGroundedAction[];
  audio: {
    mode: "pre_recorded" | "dynamic_tts" | "none";
    text: string;
    audioUrl?: string | null;
  };
};

export type MiraGroundedRequest = {
  question: string;
  knowledgeBase: Record<string, unknown>;
  conversation?: Array<{ role: "user" | "assistant"; content: string }>;
  context?: { activeProjectId?: string | null; activeSection?: string | null };
};
