import dbConnect from "@/dbConnect/dbConnect";
import type { NextAuthOptions, Session } from "next-auth";
import type { Types } from 'mongoose';
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import GitHubProvider from "next-auth/providers/github";
import User from "@/models/user.model"
import { headers } from "next/headers";
import { getCountryFromIp } from "@/lib/getCountryFromIp";
import { creditBalanceFields, getCreditBalanceUnits } from '@/lib/creditBalance';
import { fromCreditUnits, toCreditUnits } from '@/lib/credits';

type SessionUser = Pick<Session['user'], 'credits' | 'subscriptionCredits' | 'subscriptionStatus' | 'subscriptionPlan' | 'isSuperUser' | 'imageEditUsed'> & { _id: Types.ObjectId; creditUnits?: number; subscriptionCreditUnits?: number };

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

      if (!profile || !profile.email) {
        console.log("Google profile is missing or invalid");
        return false;
      }

      try {
        await dbConnect();

        // Check if user exists in the database
        const userExist = await User.findOne({ email: profile.email }).select('_id').lean();
        if (!userExist) {
          // Geolocation only affects the initial credit grant, never a returning sign-in.
          const forwarded = (await headers()).get('x-forwarded-for');
          const ip = forwarded?.split(',')[0].trim() ?? '127.0.0.1';
          const country = await getCountryFromIp(ip);
          const defaultCredits = country && ['IN', 'PK', 'BD'].includes(country)
            ? process.env.INDIA_FREE_CREDITS_START
            : process.env.FREE_CREDITS_START;
          // Create a new user

          // Discord uses 'image_url' or constructs avatar from id+avatar hash
          const avatar = (profile as any).picture || (profile as any).image_url || profile.image;

          await User.create({
            email: profile.email,
            name: profile.name,
            avatar: avatar,
            ...creditBalanceFields(toCreditUnits(Number(defaultCredits || 0)), 0),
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
        const sessionUser = await User.findOne({ email: session.user.email })
          .select('_id credits subscriptionCredits creditUnits subscriptionCreditUnits subscriptionStatus subscriptionPlan isSuperUser imageEditUsed')
          .lean<SessionUser | null>();
        if (sessionUser) {
          session.user.id = sessionUser._id.toString(); // Add the user's database ID to the session
          const balance = getCreditBalanceUnits(sessionUser);
          session.user.credits = fromCreditUnits(balance.purchased);
          session.user.subscriptionCredits = fromCreditUnits(balance.subscription);
          session.user.subscriptionStatus = sessionUser.subscriptionStatus;
          session.user.subscriptionPlan = sessionUser.subscriptionPlan;
          session.user.isSuperUser = sessionUser.isSuperUser ?? false;
          session.user.imageEditUsed = sessionUser.imageEditUsed ?? 0;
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
