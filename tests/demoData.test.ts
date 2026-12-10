import {describe, expect, it} from '@jest/globals';

import {
  HOURS,
  HOUR_SCHEDULES,
  formatLiveDate,
  formatLiveTime,
  getCurrentActivePeriod,
  getHourTimingStatus,
  searchStudents,
} from '@/data/demoData';
import {getVisibleStudyYears} from '@/navigation/routeParams';

describe('year navigation', () => {
  it('keeps all three year choices when only a subset has a shared class assignment', () => {
    expect(getVisibleStudyYears([2])).toEqual([1, 2, 3]);
  });
});

describe('shared roster search', () => {
  it('searches names, register numbers and roll numbers without bundling roster data', () => {
    const students = [{name: 'Example Student', registerNumber: 'TEST001', rollNumber: '01'}];
    const student = students[0];
    expect(searchStudents(students, student.name)).toContainEqual(student);
    expect(searchStudents(students, student.registerNumber.toLowerCase()))
      .toContainEqual(student);
    expect(searchStudents(students, student.rollNumber)).toContainEqual(student);
    expect(searchStudents(students, '   ')).toEqual(students);
    expect(searchStudents(students, 'not-a-student')).toEqual([]);
  });
});

describe('attendance schedule', () => {
  it('provides exact timings for all five periods', () => {
    expect(HOUR_SCHEDULES['Hour 1'].time).toBe('9:00 AM – 9:50 AM');
    expect(HOUR_SCHEDULES['Hour 2'].time).toBe('9:50 AM – 10:40 AM');
    expect(HOUR_SCHEDULES['Hour 3'].time).toBe('11:00 AM – 11:50 AM');
    expect(HOUR_SCHEDULES['Hour 4'].time).toBe('11:50 AM – 12:40 PM');
    expect(HOUR_SCHEDULES['Hour 5'].time).toBe('12:40 PM – 1:30 PM');
  });

  it('determines whether an hour is active, upcoming, or expired based on time', () => {
    // 9:30 AM
    const at930 = new Date('2026-11-12T09:30:00');
    const h1At930 = getHourTimingStatus('Hour 1', at930)!;
    expect(h1At930.isActive).toBe(true);
    expect(h1At930.isExpired).toBe(false);
    expect(h1At930.isUpcoming).toBe(false);

    // 10:15 AM: Hour 1 has expired, Hour 2 is active
    const at1015 = new Date('2026-11-12T10:15:00');
    const h1At1015 = getHourTimingStatus('Hour 1', at1015)!;
    expect(h1At1015.isExpired).toBe(true);
    expect(h1At1015.isActive).toBe(false);

    const h2At1015 = getHourTimingStatus('Hour 2', at1015)!;
    expect(h2At1015.isActive).toBe(true);
    expect(h2At1015.isExpired).toBe(false);

    // 1:45 PM: all periods are expired
    const at1345 = new Date('2026-11-12T13:45:00');
    expect(getHourTimingStatus('Hour 5', at1345)!.isExpired).toBe(true);
  });

  it('computes current active period status and break intervals', () => {
    const at920 = new Date('2026-11-12T09:20:00');
    expect(getCurrentActivePeriod(at920)).toEqual({
      label: 'Period I (Hour 1) Active',
      hour: 'Hour 1',
      status: 'active',
    });

    const atTeaBreak = new Date('2026-11-12T10:45:00');
    expect(getCurrentActivePeriod(atTeaBreak)).toEqual({
      label: 'Tea Break (10:40 AM – 11:00 AM)',
      hour: null,
      status: 'break',
    });

    const at8am = new Date('2026-11-12T08:00:00');
    expect(getCurrentActivePeriod(at8am).status).toBe('before');

    const at3pm = new Date('2026-11-12T15:00:00');
    expect(getCurrentActivePeriod(at3pm).status).toBe('after');
  });

  it('formats live date and time correctly', () => {
    const testDate = new Date('2026-11-12T11:21:45');
    const dateStr = formatLiveDate(testDate);
    const timeStr = formatLiveTime(testDate);

    expect(dateStr).toContain('12');
    expect(dateStr).toContain('Nov');
    expect(timeStr).toContain('11:21');
  });
});
