import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";

const updateSubscriptionStatus = async () => {
  try {
    await dbConnect();

    // Get current date
    const currentDate = new Date();

    // Find and update users with expired trials
    await User.updateMany(
      {
        trial_end_time: { $lte: currentDate },
        trial_status: { $ne: "ended" },
      },
      {
        $set: { trial_status: "ended" },
      }
    );

    // Find and update users with expired subscriptions
    await User.updateMany(
      {
        subscription_end_time: { $lte: currentDate },
        subscription_status: { $ne: "ended" },
      },
      {
        $set: {
          subscription_status: "ended",
          subscriptionType: "Free",
          credits: 0,
        },
      }
    );

    console.log("Subscription and trial statuses updated successfully.");
  } catch (error) {
    console.error("Error updating subscription statuses:", error);
  }
};

export default updateSubscriptionStatus;
