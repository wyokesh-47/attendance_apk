import {describe, expect, it} from '@jest/globals';
import {getPrincipalTimetable} from '@/data/principalTimetable';

describe('Principal timetable', () => {
  it('uses the supplied BCA second-year day orders for periods one through five', () => {
    expect([1, 2, 3, 4, 5].map((day) => getPrincipalTimetable('BCA', day).map((period) => period.subjectCode)))
      .toEqual([
        ['23ELGE3', '22SCCACAOB2', '22SCCCA3', '22SCCCA3P', '22SCCCA3P'],
        ['CDC', 'CDC', '22SCCACAOB1', '23LCGT3', '22PELPS2'],
        ['22SCCACAOB1', '23ELGE3', '23LCGT3', '22SCCCA3', '23ELGE3'],
        ['22SCCCA3P', '22SCCCA3P', '22SNMEVC1', '22SCCACAOB1', '23LCGT3'],
        ['23LCGT3', '22SCCCA3', '22SNMEVC1', '23ELGE3', '22SCCCA3'],
      ]);
  });

  it('provides clearly named demo staff for other departments', () => {
    const timetable = getPrincipalTimetable('BSCCS', 3);
    expect(timetable).toHaveLength(5);
    expect(timetable.every((period) => period.staff.startsWith('Demo Staff '))).toBe(true);
  });

  it('rejects day orders outside one through five', () => {
    expect(() => getPrincipalTimetable('BCA', 0)).toThrow('day order');
    expect(() => getPrincipalTimetable('BCA', 6)).toThrow('day order');
  });
});
