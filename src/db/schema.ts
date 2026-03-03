import {
  pgTable,
  integer,
  smallint,
  varchar,
  numeric,
  timestamp,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// exercises
export const exercises = pgTable(
  "exercises",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("exercises_name_uidx").on(table.name),
  ]
);

// workouts
export const workouts = pgTable(
  "workouts",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    userId: varchar("user_id", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }),
    date: date("date").notNull().default(sql`CURRENT_DATE`),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("workouts_user_id_date_idx").on(table.userId, table.date),
  ]
);

// workout_exercises
export const workoutExercises = pgTable(
  "workout_exercises",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    workoutId: integer("workout_id").notNull().references(() => workouts.id, { onDelete: "cascade" }),
    exerciseId: integer("exercise_id").notNull().references(() => exercises.id, { onDelete: "restrict" }),
    order: smallint("order").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("workout_exercises_workout_order_uidx").on(table.workoutId, table.order),
  ]
);

// sets
export const sets = pgTable(
  "sets",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    workoutExerciseId: integer("workout_exercise_id").notNull().references(() => workoutExercises.id, { onDelete: "cascade" }),
    setNumber: smallint("set_number").notNull(),
    reps: smallint("reps"),
    weight: numeric("weight", { precision: 8, scale: 3 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sets_workout_exercise_set_number_uidx").on(table.workoutExerciseId, table.setNumber),
  ]
);

// Inferred types for use in server actions / API routes
export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;
export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;
export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type NewWorkoutExercise = typeof workoutExercises.$inferInsert;
export type Set = typeof sets.$inferSelect;
export type NewSet = typeof sets.$inferInsert;
