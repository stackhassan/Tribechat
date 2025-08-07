export type TMessageAttachment = {
  uuid: string;
  type: "image";
  url: string;
  width: number;
  height: number;
};

export interface TMessageJSON {
  id: string;
  text: string;
  senderId: string;
  timestamp: number;
  sentAt: number;
  updatedAt: number;
  reactions?: TReaction[];
  attachments?: TMessageAttachment[];
}

export interface TParticipant {
  id: string;
  name: string;
} 

export interface TReaction {
  uuid: string;
  participantUuid: string;
  value: string;
};