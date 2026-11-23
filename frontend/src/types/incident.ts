export type IncidentPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type IncidentStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export interface Incident {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: IncidentPriority;
  impact: string;
  urgency: string;
  status: IncidentStatus;
  reporterEmail: string;
  assignedTo?: string;
  recommendation?: string;
  justification?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IncidentRequest {
  title: string;
  description: string;
  reporterEmail: string;
}

export interface IncidentAIAnalysis {
  category: string;
  priority: IncidentPriority;
  impact: string;
  urgency: string;
  justification: string;
  recommendation: string;
}