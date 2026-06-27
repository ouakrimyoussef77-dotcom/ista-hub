import { describe, it, expect, vi } from "vitest";

const mockSupabase = {
  from: vi.fn(),
};

const mockGrade = {
  id: "1",
  student_id: "student-1",
  module: "Développement Digital",
  cc1: 15,
  cc2: 16,
  exam: 14,
  average: 15,
  remark: null,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-01T00:00:00Z",
};

function createGradesService(supabase: any) {
  return {
    async list(params?: { studentId?: string; module?: string }) {
      let query = supabase.from("grades").select("*, profiles:student_id(*)").order("created_at", { ascending: false });

      if (params?.studentId) query = query.eq("student_id", params.studentId);
      if (params?.module) query = query.eq("module", params.module);

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as any[];
    },

    async validateGrade(cc1: number, cc2: number, exam: number): Promise<string | null> {
      if (isNaN(cc1) || cc1 < 0 || cc1 > 20) return "CC1 doit être entre 0 et 20";
      if (isNaN(cc2) || cc2 < 0 || cc2 > 20) return "CC2 doit être entre 0 et 20";
      if (isNaN(exam) || exam < 0 || exam > 20) return "Examen doit être entre 0 et 20";
      return null;
    },
  };
}

describe("GradesService", () => {
  it("lists grades", async () => {
    const supabase = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          order: vi.fn(() => Promise.resolve({ data: [mockGrade], error: null })),
        })),
      })),
    };

    const service = createGradesService(supabase);
    const result = await service.list();

    expect(result).toHaveLength(1);
    expect(result[0].module).toBe("Développement Digital");
  });

  it("filters by studentId", async () => {
    const eqFn = vi.fn(() => Promise.resolve({ data: [mockGrade], error: null }));
    const orderFn = vi.fn(() => ({ eq: eqFn }));
    const selectFn = vi.fn(() => ({ order: orderFn }));

    const supabase = {
      from: vi.fn(() => ({ select: selectFn })),
    };

    const service = createGradesService(supabase);
    await service.list({ studentId: "student-1" });

    expect(supabase.from).toHaveBeenCalledWith("grades");
    expect(eqFn).toHaveBeenCalledWith("student_id", "student-1");
  });

  it("validates grade values within range", async () => {
    const service = createGradesService(mockSupabase);

    expect(await service.validateGrade(15, 16, 14)).toBeNull();
    expect(await service.validateGrade(-1, 16, 14)).toBe("CC1 doit être entre 0 et 20");
    expect(await service.validateGrade(15, 21, 14)).toBe("CC2 doit être entre 0 et 20");
    expect(await service.validateGrade(15, 16, -5)).toBe("Examen doit être entre 0 et 20");
    expect(await service.validateGrade(NaN, 16, 14)).toBe("CC1 doit être entre 0 et 20");
  });

  it("handles empty results", async () => {
    const supabase = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          order: vi.fn(() => Promise.resolve({ data: [], error: null })),
        })),
      })),
    };

    const service = createGradesService(supabase);
    const result = await service.list();

    expect(result).toEqual([]);
  });

  it("throws on database error", async () => {
    const supabase = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          order: vi.fn(() => Promise.resolve({ data: null, error: new Error("DB Error") })),
        })),
      })),
    };

    const service = createGradesService(supabase);
    await expect(service.list()).rejects.toThrow("DB Error");
  });
});
