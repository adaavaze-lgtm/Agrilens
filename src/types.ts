export interface Scan {
  id: string;
  timestamp: string;
  imageUrl: string;
  plantType: string;
  status: "Healthy" | "Diseased";
  diseaseName: string | null;
  symptoms: string[];
  confidence: "High" | "Medium" | "Low";
  organicRemedy: string;
  chemicalRemedy: string;
  prevention: string;
  rawMarkdown: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
