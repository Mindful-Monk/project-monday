import dbConnect from "@/dbConnect/dbConnect";
import { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import GitHubProvider from "next-auth/providers/github";
import User from "@/models/user.model"
import { headers } from "next/headers";
import { getCountryFromIp } from "@/lib/getCountryFromIp";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ profile }) {
      console.log(profile);

      if (!profile || !profile.email) {
        console.log("Google profile is missing or invalid");
        return false;
      }

      const forwarded = (await headers()).get('x-forwarded-for');
      const ip = forwarded?.split(',')[0] ?? '127.0.0.1';

      let userCountryCode = await getCountryFromIp(ip);

      let defaultCredits;
      if (userCountryCode === 'IN' || userCountryCode === 'PK' || userCountryCode === 'BD') {
        defaultCredits = process.env.INDIA_FREE_CREDITS_START;
      } else {
        defaultCredits = process.env.FREE_CREDITS_START;
      }

      try {
        await dbConnect();

        // Check if user exists in the database
        const userExist = await User.findOne({ email: profile.email });
        if (!userExist) {
          // Create a new user
          console.log(profile);

          // Discord uses 'image_url' or constructs avatar from id+avatar hash
          const avatar = (profile as any).picture || (profile as any).image_url || profile.image;

          await User.create({
            email: profile.email,
            name: profile.name,
            avatar: avatar,
            credits: defaultCredits || 0, // Default credits for new users
          });
        }
        return true;
      } catch (error) {
        console.log("Failed signin via google auth ", error);
        return false; // Deny sign-in
      }
    },


    async session({ session }) {
      if (!session.user || !session.user.email) return session;

      try {
        await dbConnect();

        // Fetch user data from the database
        const sessionUser = await User.findOne({ email: session.user.email });
        if (sessionUser) {
          session.user.id = sessionUser._id.toString(); // Add the user's database ID to the session
          session.user.credits = sessionUser.credits;
          session.user.subscriptionCredits = sessionUser.subscriptionCredits;
          session.user.subscriptionStatus = sessionUser.subscriptionStatus;
          session.user.subscriptionPlan = sessionUser.subscriptionPlan;
          session.user.isSuperUser = sessionUser.isSuperUser;
          session.user.imageEditUsed = sessionUser.imageEditUsed;
        }
        return session;
      } catch (error) {
        console.error("Failed to fetch session data:", error);
        return session;
      }
    },
  },

  pages: {
    signIn: "/login", // Custom sign-in page
  },
  session: {
    strategy: "jwt", // Use JWT-based sessions
  },
  secret: process.env.NEXTAUTH_SECRET, // Secret for encrypting tokens
};