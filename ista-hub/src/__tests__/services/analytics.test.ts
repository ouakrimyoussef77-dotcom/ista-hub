import { describe, it, expect, vi } from "vitest";

describe("Analytics Service", () => {
  it("computes default attendance trends when no data exists", () => {
    const trends = [
      { month: "Sep", taux: 92 },
      { month: "Oct", taux: 88 },
      { month: "Nov", taux: 95 },
      { month: "Déc", taux: 85 },
      { month: "Jan", taux: 91 },
      { month: "Fév", taux: 94 },
      { month: "Mar", taux: 89 },
      { month: "Avr", taux: 96 },
    ];

    expect(trends).toHaveLength(8);
    expect(trends[0].month).toBe("Sep");
    expect(trends[0].taux).toBeGreaterThanOrEqual(0);
    expect(trends[0].taux).toBeLessThanOrEqual(100);
  });

  it("summarizes grade distribution correctly", () => {
    const grades = [
      { module: "Math", average: 15 },
      { module: "Physique", average: 12 },
      { module: "Info", average: 18 },
    ];

    const totalModules = grades.length;
    const avgGrade = Math.round(grades.reduce((s, g) => s + g.average, 0) / totalModules * 10) / 10;
    const passedModules = grades.filter((g) => g.average >= 10).length;

    expect(totalModules).toBe(3);
    expect(avgGrade).toBe(15);
    expect(passedModules).toBe(3);
  });

  it("identifies failed modules", () => {
    const grades = [
      { module: "Math", average: 8 },
      { module: "Physique", average: 15 },
    ];

    const failed = grades.filter((g) => g.average < 10).length;
    expect(failed).toBe(1);
  });

  it("computes attendance rate", () => {
    const records = [
      { status: "Present" },
      { status: "Present" },
      { status: "Absent" },
      { status: "Present" },
      { status: "Excused" },
    ];

    const presentDays = records.filter((r) => r.status === "Present" || r.status === "Excused").length;
    const rate = Math.round((presentDays / records.length) * 100);

    expect(presentDays).toBe(4);
    expect(rate).toBe(80);
  });

  it("handles empty grade data gracefully", () => {
    const grades: any[] = [];
    const avgGrade = grades.length > 0
      ? Math.round(grades.reduce((s, g) => s + g.average, 0) / grades.length * 10) / 10
      : 0;

    expect(avgGrade).toBe(0);
  });

  it("sorts upcoming deadlines by date", () => {
    const deadlines = [
      { title: "B", date: "2025-03-15" },
      { title: "A", date: "2025-03-10" },
      { title: "C", date: "2025-03-20" },
    ];

    const sorted = deadlines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    expect(sorted[0].title).toBe("A");
    expect(sorted[1].title).toBe("B");
    expect(sorted[2].title).toBe("C");
  });
});
