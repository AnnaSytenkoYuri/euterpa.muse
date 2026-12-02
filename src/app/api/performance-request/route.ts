import { NextResponse } from "next/server";

import { performanceRequestApiSchema } from "@/validation/performanceRequestSchema";
import { resend } from "@/lib/resend";
import { readJsonBody } from "@/lib/readJsonBody";
import { enforceRateLimit } from "@/lib/rateLimit";
import { isHoneypotFilled } from "@/lib/honeypot";
import { rejectUnallowedOrigin } from "@/lib/allowedOrigin";
import { PerformanceRequestEmail } from "@/emails/PerformanceRequestEmail";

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

  try {
    const result = performanceRequestApiSchema.safeParse(bodyResult.value);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid form data.",
        },
        { status: 400 }
      );
    }

    const rateLimit = enforceRateLimit(request, "performance-request");

    if (!rateLimit.ok) {
      return rateLimit.response;
    }

    const requestData = result.data;

    const email = PerformanceRequestEmail({ request: requestData });

    const { error } = await resend.emails.send({
      from: "Euterpa <onboarding@resend.dev>",
      to: "anna_sytenko91@icloud.com",
      subject: `New performance request from ${requestData.name}`,
      react: email,
    });

    if (error) {
      console.error("Performance email send failed");

      return NextResponse.json(
        {
          success: false,
          message: "Failed to send email.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch {
    console.error("Performance email send failed unexpectedly");

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}