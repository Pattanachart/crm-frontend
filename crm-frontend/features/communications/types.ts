export type CommunicationType = "Email" | "Phone" | "Meeting" | "Line" | "Note";
export type CommunicationDirection = "Inbound" | "Outbound";

export interface CommunicationLog {
  id: string;
  clientId: string;
  clientName?: string;
  type: CommunicationType;
  subject: string;
  body?: string;
  direction: CommunicationDirection;
  createdAt: string;
  createdBy: string;
  attachments?: string[];
}

export interface CommunicationListParams {
  search?: string;
  type?: CommunicationType;
  clientId?: string;
  page?: number;
  limit?: number;
}
