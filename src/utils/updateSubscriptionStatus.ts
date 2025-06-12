import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";

const updateSubscriptionStatus = async () => {
  try {
    await dbConnect();

    const currentDate = new Date();

    // End trials for users whose trial has expired
    await User.updateMany(
      {
        trial_end_time: { $lte: currentDate },
        trial_status: { $ne: "ended" },
      },
      {
        $set: { trial_status: "ended" },
      }
    );

    // For users whose trial expired and are not subscribed
    await User.updateMany(
      {
        trial_end_time: { $lte: currentDate },
        trial_status: "ended",
        isSubscribed: "no",
      },
      {
        $set: {
          subscriptionType: "Free",
          subscription_status: "yet",
        },
      }
    );

    // End subscriptions that have expired
    await User.updateMany(
      {
        subscription_end_time: { $lte: currentDate },
        subscription_status: { $ne: "ended" },
      },
      {
        $set: {
          subscription_status: "ended",
          subscriptionType: "Free",
          isSubscribed: "no",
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
