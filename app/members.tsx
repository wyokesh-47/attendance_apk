import {router, useLocalSearchParams} from 'expo-router';
import {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {AppCard, AppHeader, AppTextInput, ErrorMessage, Page, PrimaryButton, colors} from '@/components/ui';
import {useAuth} from '@/providers/AuthProvider';
import {DEPARTMENTS, searchStudents, STUDY_YEARS} from '@/data/demoData';
import {resolveClassroom, firstParam} from '@/navigation/routeParams';
import {cloudStudents, collegeToday, getClassAttendance} from '@/services/managementRepository';
import type {DemoStudent} from '@/types/attendance';

export default function MembersPreview() {
  const {profile} = useAuth();
  const params = useLocalSearchParams<{code: string; year: string; classId?: string; date?: string}>();
  const code = firstParam(params.code).trim().toUpperCase();
  const yearParam = firstParam(params.year);
  const classroom = resolveClassroom(code, yearParam);
  const year = Number(yearParam);
  const classId = firstParam(params.classId);
  const date = firstParam(params.date) || collegeToday();
  const [query, setQuery] = useState('');
  const [students, setStudents] = useState<DemoStudent[]>([]);
  const [loading, setLoading] = useState(Boolean(classId));
  const [error, setError] = useState('');
  const visible = searchStudents(students, query);
  useEffect(() => {
    let active = true;
    async function load() {
      if (!classroom || !classId) {
        setStudents([]);
        setError('No shared class was selected. Open this roster from a shared class.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const result = await getClassAttendance(classId, date, 1);
        if (result.classroom.departments.code !== code || result.classroom.study_year !== year) {
          throw new Error('The selected shared class does not match this department and year.');
        }
        if (active) setStudents(cloudStudents(result));
      } catch (reason) {
        if (active) {
          setStudents([]);
          setError(reason instanceof Error ? reason.message : 'Could not load the shared roster.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {active = false;};
  }, [classId, code, date, year, classroom?.department.code, classroom?.year]);
  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else if (DEPARTMENTS.some((department) => department.code === code)) {
      router.replace({pathname: '/department/[code]', params: {code}});
    } else {
      router.replace(profile?.role === 'staff' ? '/home' : '/management');
    }
  }
  return <View style={styles.screen}>
    <AppHeader title="Student members" onBack={goBack} />
    <Page scroll safeAreaEdges={['left','right','bottom']} style={styles.content}>
      {classroom ? <>
        <Text style={styles.title}>{`${classroom.department.name} · ${STUDY_YEARS[year - 1]}`}</Text>
        <Text style={styles.subtitle}>{students.length} students · Shared roster</Text>
        <AppCard style={styles.preview}>
          <Text style={styles.previewTitle}>Shared student list</Text>
          <Text style={styles.subtitle}>Read-only roster loaded from the selected Supabase class.</Text>
        </AppCard>
        <PrimaryButton label="Back to shared classes" onPress={() => router.replace({pathname: '/department/[code]', params: {code}})} />
        {loading ? <ActivityIndicator color={colors.green} /> : null}
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        <AppTextInput value={query} onChangeText={setQuery} placeholder="Search name or register number" accessibilityLabel="Search student members" />
        {!loading && !error && !visible.length ? <Text style={styles.subtitle}>No students are enrolled in this shared class for the selected date.</Text> : null}
        {visible.map((student, index) => <AppCard key={student.registerNumber} style={styles.row}>
          <View style={styles.badge}><Text style={styles.number}>{index + 1}</Text></View>
          <View style={styles.student}><Text style={styles.name}>{student.name}</Text><Text style={styles.register}>{student.registerNumber}</Text></View>
        </AppCard>)}
      </> : <>
        <Text style={styles.title}>Class details unavailable</Text>
        <ErrorMessage>The selected class could not be identified. Go back and choose the department and year again.</ErrorMessage>
        <PrimaryButton label="Back to departments" onPress={goBack} />
      </>}
    </Page>
  </View>;
}
const styles = StyleSheet.create({screen: {flex: 1, backgroundColor: colors.background}, content: {gap: 14, paddingTop: 20, paddingBottom: 32},
  title: {fontSize: 23, lineHeight: 31, fontWeight: '800', color: colors.ink}, subtitle: {fontSize: 14, lineHeight: 21, color: colors.muted},
  preview: {backgroundColor: colors.paleGreen, padding: 18, gap: 10}, previewTitle: {fontSize: 16, lineHeight: 23, fontWeight: '700', color: colors.green},
  row: {flexDirection: 'row', alignItems: 'center', gap: 14}, badge: {width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paleGreen},
  number: {fontWeight: '700', color: colors.green}, student: {flex: 1, gap: 5}, name: {fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.ink}, register: {fontSize: 12, lineHeight: 18, color: colors.muted},
});
