import type {
  AttendanceMap,
  AttendanceStatus,
  Classroom,
  SubmissionReceipt,
} from '@/types/attendance';

function assertDeviceAttendanceUnsupported(classroom: Classroom): never {
  throw new Error(`${classroom.department.name} Year ${classroom.year} attendance must use the shared cloud attendance workflow.`);
}

export async function getAttendance(
  classroom: Classroom,
  _hour: string,
): Promise<AttendanceMap> {
  assertDeviceAttendanceUnsupported(classroom);
}

export async function getSubmission(
  classroom: Classroom,
  _hour: string,
): Promise<SubmissionReceipt | null> {
  assertDeviceAttendanceUnsupported(classroom);
}

export async function setStudentStatus(
  classroom: Classroom,
  _hour: string,
  _registerNumber: string,
  _status: AttendanceStatus,
): Promise<AttendanceMap> {
  assertDeviceAttendanceUnsupported(classroom);
}

export async function markAllPresent(
  classroom: Classroom,
  _hour: string,
): Promise<AttendanceMap> {
  assertDeviceAttendanceUnsupported(classroom);
}

export async function submitAttendance(
  classroom: Classroom,
  _hour: string,
): Promise<SubmissionReceipt> {
  assertDeviceAttendanceUnsupported(classroom);
}
