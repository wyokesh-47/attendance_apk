import {describe, expect, it} from '@jest/globals';
import {getPrincipalAttendanceSummary} from '@/data/principalAttendanceSummary';
import type {CloudClass, CloudSummary} from '@/types/management';

const classes: CloudClass[] = [
  {id: 'bca-year-2-a', department_id: 'bca', study_year: 2, section: 'A', departments: {id: 'bca', code: 'BCA', name: 'B.C.A'}},
  {id: 'bca-year-2-b', department_id: 'bca', study_year: 2, section: 'B', departments: {id: 'bca', code: 'BCA', name: 'B.C.A'}},
  {id: 'bba-year-1', department_id: 'bba', study_year: 1, section: 'A', departments: {id: 'bba', code: 'BBA', name: 'B.B.A'}},
];

const summaries: CloudSummary[] = [
  {session_id: 'draft-hour-1', class_id: 'bca-year-2-a', attendance_date: '2026-12-04', hour: 1, status: 'draft',
    version: 1, total_students: 20, marked: 4, unmarked: 16, present: 2, absent: 1, informed_leave: 1, od: 0},
  {session_id: 'submitted-hour-2', class_id: 'bca-year-2-b', attendance_date: '2026-12-04', hour: 2, status: 'submitted',
    version: 1, total_students: 15, marked: 15, unmarked: 0, present: 12, absent: 1, informed_leave: 0, od: 2},
  {session_id: 'unknown-class', class_id: 'unknown', attendance_date: '2026-12-04', hour: 1, status: 'submitted',
    version: 1, total_students: 100, marked: 100, unmarked: 0, present: 100, absent: 0, informed_leave: 0, od: 0},
];

describe('principal live attendance summary', () => {
  it('aggregates draft and submitted attendance by department, year, hour, and overall total', () => {
    const result = getPrincipalAttendanceSummary(classes, summaries, {
      'bca-year-2-a': 20, 'bca-year-2-b': 15, 'bba-year-1': 40,
    });

    expect(result.rows).toHaveLength(21);
    expect(result.totalStudents).toBe(75);
    expect(result.rows.find((row) => row.department.code === 'BCA' && row.year === 2)).toMatchObject({
      studentCount: 35,
      hours: [
        {present: 2, absent: 1, informed_leave: 1, od: 0},
        {present: 12, absent: 1, informed_leave: 0, od: 2},
        {present: 0, absent: 0, informed_leave: 0, od: 0},
        {present: 0, absent: 0, informed_leave: 0, od: 0},
        {present: 0, absent: 0, informed_leave: 0, od: 0},
      ],
      total: {present: 14, absent: 2, informed_leave: 1, od: 2},
    });
    expect(result.total).toEqual({present: 14, absent: 2, informed_leave: 1, od: 2});
  });
});
