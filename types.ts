export interface User {
  _id: string;
  email: string;
  nickname?: string;
  age?: number;
  country?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Lap {
  lap_num: number;
  time: number;
}

export interface Session {
  _id: string;
  user: string | User;
  track: string;
  vehicle: string;
  simulator: string;
  date: string;
  totalLaps: number;
  fastestLapTime: number;
  fastestLapNum: number;
  laps: Lap[];
  filenameLd: string;
  filenameLdx?: string;
}

export interface UploadResponse {
  message: string;
  sessionId: string;
  session: Session;
}

export interface FilterParams {
  limit?: number;
  track?: string;
  vehicle?: string;
  simulator?: string;
  userId?: string;
}

export interface CarData {
  id: string;
  name: string;
}

export interface TrackData {
  id: string;
  name: string;
}

export interface SimData {
  id: string;
  name: string;
}