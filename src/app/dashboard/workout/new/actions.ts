"use server";

import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a valid date in YYYY-MM-DD format"),
});

export async function createWorkoutAction(name: string, date: string): Promise<{ date: string }> {
  const { name: validatedName, date: validatedDate } = createWorkoutSchema.parse({ name, date });
  await createWorkout(validatedName, validatedDate);
  return { date: validatedDate };
}
