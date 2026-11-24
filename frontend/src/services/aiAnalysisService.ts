import api from "./api";

export interface AiAnalysis {
  id: number;
  ticketId: number;
  suggestedCategory: string | null;
  suggestedPriority: string | null;
  confidence: number;
  modelName: string;
  explanation: string;
  accepted: boolean | null;
  createdAt: string;
}

export const aiAnalysisService = {
  async getAnalyses(ticketId: number): Promise<AiAnalysis[]> {
    const response = await api.get<AiAnalysis[]>(
      `/tickets/${ticketId}/ai-analysis`
    );

    return response.data;
  },

  async createAnalysis(ticketId: number): Promise<AiAnalysis> {
    const response = await api.post<AiAnalysis>(
      `/tickets/${ticketId}/ai-analysis`
    );

    return response.data;
  },

  async reviewAnalysis(
    analysisId: number,
    accepted: boolean
  ): Promise<AiAnalysis> {
    const response = await api.patch<AiAnalysis>(
      `/ai-analysis/${analysisId}/review`,
      { accepted }
    );

    return response.data;
  },
};