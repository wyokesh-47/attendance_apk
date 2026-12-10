import {beforeEach, describe, expect, it} from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getClassroom } from '@/data/demoData';
import {
  getAttendance,
  getSubmission,
  markAllPresent,
  setStudentStatus,
  submitAttendance,
} from '@/services/attendanceRepository';

const classroom = getClassroom('BCA', 1)!;
const bbaFirstYear = getClassroom('BBA', 1)!;
const bcaSecondYear = getClassroom('BCA', 2)!;
const hour = 'Hour 1';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('device attendance is disabled for official classes', () => {
  it('rejects local reads and writes for BCA and non-BCA classes', async () => {
    const storedDraft = JSON.stringify({'DEMO-LOCAL': 'present'});
    await AsyncStorage.setItem('demo_attendance_BBA_1_Hour_1', storedDraft);
    for (const selectedClass of [classroom, bcaSecondYear, bbaFirstYear]) {
      const message = `${selectedClass.department.name} Year ${selectedClass.year} attendance must use the shared cloud attendance workflow.`;
      await expect(getAttendance(selectedClass, hour)).rejects.toThrow(message);
      await expect(getSubmission(selectedClass, hour)).rejects.toThrow(message);
      await expect(setStudentStatus(selectedClass, hour, 'STUDENT-REGISTER', 'present')).rejects.toThrow(message);
      await expect(markAllPresent(selectedClass, hour)).rejects.toThrow(message);
      await expect(submitAttendance(selectedClass, hour)).rejects.toThrow(message);
    }
    expect(await AsyncStorage.getItem('demo_attendance_BBA_1_Hour_1')).toBe(storedDraft);
  });
});
