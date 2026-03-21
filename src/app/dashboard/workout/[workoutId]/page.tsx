import { notFound } from "next/navigation";
import { getWorkoutById } from "@/data/workouts";
import EditWorkoutForm from "./edit-workout-form";

type EditWorkoutPageProps = {
  params: Promise<{ workoutId: string }>;
};

export default async function EditWorkoutPage({ params }: EditWorkoutPageProps) {
  const { workoutId } = await params;
  const id = parseInt(workoutId, 10);

  if (isNaN(id)) notFound();

  const workout = await getWorkoutById(id);
  if (!workout) notFound();

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-semibold mb-6">Edit Workout</h2>
      <EditWorkoutForm
        id={workout.id}
        name={workout.name ?? ""}
        date={workout.date}
      />
    </main>
  );
}
