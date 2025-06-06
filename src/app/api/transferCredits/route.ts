import dbConnect from "@/dbConnect/dbConnect";
import { NextRequest, NextResponse } from "next/server";
import TransferCredit from "@/models/transferCredit.model";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // console.log("Received data in transfer credits API:", data);

    // Validate the input
    if (!data?.email) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    await dbConnect(); // Ensure database connection

    try {
      // Save the email to the database
      const savedData = await TransferCredit.create({ email: data.email });

    //   console.log("Saved data in transfer credits API:", savedData);

      return NextResponse.json(
        {
          success: true,
          message: "Transfer credits successfully",
        },
        { status: 200 }
      );
    } catch (dbError: any) {
      console.error("Database error:", dbError);
      return NextResponse.json(
        { success: false, message: dbError.message || "Database error" },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("API Route error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
