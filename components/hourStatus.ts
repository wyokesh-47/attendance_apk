export function getHourPresentation(marked: number, total: number, submitted: boolean) {
  return {
    complete: total > 0 && marked === total,
    submitted,
  };
}
