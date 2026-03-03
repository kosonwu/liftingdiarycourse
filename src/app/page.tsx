import { SignedIn, SignedOut, SignUpButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col items-center justify-center py-32 px-8">
        <SignedOut>
          <div className="flex flex-col items-center gap-6 text-center">
            <h1 className="text-5xl font-bold tracking-tight text-black dark:text-zinc-50">
              Welcome to Lifting Diary
            </h1>
            <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Track your workouts, monitor your progress, and achieve your fitness goals.
              Sign up to get started.
            </p>
            <SignUpButton mode="modal">
              <button className="mt-4 px-8 py-3 text-base font-medium bg-black text-white rounded-lg hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200">
                Get Started
              </button>
            </SignUpButton>
          </div>
        </SignedOut>
        <SignedIn>
          <div className="flex flex-col items-center gap-6 text-center">
            <h1 className="text-5xl font-bold tracking-tight text-black dark:text-zinc-50">
              Welcome Back!
            </h1>
            <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Ready to log your workouts and track your progress?
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
              <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <h2 className="text-xl font-semibold mb-2 text-black dark:text-zinc-50">
                  New Workout
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Start tracking your exercises
                </p>
              </div>
              <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <h2 className="text-xl font-semibold mb-2 text-black dark:text-zinc-50">
                  View Progress
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  See your workout history
                </p>
              </div>
            </div>
          </div>
        </SignedIn>
      </main>
    </div>
  );
}
