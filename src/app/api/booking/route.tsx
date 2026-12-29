import { NextResponse } from "next/server";
import { bookingApiSchema } from "@/validation/bookingApiSchema";
import { resend } from "@/lib/resend";
import { readJsonBody } from "@/lib/readJsonBody";
import { enforceRateLimit } from "@/lib/rateLimit";
import { isHoneypotFilled } from "@/lib/honeypot";
import { rejectUnallowedOrigin } from "@/lib/allowedOrigin";
import { BookingEmail } from "@/emails/BookingEmail";

export async function POST(request: Request) {
  const originRejection = rejectUnallowedOrigin(request);

  if (originRejection) {
    return originRejection;
  }

  const bodyResult = await readJsonBody(request);

  if (!bodyResult.ok) {
    return bodyResult.response;
  }

  if (isHoneypotFilled(bodyResult.value.website)) {
    return NextResponse.json({ success: true });
  }

  const result = bookingApiSchema.safeParse(bodyResult.value);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid booking data.",
      },
      { status: 400 }
    );
  }

  const rateLimit = enforceRateLimit(request, "booking");

  if (!rateLimit.ok) {
    return rateLimit.response;
  }

  const booking = result.data;
  const email = <BookingEmail booking={booking} />;

  try {
    const { error } = await resend.emails.send({
      from: "Euterpa <onboarding@resend.dev>",
      to: "anna_sytenko91@icloud.com",
      subject: `🎤 New booking from ${booking.name}`,
      react: email,
    });

    if (error) {
      console.error("Booking email send failed");

      return NextResponse.json(
        {
          success: false,
          message: "Failed to send email.",
        },
        {
          status: 500,
        }
      );
    }
    return NextResponse.json({ success: true });
  } catch {
    console.error("Booking email send failed unexpectedly");

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}
