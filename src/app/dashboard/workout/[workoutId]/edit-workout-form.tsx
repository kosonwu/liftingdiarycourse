"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateWorkoutAction } from "./actions";

type EditWorkoutFormProps = {
  id: number;
  name: string;
  date: string;
};

export default function EditWorkoutForm({ id, name, date }: EditWorkoutFormProps) {
  const [workoutName, setWorkoutName] = useState(name);
  const [workoutDate, setWorkoutDate] = useState(date);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);
    try {
      const { date: updatedDate } = await updateWorkoutAction(id, workoutName, workoutDate);
      router.push(`/dashboard?date=${updatedDate}`);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Workout Name</Label>
        <Input
          id="name"
          type="text"
          placeholder="e.g. Leg Day"
          value={workoutName}
          onChange={(e) => setWorkoutName(e.target.value)}
          maxLength={255}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={workoutDate}
          onChange={(e) => setWorkoutDate(e.target.value)}
          required
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
