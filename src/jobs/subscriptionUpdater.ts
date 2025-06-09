import cron from "node-cron";
import updateSubscriptionStatus from "@/utils/updateSubscriptionStatus";

// Schedule the job to run every hour
cron.schedule("0 * * * *", async () => {
  console.log("Running subscription status updater...");
  await updateSubscriptionStatus();
});

console.log("Cron job initialized for subscription status updates.");
