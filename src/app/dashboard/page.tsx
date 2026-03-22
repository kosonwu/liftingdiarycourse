import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getWorkoutsForDate } from "@/data/workouts";
import DashboardDatePicker from "@/components/dashboard-date-picker";

function formatDate(date: Date): string {
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
      ? "nd"
      : day % 10 === 3 && day !== 13
      ? "rd"
      : "th";
  return `${day}${suffix} ${format(date, "MMM yyyy")}`;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date: dateParam } = await searchParams;
  const date = dateParam ?? format(new Date(), "yyyy-MM-dd");
  const workoutRecords = await getWorkoutsForDate(date);
  const displayDate = new Date(date + "T00:00:00");

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <Button asChild>
          <Link href={`/dashboard/workout/new?date=${date}`}>Log New Workout</Link>
        </Button>
      </div>

      <DashboardDatePicker date={date} />

      <section>
        <h3 className="text-lg font-medium mb-4">
          Workouts on {formatDate(displayDate)}
        </h3>

        {workoutRecords.length === 0 ? (
          <p className="text-muted-foreground text-sm">No workouts recorded for this date.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {workoutRecords.map((record) => (
              <Link key={record.id} href={`/dashboard/workout/${record.id}`}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{record.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {record.exercises.map((exercise, i) => (
                      <li key={i} className="flex items-start justify-between text-sm">
                        <span className="font-medium w-36">{exercise.name}</span>
                        <span className="text-muted-foreground">
                          {exercise.sets.map((s, j) => (
                            <span key={j}>
                              {j > 0 && " · "}
                              {s.reps} reps
                              {s.weight && Number(s.weight) > 0 ? ` @ ${s.weight} kg` : ""}
                            </span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
