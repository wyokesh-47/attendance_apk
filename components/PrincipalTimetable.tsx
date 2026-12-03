import {MaterialCommunityIcons} from './icons';
import {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {DEPARTMENTS, HOUR_SCHEDULES, HOURS, STUDY_YEARS} from '@/data/demoData';
import {getPrincipalTimetable} from '@/data/principalTimetable';
import {getPrincipalAttendanceSummary} from '@/data/principalAttendanceSummary';
import {colors} from '@/components/ui';
import type {CloudClass, CloudSummary} from '@/types/management';

type Props = {
  dateLabel: string;
  classes: CloudClass[];
  summaries: CloudSummary[];
  enrollmentCounts: Record<string, number>;
  onOpenClass: (classId: string, hour: number) => void;
};

const hourTimes = HOURS.map((hour) => HOUR_SCHEDULES[hour].time);
const HOUR_WIDTH = 148;
const DEPARTMENT_WIDTH = 98;
const YEAR_WIDTH = 44;
const SUMMARY_WIDTH = 82;
const ATTENDANCE_STATUS_WIDTH = 40;
const ATTENDANCE_DEPARTMENT_WIDTH = 96;
const ATTENDANCE_YEAR_WIDTH = 44;

export function PrincipalTimetable({dateLabel, classes, summaries, enrollmentCounts, onOpenClass}: Props) {
  const [dayOrder, setDayOrder] = useState(1);
  const attendanceSummary = getPrincipalAttendanceSummary(classes, summaries, enrollmentCounts);
  const rows = DEPARTMENTS.flatMap((department) =>
    STUDY_YEARS.map((_, index) => {
      const year = index + 1;
      const bcaSecondYear = department.code === 'BCA' && year === 2;
      const periods = getPrincipalTimetable(bcaSecondYear ? 'BCA' : `${department.code}_DEMO`, dayOrder);
      const classroom = bcaSecondYear
        ? classes.find((item) => item.departments.code === 'BCA' &&
          item.study_year === 2 && item.section === 'A')
        : undefined;
      return {department, year, bcaSecondYear, periods, classroom};
    }),
  );

  return <View style={styles.section}>
    <View style={styles.headingRow}>
      <View style={styles.headingCopy}>
        <Text style={styles.heading}>Class timetable</Text>
        <Text style={styles.subtitle}>Department-wise schedule · Day Order {dayOrder}</Text>
      </View>
      <View style={styles.dateBadge}>
        <MaterialCommunityIcons name="calendar-month-outline" size={15} color={colors.green} />
        <Text style={styles.dateText}>{dateLabel}</Text>
      </View>
    </View>

    <View style={styles.dayRow}>
      <Text style={styles.dayLabel}>Day order</Text>
      {[1, 2, 3, 4, 5].map((day) => <Pressable key={day} accessibilityRole="button"
        accessibilityState={{selected: dayOrder === day}} accessibilityLabel={`Select day order ${day}`}
        onPress={() => setDayOrder(day)} style={[styles.dayChoice, dayOrder === day && styles.selectedDay]}>
        <Text style={[styles.dayText, dayOrder === day && styles.selectedDayText]}>{day}</Text>
      </Pressable>)}
      <View style={styles.manualBadge}>
        <MaterialCommunityIcons name="gesture-tap" size={15} color="#6547C8" />
        <Text style={styles.manualText}>Manual</Text>
      </View>
    </View>

    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={[styles.legendIcon, styles.submittedLegend]}><MaterialCommunityIcons name="check" size={13} color={colors.white} /></View>
        <Text style={styles.legendText}>Attendance submitted</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendIcon, styles.pendingLegend]}><MaterialCommunityIcons name="close" size={13} color={colors.white} /></View>
        <Text style={styles.legendText}>Not submitted</Text>
      </View>
    </View>

    <Text style={styles.scrollHint}>Swipe sideways to view all hours and submission totals</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator>
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <View style={[styles.departmentHeader, styles.headerCell]}>
            <Text style={styles.headerTitle}>Department</Text>
          </View>
          <View style={[styles.yearHeader, styles.headerCell]}>
            <Text style={styles.headerTitle}>Year</Text>
          </View>
          {HOURS.map((hour, index) => <View key={hour} style={[styles.hourHeader, styles.headerCell]}>
            <Text style={styles.headerTitle}>Hour {index + 1}</Text>
            <Text style={styles.headerSubtitle}>{hourTimes[index]}</Text>
          </View>)}
          <View style={[styles.summaryHeaderCell, styles.headerCell]}>
            <Text style={styles.headerTitle}>Submitted</Text>
            <Text style={styles.headerSubtitle}>Out of 5</Text>
          </View>
          <View style={[styles.summaryHeaderCell, styles.headerCell]}>
            <Text style={styles.headerTitle}>Not submitted</Text>
            <Text style={styles.headerSubtitle}>Out of 5</Text>
          </View>
        </View>

        {DEPARTMENTS.map((department) => <View key={department.code} style={styles.departmentGroup}>
          <View style={[styles.departmentGroupCell, department.code === 'BCA' && styles.focusClassCell]}>
            <Text style={styles.departmentName}>{department.name}</Text>
          </View>
          <View style={styles.departmentYearRows}>
            {rows.filter((row) => row.department.code === department.code).map(({year, bcaSecondYear, periods, classroom}) =>
              <View key={`${department.code}-${year}`} style={styles.tableRow}>
                <View style={[styles.yearCell, bcaSecondYear && styles.focusYearCell]}>
                  <Text style={styles.yearName}>{['I', 'II', 'III'][year - 1]}</Text>
                  {bcaSecondYear
                    ? <Text style={styles.actualBadge}>LIVE</Text>
                    : <Text style={styles.demoBadge}>DEMO</Text>}
                </View>
                {periods.map((period, index) => {
                  const hour = index + 1;
                  const submitted = bcaSecondYear && Boolean(classroom) && summaries.some((summary) =>
                    summary.class_id === classroom?.id && summary.hour === hour && summary.status === 'submitted');
                  const backgroundColor = submitted ? '#16834A' : '#C93636';
                  const cell = <View style={[styles.periodCell, {backgroundColor}]}>
                    <View style={styles.periodHeading}>
                      <Text style={styles.periodLabel}>Period {['I', 'II', 'III', 'IV', 'V'][index]}</Text>
                      <MaterialCommunityIcons name={submitted ? 'check-circle' : 'close-circle'} size={18} color={colors.white} />
                    </View>
                    <Text numberOfLines={3} style={styles.subject}>{period.subject}</Text>
                    <Text numberOfLines={1} style={styles.subjectCode}>{period.subjectCode}</Text>
                    <Text numberOfLines={2} style={styles.staff}>{period.staff}</Text>
                    <Text style={styles.statusText}>{bcaSecondYear
                      ? classroom ? submitted ? 'Submitted' : 'Not submitted' : 'Class unavailable'
                      : 'Demo detail'}</Text>
                  </View>;
                  return bcaSecondYear && classroom
                    ? <Pressable key={hour} accessibilityRole="button"
                      accessibilityLabel={`${department.name} ${STUDY_YEARS[year - 1]}, ${period.subject}, ${submitted ? 'attendance submitted' : 'not submitted'}`}
                      onPress={() => onOpenClass(classroom.id, hour)} style={styles.periodCellWrap}>{cell}</Pressable>
                    : <View key={hour} style={styles.periodCellWrap}>{cell}</View>;
                })}
                {(() => {
                  let rowSubmitted = 0;
                  if (bcaSecondYear && classroom) {
                    rowSubmitted = HOURS.filter((_, index) => summaries.some((summary) =>
                      summary.class_id === classroom.id &&
                      summary.hour === index + 1 &&
                      summary.status === 'submitted')).length;
                  }
                  const rowNotSubmitted = 5 - rowSubmitted;
                  return <>
                    <View style={[styles.rowSummaryCell, styles.rowSubmittedSummary]}>
                      <MaterialCommunityIcons name="check-circle" size={18} color="#16834A" />
                      <Text style={styles.rowSubmittedCount}>{rowSubmitted}</Text>
                      <Text style={styles.rowSummaryLabel}>Submitted</Text>
                    </View>
                    <View style={[styles.rowSummaryCell, styles.rowPendingSummary]}>
                      <MaterialCommunityIcons name="close-circle" size={18} color="#C93636" />
                      <Text style={styles.rowPendingCount}>{rowNotSubmitted}</Text>
                      <Text style={styles.rowSummaryLabel}>Not submitted</Text>
                    </View>
                  </>;
                })()}
              </View>,
            )}
          </View>
        </View>)}
      </View>
    </ScrollView>
    <Text style={styles.note}>Only BCA Second Year attendance is connected to live records. Other rows show sample timetable and staff information.</Text>

    <View style={styles.attendanceSection}>
      <View style={styles.studentCountCard}>
        <Text style={styles.studentCountTitle}>TOTAL COUNT OF STUDENTS</Text>
        <Text style={styles.studentCountValue}>{attendanceSummary.totalStudents}</Text>
      </View>
      <View style={styles.attendanceLegend}>
        <Text style={styles.attendanceLegendText}>P - Present</Text>
        <Text style={styles.attendanceLegendText}>A - Absent</Text>
        <Text style={styles.attendanceLegendText}>IL - Informed leave</Text>
        <Text style={styles.attendanceLegendText}>OD - On-duty</Text>
      </View>
      <Text style={styles.scrollHint}>Swipe sideways to view each hour and the totals</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={styles.attendanceTable}>
          <View style={styles.attendanceHeader}>
            <View style={[styles.attendanceDepartmentCell, styles.attendanceHeaderCell]}>
              <Text style={styles.headerTitle}>Department</Text>
            </View>
            <View style={[styles.attendanceYearCell, styles.attendanceHeaderCell]}>
              <Text style={styles.headerTitle}>Year</Text>
            </View>
            {[1, 2, 3, 4, 5].map((hour) =>
              <View key={hour} style={styles.attendanceHourGroup}>
                <Text style={styles.attendanceHourTitle}>Hour {hour}</Text>
                <View style={styles.attendanceStatusHeader}>
                  {['P', 'A', 'IL', 'OD'].map((status) =>
                    <Text key={status} style={styles.attendanceStatusLabel}>{status}</Text>,
                  )}
                </View>
              </View>,
            )}
            <View style={styles.attendanceHourGroup}>
              <Text style={styles.attendanceHourTitle}>Total</Text>
              <View style={styles.attendanceStatusHeader}>
                {['P', 'A', 'IL', 'OD'].map((status) =>
                  <Text key={status} style={styles.attendanceStatusLabel}>{status}</Text>,
                )}
              </View>
            </View>
          </View>

          {DEPARTMENTS.map((department) => {
            const departmentRows = attendanceSummary.rows.filter((row) => row.department.code === department.code);
            return <View key={department.code} style={styles.attendanceDepartmentGroup}>
              <View style={styles.attendanceDepartmentNameCell}>
                <Text style={styles.departmentName}>{department.name}</Text>
              </View>
              <View>
                {departmentRows.map((row) =>
                  <View key={`${department.code}-${row.year}`} style={styles.attendanceRow}>
                    <View style={styles.attendanceYearNameCell}>
                      <Text style={styles.yearName}>{['I', 'II', 'III'][row.year - 1]}</Text>
                    </View>
                    {row.hours.map((hourCounts, index) =>
                      <View key={`${row.year}-${index}`} style={styles.attendanceHourCell}>
                        {[hourCounts.present, hourCounts.absent, hourCounts.informed_leave, hourCounts.od].map((value, statusIndex) =>
                          <Text key={statusIndex} style={styles.attendanceValue}>{value}</Text>,
                        )}
                      </View>,
                    )}
                    <View style={[styles.attendanceHourCell, styles.attendanceTotalCell]}>
                      {[row.total.present, row.total.absent, row.total.informed_leave, row.total.od].map((value, index) =>
                        <Text key={index} style={[styles.attendanceValue, styles.attendanceTotalValue]}>{value}</Text>,
                      )}
                    </View>
                  </View>,
                )}
              </View>
            </View>;
          })}
          <View style={[styles.attendanceRow, styles.attendanceGrandTotalRow]}>
            <View style={styles.attendanceDepartmentNameCell}>
              <Text style={styles.departmentName}>Total</Text>
            </View>
            <View style={styles.attendanceYearNameCell} />
            {[1, 2, 3, 4, 5].map((hour) =>
              <View key={hour} style={styles.attendanceHourCell}>
                {(['present', 'absent', 'informed_leave', 'od'] as const).map((status) =>
                  <Text key={status} style={[styles.attendanceValue, styles.attendanceTotalValue]}>
                    {attendanceSummary.rows.reduce((sum, row) => sum + row.hours[hour - 1][status], 0)}
                  </Text>,
                )}
              </View>,
            )}
            <View style={[styles.attendanceHourCell, styles.attendanceTotalCell]}>
              {[attendanceSummary.total.present, attendanceSummary.total.absent,
                attendanceSummary.total.informed_leave, attendanceSummary.total.od].map((value, index) =>
                <Text key={index} style={[styles.attendanceValue, styles.attendanceTotalValue]}>{value}</Text>,
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      <Text style={styles.note}>Counts update with live attendance, including marks in sessions that have not yet been submitted.</Text>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  section: {gap: 14, marginTop: 8},
  headingRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10},
  headingCopy: {flex: 1, minWidth: 180, gap: 3},
  heading: {fontSize: 20, lineHeight: 27, fontWeight: '800', color: colors.ink},
  subtitle: {fontSize: 12, lineHeight: 18, color: colors.muted},
  dateBadge: {flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: '#E8F3FA'},
  dateText: {fontSize: 11, fontWeight: '700', color: colors.green},
  dayRow: {flexDirection: 'row', alignItems: 'center', gap: 7},
  dayLabel: {fontSize: 11, fontWeight: '700', color: colors.muted, marginRight: 2},
  dayChoice: {width: 28, height: 30, borderRadius: 9, borderWidth: 1, borderColor: '#E0E5EF', alignItems: 'center', justifyContent: 'center'},
  selectedDay: {borderColor: '#7357D9', backgroundColor: '#F3F0FF'},
  dayText: {fontSize: 12, fontWeight: '700', color: colors.muted},
  selectedDayText: {color: '#6547C8'},
  manualBadge: {flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 10, backgroundColor: '#F3F0FF'},
  manualText: {fontSize: 10, fontWeight: '700', color: '#6547C8'},
  legend: {flexDirection: 'row', flexWrap: 'wrap', gap: 14},
  legendItem: {flexDirection: 'row', alignItems: 'center', gap: 5},
  legendIcon: {width: 18, height: 18, borderRadius: 5, alignItems: 'center', justifyContent: 'center'},
  submittedLegend: {backgroundColor: '#16834A'},
  pendingLegend: {backgroundColor: '#C93636'},
  legendText: {fontSize: 10, color: colors.muted},
  scrollHint: {fontSize: 10, color: colors.muted, marginBottom: -8},
  table: {borderRadius: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#DDE4EB'},
  tableHeader: {flexDirection: 'row', backgroundColor: '#EAF3FA'},
  headerCell: {height: 54, justifyContent: 'center', paddingHorizontal: 8, borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  departmentHeader: {width: DEPARTMENT_WIDTH},
  yearHeader: {width: YEAR_WIDTH, alignItems: 'center'},
  hourHeader: {width: HOUR_WIDTH, alignItems: 'center'},
  summaryHeaderCell: {width: SUMMARY_WIDTH, alignItems: 'center'},
  headerTitle: {fontSize: 11, fontWeight: '800', color: colors.ink},
  headerSubtitle: {fontSize: 9, lineHeight: 13, textAlign: 'center', color: colors.muted, marginTop: 2},
  departmentGroup: {flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#DDE4EB'},
  departmentGroupCell: {width: DEPARTMENT_WIDTH, justifyContent: 'center', padding: 8, backgroundColor: '#F8FAFC', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  departmentYearRows: {flex: 1},
  tableRow: {flexDirection: 'row', minHeight: 117, borderBottomWidth: 1, borderBottomColor: '#DDE4EB'},
  yearCell: {width: YEAR_WIDTH, justifyContent: 'center', alignItems: 'center', gap: 4, padding: 3, backgroundColor: '#F8FAFC', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  focusClassCell: {backgroundColor: '#EAF6FF'},
  focusYearCell: {backgroundColor: '#EAF6FF'},
  departmentName: {fontSize: 11, lineHeight: 15, fontWeight: '800', color: colors.ink},
  yearName: {fontSize: 11, lineHeight: 14, fontWeight: '800', color: colors.ink},
  actualBadge: {alignSelf: 'center', fontSize: 7, lineHeight: 10, fontWeight: '800', color: '#1769AA', backgroundColor: '#D8EBFA', paddingHorizontal: 4, borderRadius: 5},
  demoBadge: {alignSelf: 'flex-start', fontSize: 8, lineHeight: 12, fontWeight: '800', color: '#805B13', backgroundColor: '#FFF0C2', paddingHorizontal: 5, borderRadius: 5},
  periodCellWrap: {width: HOUR_WIDTH, padding: 4, borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  rowSummaryCell: {width: SUMMARY_WIDTH, alignItems: 'center', justifyContent: 'center', gap: 4, borderRightWidth: 1, borderRightColor: '#DDE4EB', paddingHorizontal: 5},
  rowSubmittedSummary: {backgroundColor: '#ECFDF3'},
  rowPendingSummary: {backgroundColor: '#FEF3F2'},
  rowSubmittedCount: {fontSize: 20, lineHeight: 24, fontWeight: '800', color: '#16834A'},
  rowPendingCount: {fontSize: 20, lineHeight: 24, fontWeight: '800', color: '#C93636'},
  rowSummaryLabel: {fontSize: 8, lineHeight: 11, textAlign: 'center', fontWeight: '700', color: colors.muted},
  periodCell: {flex: 1, minHeight: 107, borderRadius: 9, padding: 7, justifyContent: 'center', gap: 3},
  periodHeading: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  periodLabel: {fontSize: 9, fontWeight: '800', color: '#FFFFFFE8'},
  subject: {fontSize: 10, lineHeight: 13, fontWeight: '800', color: colors.white},
  subjectCode: {fontSize: 8, lineHeight: 11, color: '#FFFFFFE8'},
  staff: {fontSize: 9, lineHeight: 12, color: colors.white},
  statusText: {fontSize: 8, lineHeight: 11, fontWeight: '800', color: colors.white},
  summarySection: {gap: 8},
  summaryHeading: {fontSize: 17, lineHeight: 23, fontWeight: '800', color: colors.ink},
  summarySubtitle: {fontSize: 10, lineHeight: 15, color: colors.muted, marginTop: -5},
  summaryTable: {borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#DDE4EB'},
  summaryHeader: {minHeight: 42, flexDirection: 'row', alignItems: 'center', backgroundColor: '#EAF3FA', borderBottomWidth: 1, borderBottomColor: '#DDE4EB'},
  summaryHeaderText: {fontSize: 10, lineHeight: 14, textAlign: 'center', fontWeight: '800', color: colors.ink},
  summaryHourColumn: {width: '36%'},
  summaryCountColumn: {width: '32%', borderLeftWidth: 1, borderLeftColor: '#DDE4EB'},
  summaryRow: {minHeight: 58, flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: '#DDE4EB'},
  summaryHourCell: {justifyContent: 'center', paddingHorizontal: 10},
  summaryHour: {fontSize: 11, lineHeight: 15, fontWeight: '800', color: colors.ink},
  summaryTime: {fontSize: 8, lineHeight: 12, color: colors.muted},
  summaryCountCell: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5},
  summarySubmittedCell: {backgroundColor: '#ECFDF3'},
  summaryPendingCell: {backgroundColor: '#FEF3F2'},
  summaryCount: {fontSize: 16, lineHeight: 20, fontWeight: '800'},
  summarySubmittedText: {color: '#16834A'},
  summaryPendingText: {color: '#C93636'},
  summaryFooter: {borderBottomWidth: 0, backgroundColor: '#F8FAFC'},
  attendanceSection: {gap: 10, marginTop: 6},
  studentCountCard: {alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 13, borderRadius: 13, backgroundColor: '#EAF6FF'},
  studentCountTitle: {fontSize: 13, fontWeight: '800', color: colors.ink},
  studentCountValue: {fontSize: 22, lineHeight: 28, fontWeight: '800', color: colors.green},
  attendanceLegend: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 5},
  attendanceLegendText: {fontSize: 11, fontWeight: '600', color: colors.muted},
  attendanceTable: {borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#DDE4EB'},
  attendanceHeader: {flexDirection: 'row', minHeight: 54, backgroundColor: '#EAF3FA'},
  attendanceHeaderCell: {justifyContent: 'center', alignItems: 'center', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  attendanceDepartmentCell: {width: ATTENDANCE_DEPARTMENT_WIDTH, paddingHorizontal: 5},
  attendanceYearCell: {width: ATTENDANCE_YEAR_WIDTH},
  attendanceHourGroup: {width: ATTENDANCE_STATUS_WIDTH * 4, justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  attendanceHourTitle: {height: 25, textAlign: 'center', textAlignVertical: 'center', fontSize: 10, fontWeight: '800', color: colors.ink},
  attendanceStatusHeader: {height: 28, flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#DDE4EB'},
  attendanceStatusLabel: {width: ATTENDANCE_STATUS_WIDTH, textAlign: 'center', textAlignVertical: 'center', fontSize: 10, fontWeight: '800', color: colors.muted},
  attendanceDepartmentGroup: {flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#DDE4EB'},
  attendanceDepartmentNameCell: {width: ATTENDANCE_DEPARTMENT_WIDTH, minHeight: 42, justifyContent: 'center', paddingHorizontal: 7, backgroundColor: '#F8FAFC', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  attendanceYearNameCell: {width: ATTENDANCE_YEAR_WIDTH, minHeight: 42, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  attendanceRow: {flexDirection: 'row', minHeight: 42, borderBottomWidth: 1, borderBottomColor: '#DDE4EB'},
  attendanceHourCell: {width: ATTENDANCE_STATUS_WIDTH * 4, minHeight: 42, flexDirection: 'row', alignItems: 'center', borderRightWidth: 1, borderRightColor: '#DDE4EB'},
  attendanceValue: {width: ATTENDANCE_STATUS_WIDTH, textAlign: 'center', fontSize: 10, color: colors.ink},
  attendanceTotalCell: {backgroundColor: '#F1F7FB'},
  attendanceTotalValue: {fontWeight: '800', color: colors.green},
  attendanceGrandTotalRow: {borderTopWidth: 1, borderTopColor: '#AAB8C5', borderBottomWidth: 0, backgroundColor: '#EAF3FA'},
  note: {fontSize: 10, lineHeight: 15, color: colors.muted},
});
