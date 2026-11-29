import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";

export default function AdminSignInPage() {
  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center px-6 py-16"
    >
      <section className="bg-card w-full max-w-sm rounded-xl border p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Administrator access
        </h1>
        <p className="text-muted-foreground mt-3 leading-7">
          Sign in with the approved GitHub account to manage electricity bills.
        </p>
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("github", { redirectTo: "/admin/bills" });
          }}
        >
          <Button type="submit" size="lg" className="w-full">
            Continue with GitHub
          </Button>
        </form>
        <p className="text-muted-foreground mt-6 text-sm leading-6">
          Family members do not need to sign in to view the public dashboard.
        </p>
      </section>
    </main>
  );
}
