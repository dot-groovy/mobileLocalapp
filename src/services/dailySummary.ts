import type { SQLiteDatabase } from 'expo-sqlite';
import { getActivitySegments, getVisits, upsertDailySummary } from '@/src/database/queries';
import { getDayStart, getDayEnd, getDateString } from '@/src/utils/time';

export async function recalculateDailySummary(
  db: SQLiteDatabase,
  dateString?: string
): Promise<void> {
  const date = dateString ?? getDateString();
  const start = getDayStart(date);
  const end = getDayEnd(date);

  const visits = await getVisits(db, start, end);
  const segments = await getActivitySegments(db, start, end);

  let walkingDistanceKm = 0;
  let walkingMin = 0;
  let drivingMin = 0;
  let stationaryMin = 0;

  for (const segment of segments) {
    const overlapStart = Math.max(start, segment.start_at);
    const overlapEnd = Math.min(end, segment.end_at);
    const overlapMs = Math.max(0, overlapEnd - overlapStart);
    const fullDurationMs = segment.end_at - segment.start_at;
    if (overlapMs === 0 || fullDurationMs <= 0) continue;

    const durationMin = overlapMs / 60000;
    const fraction = overlapMs / fullDurationMs;
    if (segment.mode === 'walking') {
      walkingMin += durationMin;
      walkingDistanceKm += segment.distance_km * fraction;
    } else if (segment.mode === 'driving') {
      drivingMin += durationMin;
    } else if (segment.mode === 'stationary') {
      stationaryMin += durationMin;
    }
  }

  const completedVisits = visits.filter(v => v.departure_at !== null);

  await upsertDailySummary(db, {
    date,

    total_distance_km: Math.round(walkingDistanceKm * 100) / 100,
    walking_min: Math.round(walkingMin * 100) / 100,
    driving_min: Math.round(drivingMin * 100) / 100,
    stationary_min: Math.round(stationaryMin * 100) / 100,
    places_count: completedVisits.length,
  });
}
