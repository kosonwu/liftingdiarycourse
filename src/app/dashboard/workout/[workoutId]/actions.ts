"use server";

import { z } from "zod";
import { updateWorkout } from "@/data/workouts";

const updateWorkoutSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1).max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a valid date in YYYY-MM-DD format"),
});

export async function updateWorkoutAction(
  id: number,
  name: string,
  date: string
): Promise<{ date: string }> {
  const validated = updateWorkoutSchema.parse({ id, name, date });
  await updateWorkout(validated.id, validated.name, validated.date);
  return { date: validated.date };
}
