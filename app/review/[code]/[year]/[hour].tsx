import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { StudentTile } from '@/components/tiles';
import {
  AppHeader,
  Page,
  PrimaryButton,
  StatusSummary,
  SummaryLine,
  colors,
  statusCounts,
} from '@/components/ui';
import { HOURS, getClassroomLabel, getHourTimingStatus } from '@/data/demoData';
import {firstParam, resolveClassroom} from '@/navigation/routeParams';
import {backOrReplace} from '@/navigation/back';
import {cloudAttendanceMap, cloudStudents, collegeToday, getClassAttendance, submitAttendanceSession} from '@/services/managementRepository';
import type {AttendanceMap} from '@/types/attendance';
import type {ClassAttendanceData} from '@/types/management';

export default function ReviewScreen() {
  const params = useLocalSearchParams<{
    code: string;
    year: string;
    hour: string;
    classId?: string;
    date?: string;
  }>();
  const classroom = resolveClassroom(params.code, params.year);
  const hour = firstParam(params.hour);
  const validHour = hour && HOURS.includes(hour) ? hour : '';
  const classId = firstParam(params.classId);
  const attendanceDate = firstParam(params.date) || collegeToday();
  const [attendance, setAttendance] = useState<AttendanceMap>({});
  const [cloudData, setCloudData] = useState<ClassAttendanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmingSubmission, setConfirmingSubmission] = useState(false);
  const [error, setError] = useState('');
  const students = cloudData ? cloudStudents(cloudData) : [];
  const attendanceSubmitted = cloudData?.session?.status === 'submitted';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setCloudData(null);
    setAttendance({});
    async function load() {
      if (!classroom || !validHour) {
        setError('Class or hour not found.');
        setLoading(false);
        return;
      }
      if (!classId) {
        setError('Choose this shared class from the department page before reviewing attendance.');
        setLoading(false);
        return;
      }
      try {
        const result = await getClassAttendance(classId, attendanceDate, Number(validHour.replace('Hour ', '')));
        if (active) {
          setCloudData(result);
          setAttendance(cloudAttendanceMap(result));
        }
      } catch (reason) {
        if (active) {
          setError(reason instanceof Error ? reason.message : 'Could not load shared attendance.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [attendanceDate, classId, classroom?.department.code, classroom?.year, validHour]);

  if (!classroom || !validHour) {
    return (
      <View style={styles.invalid}>
        <Text style={styles.errorText}>{error || 'Class or hour not found.'}</Text>
      </View>
    );
  }

  const counts = statusCounts(attendance);
  const unmarked = students.length - Object.keys(attendance).length;
  const timing = getHourTimingStatus(validHour);
  const isExpired = timing?.isExpired ?? false;

  function confirmSubmission() {
    if (!attendanceSubmitted && (unmarked > 0 || error || isExpired)) return;
    setConfirmingSubmission(true);
  }

  function openReceipt() {
    router.replace({
      pathname: '/receipt/[code]/[year]/[hour]',
      params: {
        code: classroom!.department.code,
        year: String(classroom!.year),
        hour: validHour,
        classId,
        date: attendanceDate,
      },
    });
  }

  async function submit() {
    setSubmitting(true);
    setError('');
    try {
      if (!cloudData?.session) throw new Error('Start attendance by marking a student before submitting.');
      const submittedSession = await submitAttendanceSession(cloudData.session);
      setCloudData({...cloudData, session: submittedSession});
      openReceipt();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit attendance.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AppHeader title="Review attendance" onBack={() => backOrReplace({
        pathname: '/attendance/[code]/[year]/[hour]',
        params: {
          code: classroom.department.code,
          year: String(classroom.year),
          hour: validHour,
          classId,
          date: attendanceDate,
        },
      })} />
      <Page scroll style={styles.content}>
        <Text style={styles.title}>{getClassroomLabel(classroom)}</Text>
        <Text style={styles.subtitle}>
          {validHour} · {students.length} students
        </Text>
        <View style={styles.summary}>
          <StatusSummary counts={counts} />
        </View>
        <SummaryLine
          label="Students with a status"
          value={String(Object.keys(attendance).length)}
        />
        <SummaryLine
          label="Not marked"
          value={String(unmarked)}
          valueColor={unmarked === 0 ? colors.green : '#B54708'}
        />
        {!attendanceSubmitted && unmarked > 0 ? (
          <View style={styles.button}>
            <Text style={styles.errorText} accessibilityRole="alert">
              {students.length - unmarked} of {students.length} students marked.
              Please mark the remaining {unmarked} before submitting.
            </Text>
            <PrimaryButton
              label="Show unmarked students"
              onPress={() => router.replace({
                pathname: '/attendance/[code]/[year]/[hour]',
                params: {code: classroom.department.code, year: String(classroom.year), hour: validHour, unmarked: '1',
                  classId, date: attendanceDate},
              })}
            />
          </View>
        ) : null}
        <Text style={styles.reviewHeading}>Student review</Text>
        <View style={styles.studentList}>
          {students.map((student) => (
            <StudentTile
              key={student.registerNumber}
              student={student}
              status={attendance[student.registerNumber]}
              compact
            />
          ))}
        </View>
        <Text style={styles.note}>
          {attendanceSubmitted
            ? 'This attendance has already been submitted. Staff editing is locked.'
            : isExpired
              ? 'Attendance window has ended. Attendance can no longer be submitted.'
              : 'Mark every student before submitting. Draft marks are saved to the shared cloud session.'}
        </Text>
        {isExpired && !attendanceSubmitted ? (
          <Text style={styles.errorText} accessibilityRole="alert">
            Attendance time for {validHour} has ended. Submissions are closed.
          </Text>
        ) : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <View style={styles.button}>
          <PrimaryButton
            icon={attendanceSubmitted ? 'receipt-text-outline' : isExpired ? 'lock-outline' : 'cloud-check-outline'}
            label={attendanceSubmitted ? 'View submission receipt' : isExpired ? 'Attendance time ended' : 'Submit attendance'}
            onPress={attendanceSubmitted ? openReceipt : confirmSubmission}
            disabled={submitting || (!attendanceSubmitted && (unmarked > 0 || Boolean(error) || isExpired))}
            loading={submitting}
          />
        </View>
      </Page>
      <Modal
        visible={confirmingSubmission}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmingSubmission(false)}
      >
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Submit attendance?</Text>
            <Text style={styles.dialogMessage}>
              Submit this attendance to the shared Principal dashboard?
            </Text>
            <View style={styles.dialogActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmingSubmission(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Go back</Text>
              </Pressable>
              <View style={styles.submitButton}>
                <PrimaryButton
                  label="Submit"
                  loading={submitting}
                  onPress={() => {
                    setConfirmingSubmission(false);
                    void submit();
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {paddingTop: 10},
  title: {fontSize: 23, fontWeight: '800', color: colors.ink, marginTop: 16},
  subtitle: {fontSize: 14, color: colors.muted, marginTop: 4, marginBottom: 18},
  summary: {marginBottom: 10},
  reviewHeading: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 15,
    marginBottom: 9,
  },
  studentList: {gap: 0},
  note: {color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 10},
  errorText: {color: '#B42318', fontSize: 13, marginTop: 8},
  button: {marginTop: 16},
  dialogBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(24, 50, 74, 0.45)',
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    padding: 22,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
  dialogTitle: {fontSize: 19, fontWeight: '700', color: colors.ink},
  dialogMessage: {fontSize: 14, lineHeight: 21, color: colors.muted, marginTop: 8},
  dialogActions: {flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20},
  cancelButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cancelButtonText: {fontSize: 14, fontWeight: '700', color: colors.ink},
  submitButton: {flex: 1},
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  invalid: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },
});
