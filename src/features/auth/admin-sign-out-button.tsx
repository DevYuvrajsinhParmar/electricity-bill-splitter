import { signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export function AdminSignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}
    >
      <Button type="submit" variant="outline" size="lg">
        Sign out
      </Button>
    </form>
  );
}
