export const queryKeys = {
  profiles: {
    all: ["profiles"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["profiles", "list", filters] as const,
    detail: (id: string) => ["profiles", id] as const,
  },
  grades: {
    all: ["grades"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["grades", "list", filters] as const,
    detail: (id: string) => ["grades", id] as const,
  },
  attendance: {
    all: ["attendance"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["attendance", "list", filters] as const,
    stats: (studentId?: string) => ["attendance", "stats", studentId] as const,
  },
  schedules: {
    all: ["schedules"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["schedules", "list", filters] as const,
  },
  events: {
    all: ["events"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["events", "list", filters] as const,
    detail: (id: number) => ["events", id] as const,
  },
  clubs: {
    all: ["clubs"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["clubs", "list", filters] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (userId: string) => ["notifications", userId] as const,
  },
  opportunities: {
    all: ["opportunities"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["opportunities", "list", filters] as const,
  },
  resources: {
    all: ["resources"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["resources", "list", filters] as const,
  },
  analytics: {
    dashboard: (userId: string, role: string) =>
      ["analytics", "dashboard", userId, role] as const,
    insights: () => ["analytics", "insights"] as const,
  },
} as const;
