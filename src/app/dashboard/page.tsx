"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

type Set = {
  reps: number;
  weight: number;
};

type Exercise = {
  name: string;
  sets: Set[];
};

type WorkoutRecord = {
  id: number;
  title: string;
  exercises: Exercise[];
};

const mockRecords: WorkoutRecord[] = [
  {
    id: 1,
    title: "Morning Strength Session",
    exercises: [
      { name: "Squat", sets: [{ reps: 5, weight: 100 }, { reps: 5, weight: 100 }, { reps: 5, weight: 100 }] },
      { name: "Bench Press", sets: [{ reps: 5, weight: 80 }, { reps: 5, weight: 80 }] },
    ],
  },
  {
    id: 2,
    title: "Evening Accessory Work",
    exercises: [
      { name: "Pull-up", sets: [{ reps: 8, weight: 0 }, { reps: 7, weight: 0 }, { reps: 6, weight: 0 }] },
      { name: "Dumbbell Row", sets: [{ reps: 10, weight: 30 }, { reps: 10, weight: 30 }] },
    ],
  },
];

export default function DashboardPage() {
  const [date, setDate] = useState<Date>(new Date());
  const [open, setOpen] = useState(false);

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-semibold mb-6">Dashboard</h2>

      <div className="mb-8">
        <p className="text-sm text-muted-foreground mb-2">Select date</p>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-56 justify-start gap-2">
              <CalendarIcon className="size-4" />
              {formatDate(date)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => {
                if (d) {
                  setDate(d);
                  setOpen(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
      </div>

      <section>
        <h3 className="text-lg font-medium mb-4">
          Workouts on {formatDate(date)}
        </h3>

        {mockRecords.length === 0 ? (
          <p className="text-muted-foreground text-sm">No workouts recorded for this date.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {mockRecords.map((record) => (
              <Card key={record.id}>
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
                              {s.weight > 0 ? ` @ ${s.weight} kg` : ""}
                            </span>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
