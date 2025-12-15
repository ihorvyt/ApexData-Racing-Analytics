import { AuthResponse, User, Session, UploadResponse, FilterParams, Lap } from '../types';
import { storage } from '../utils';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const mockUser: User = {
  _id: 'user_123',
  email: 'driver@apexdata.com',
  nickname: 'ProSimRacer',
  age: 28,
  country: 'DE'
};

const generateLaps = (baseTime: number, count: number): Lap[] => {
  return Array.from({ length: count }, (_, i) => ({
    lap_num: i + 1,
    time: baseTime + (Math.random() * 2 - 0.5)
  }));
};

const mockSessions: Session[] = [
  {
    _id: 'sess_001',
    user: mockUser,
    track: 'Circuit de Spa-Francorchamps',
    vehicle: 'Porsche 911 GT3 R',
    simulator: 'Assetto Corsa Competizione',
    date: new Date(Date.now() - 86400000).toISOString(),
    totalLaps: 12,
    fastestLapTime: 138.452,
    fastestLapNum: 8,
    laps: generateLaps(139, 12),
    filenameLd: 'spa_porsche_2023.ld',
    filenameLdx: 'spa_porsche_2023.ldx'
  },
  {
    _id: 'sess_002',
    user: mockUser,
    track: 'Nürburgring GP',
    vehicle: 'Ferrari 296 GT3',
    simulator: 'iRacing',
    date: new Date(Date.now() - 172800000).toISOString(),
    totalLaps: 25,
    fastestLapTime: 114.210,
    fastestLapNum: 15,
    laps: generateLaps(115, 25),
    filenameLd: 'nurburgring_ferrari.ld'
  },
  {
    _id: 'sess_003',
    user: mockUser,
    track: 'Mount Panorama',
    vehicle: 'Mercedes-AMG GT3 Evo',
    simulator: 'Assetto Corsa Competizione',
    date: new Date(Date.now() - 259200000).toISOString(),
    totalLaps: 8,
    fastestLapTime: 123.111,
    fastestLapNum: 4,
    laps: generateLaps(124, 8),
    filenameLd: 'bathurst_merc.ld'
  }
];

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mockApi = {
  login: async (credentials: Pick<User, 'email'> & { password: string }): Promise<AuthResponse> => {
    await wait(800);
    return {
      access_token: 'mock_jwt_token_' + Date.now(),
      user: mockUser
    };
  },

  register: async (data: Partial<User> & { password: string }): Promise<User> => {
    await wait(800);
    return { ...mockUser, ...data } as User;
  },

  getProfile: async (): Promise<User> => {
    await wait(500);
    const token = storage.getItem('access_token');
    if (!token) throw new Error('Unauthorized');
    return mockUser;
  },

  getCars: async (): Promise<string[]> => {
    await wait(300);
    return [
      'Porsche 911 GT3 R', 'Ferrari 296 GT3', 'Mercedes-AMG GT3 Evo',
      'BMW M4 GT3', 'Lamborghini Huracan GT3 EVO2', 'McLaren 720S GT3 Evo'
    ];
  },

  getTracks: async (): Promise<{ name: string }[] | string[]> => {
    await wait(300);
    return [
      'Circuit de Spa-Francorchamps', 'Nürburgring GP', 'Mount Panorama',
      'Silverstone', 'Monza', 'Suzuka', 'Kyalami'
    ];
  },

  getSims: async (): Promise<string[]> => {
    await wait(300);
    return ['Assetto Corsa Competizione', 'iRacing', 'rFactor 2', 'Automobilista 2'];
  },

  uploadSession: async (formData: FormData): Promise<UploadResponse> => {
    await wait(1500);
    const newSession: Session = {
      _id: 'sess_' + Date.now(),
      user: mockUser,
      track: (formData.get('track') as string) || 'Unknown Track',
      vehicle: (formData.get('vehicle') as string) || 'Unknown Car',
      simulator: (formData.get('simulator') as string) || 'Unknown Sim',
      date: new Date().toISOString(),
      totalLaps: 10,
      fastestLapTime: 120.000,
      fastestLapNum: 1,
      laps: generateLaps(120, 10),
      filenameLd: (formData.get('file') as File)?.name || 'uploaded.ld',
    };
    mockSessions.unshift(newSession);
    return {
      message: 'Upload successful',
      sessionId: newSession._id,
      session: newSession
    };
  },

  getRecentSessions: async (params: FilterParams = {}): Promise<Session[]> => {
    await wait(600);
    let filtered = [...mockSessions];
    if (params.track) filtered = filtered.filter(s => s.track === params.track);
    if (params.vehicle) filtered = filtered.filter(s => s.vehicle.includes(params.vehicle!));
    if (params.simulator) filtered = filtered.filter(s => s.simulator === params.simulator);
    return filtered;
  },

  getBestSessions: async (params: FilterParams): Promise<Session[]> => {
    await wait(600);
    return mockSessions;
  },

  getDownloadUrl: (sessionId: string, type: 'ld' | 'ldx') => {
    return '#';
  },

  downloadFile: async (sessionId: string, type: 'ld' | 'ldx', filename: string) => {
    await wait(500);
    const blob = new Blob(["Mock telemetry data"], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = storage.getItem('access_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      storage.removeItem('access_token');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.statusText}`);
  }

  return response.json();
};

const realApi = {
  login: async (credentials: Pick<User, 'email'> & { password: string }): Promise<AuthResponse> => {
    return fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register: async (data: Partial<User> & { password: string }): Promise<User> => {
    return fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getProfile: async (): Promise<User> => {
    return fetchWithAuth('/auth/profile');
  },

  getCars: async (): Promise<string[]> => {
    return fetchWithAuth('/metadata/cars');
  },

  getTracks: async (): Promise<{ name: string }[] | string[]> => {
    return fetchWithAuth('/metadata/tracks');
  },

  getSims: async (): Promise<string[]> => {
    return fetchWithAuth('/metadata/sims');
  },

  uploadSession: async (formData: FormData): Promise<UploadResponse> => {
    return fetchWithAuth('/sessions/upload', {
      method: 'POST',
      body: formData,
    });
  },

  getRecentSessions: async (params: FilterParams = {}): Promise<Session[]> => {
    const query = new URLSearchParams();
    if (params.track) query.append('track', params.track);
    if (params.vehicle) query.append('vehicle', params.vehicle);
    if (params.simulator) query.append('simulator', params.simulator);
    if (params.limit) query.append('limit', params.limit.toString());

    return fetchWithAuth(`/sessions?${query.toString()}`);
  },

  getBestSessions: async (params: FilterParams): Promise<Session[]> => {
    const query = new URLSearchParams();
    if (params.track) query.append('track', params.track);
    if (params.vehicle) query.append('vehicle', params.vehicle);
    return fetchWithAuth(`/sessions/best?${query.toString()}`);
  },

  getDownloadUrl: (sessionId: string, type: 'ld' | 'ldx') => {
    const token = storage.getItem('access_token');
    return `${API_URL}/sessions/${sessionId}/download/${type}?token=${token}`;
  },

  downloadFile: async (sessionId: string, type: 'ld' | 'ldx', filename: string) => {
    const token = storage.getItem('access_token');
    const response = await fetch(`${API_URL}/sessions/${sessionId}/download/${type}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) throw new Error("Download failed");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

export const api = USE_MOCK ? mockApi : realApi;