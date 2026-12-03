import {DEPARTMENTS} from './demoData';
import type {CloudClass, CloudSummary} from '@/types/management';

export type AttendanceStatusCounts = {
  present: number;
  absent: number;
  informed_leave: number;
  od: number;
};

export type PrincipalAttendanceRow = {
  department: (typeof DEPARTMENTS)[number];
  year: number;
  studentCount: number;
  hours: AttendanceStatusCounts[];
  total: AttendanceStatusCounts;
};

function emptyCounts(): AttendanceStatusCounts {
  return {present: 0, absent: 0, informed_leave: 0, od: 0};
}

function addSummary(counts: AttendanceStatusCounts, summary: CloudSummary) {
  counts.present += summary.present;
  counts.absent += summary.absent;
  counts.informed_leave += summary.informed_leave;
  counts.od += summary.od;
}

export function getPrincipalAttendanceSummary(
  classes: CloudClass[],
  summaries: CloudSummary[],
  enrollmentCounts: Record<string, number>,
): {rows: PrincipalAttendanceRow[]; totalStudents: number; total: AttendanceStatusCounts} {
  const rows = DEPARTMENTS.flatMap((department) =>
    [1, 2, 3].map((year) => ({
      department,
      year,
      studentCount: 0,
      hours: Array.from({length: 5}, emptyCounts),
      total: emptyCounts(),
    })),
  );
  const rowByClass = new Map<string, PrincipalAttendanceRow>();
  let totalStudents = 0;

  for (const classroom of classes) {
    const row = rows.find((item) =>
      item.department.code === classroom.departments.code && item.year === classroom.study_year,
    );
    if (!row) continue;
    row.studentCount += enrollmentCounts[classroom.id] ?? 0;
    totalStudents += enrollmentCounts[classroom.id] ?? 0;
    rowByClass.set(classroom.id, row);
  }

  const total = emptyCounts();
  for (const summary of summaries) {
    const row = rowByClass.get(summary.class_id);
    const hourCounts = row?.hours[summary.hour - 1];
    if (!row || !hourCounts) continue;
    addSummary(hourCounts, summary);
    addSummary(row.total, summary);
    addSummary(total, summary);
  }

  return {rows, totalStudents, total};
}
