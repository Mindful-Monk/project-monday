import NextAuth from "next-auth";
declare module "next-auth" {
  interface Profile {
    picture?: string; // Add the 'picture' property here
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      credits?: number;
      subscriptionCredits?: number;
      subscriptionStatus?: string;
      subscriptionPlan?: string;
      isSuperUser?: boolean;
      imageEditUsed?: number
    };
  }

  interface User {
    id: string;
    credits?: number; // Add your custom fields here
    subscriptionCredits?: number;
  }
}
