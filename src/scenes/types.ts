/**
 * Scene state types
 */

export type SceneStateType = 
  | 'NORMAL' 
  | 'TENSE' 
  | 'MAX_FEAR' 
  | 'EMPTY_CHAIR' 
  | 'CONFRONTATION' 
  | 'SILENCE';

export interface SceneConfig {
  fearLevel: number;
  state: SceneStateType;
  isRecording: boolean;
  subjectPresent: boolean;
}

