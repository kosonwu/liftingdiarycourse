import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { workouts, workoutExercises, exercises, sets } from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";

export async function createWorkout(name: string, date: string): Promise<number> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [workout] = await db
    .insert(workouts)
    .values({ userId, name, date })
    .returning({ id: workouts.id });

  return workout.id;
}

export type WorkoutWithExercises = {
  id: number;
  title: string;
  exercises: {
    name: string;
    sets: { reps: number | null; weight: string | null }[];
  }[];
};

export async function getWorkoutById(id: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [workout] = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)));

  return workout ?? null;
}

export async function updateWorkout(id: number, name: string, date: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await db
    .update(workouts)
    .set({ name, date })
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)));
}

export async function getWorkoutsForDate(date: string): Promise<WorkoutWithExercises[]> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const userWorkouts = await db
    .select()
    .from(workouts)
    .where(and(eq(workouts.userId, userId), eq(workouts.date, date)));

  if (userWorkouts.length === 0) return [];

  const workoutIds = userWorkouts.map((w) => w.id);

  const weRows = await db
    .select({
      workoutExerciseId: workoutExercises.id,
      workoutId: workoutExercises.workoutId,
      order: workoutExercises.order,
      exerciseName: exercises.name,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(inArray(workoutExercises.workoutId, workoutIds))
    .orderBy(workoutExercises.order);

  const weIds = weRows.map((we) => we.workoutExerciseId);

  const setRows =
    weIds.length > 0
      ? await db
          .select()
          .from(sets)
          .where(inArray(sets.workoutExerciseId, weIds))
          .orderBy(sets.setNumber)
      : [];

  return userWorkouts.map((workout) => ({
    id: workout.id,
    title: workout.name ?? "Untitled Workout",
    exercises: weRows
      .filter((we) => we.workoutId === workout.id)
      .map((we) => ({
        name: we.exerciseName,
        sets: setRows
          .filter((s) => s.workoutExerciseId === we.workoutExerciseId)
          .map((s) => ({ reps: s.reps, weight: s.weight })),
      })),
  }));
}
