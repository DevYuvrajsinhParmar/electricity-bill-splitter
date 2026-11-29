import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [GitHub],
  pages: { signIn: "/admin/sign-in" },
  session: { strategy: "jwt" },
  callbacks: {
    signIn({ account, profile }) {
      const adminGitHubId = process.env.ADMIN_GITHUB_ID;

      return Boolean(
        adminGitHubId &&
        account?.provider === "github" &&
        profile?.id !== undefined &&
        String(profile.id) === adminGitHubId,
      );
    },
  },
});
