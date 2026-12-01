// Shared display policy. Complete answer snapshots are never returned by this module.
export function resultView(attempt) {
 const percent = Number(attempt.percent);
 if (!Number.isFinite(percent) || percent < 0 || percent > 100) throw new Error('Invalid percentage');
 const view = {status: percent < 60 ? 'Fail' : 'Pass'};
 if (percent >= 60) view.percent = percent;
 if (percent <= 85) {
  view.missed = attempt.answers.filter(a => a.correct !== true && a.selectedIndex !== null).map(a => a.position);
  view.unanswered = attempt.answers.filter(a => a.selectedIndex === null).map(a => a.position);
 }
 return view;
}
export function refreshState(acceptedAt, now = Date.now()) {
 const eligibleAt = new Date(new Date(acceptedAt).getTime() + 72 * 60 * 60 * 1000);
 if (!Number.isFinite(eligibleAt.getTime())) throw new Error('Invalid acceptance time');
 return {eligibleAt: eligibleAt.toISOString(), remainingMs: Math.max(0, eligibleAt.getTime() - now), awaitingPublication: now >= eligibleAt.getTime()};
}
