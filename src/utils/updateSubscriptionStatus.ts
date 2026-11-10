import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";

const updateSubscriptionStatus = async () => {
  const logs: string[] = [];
  const log = (msg: string) => { console.log(msg); logs.push(msg); };
  const errorLog = (msg: string) => { console.error(msg); logs.push(msg); };

  try {
    await dbConnect();
    log("Connected to DB for subscription check.");

    // Calculate date 3 days ago
    const currentDate = new Date();
    const threeDaysAgo = new Date(currentDate);
    threeDaysAgo.setDate(currentDate.getDate() - 3);

    // ISO String for comparison (assuming subscriptionEnd is stored as ISO String in DB)
    const cutoffDate = threeDaysAgo.toISOString();
    log(`Checking for subscriptions ending before: ${cutoffDate}`);

    // Find and update users whose subscription ended more than 3 days ago
    // NOTE: Ensure subscriptionEnd is a Date object in DB if comparing with Date objects, 
    // or ensure string format consistency if using strings.
    // Based on recent migration, we assume Date objects or comparable strings.
    const result = await User.updateMany(
      {
        subscriptionEnd: { $lt: cutoffDate },
        subscriptionStatus: { $ne: 'expired' }
      },
      {
        $set: {
          subscriptionPlan: 'Free',
          subscriptionStatus: 'expired',
          subscriptionCredits: 0,
          subscriptionCreditUnits: 0,
        },
        $inc: { subscriptionCreditsRevision: 1 },
      }
    );

    if (result.modifiedCount > 0) {
      log(`✅ EXPIRED: ${result.modifiedCount} users marked as expired.`);
    } else {
      log(`ℹ️  No users found with expired subscriptions (outside grace period).`);
    }

    return { success: true, logs };

  } catch (error: any) {
    errorLog("❌ Error updating subscription statuses: " + error);
    return { success: false, logs: [`❌ Error: ${error.message}`] };
  }
};

export default updateSubscriptionStatus;
