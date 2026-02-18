import prisma from "@/app/utils/db"
import { requireUser } from "@/app/utils/hooks";
import { getAppBaseUrl, sendEmail } from "@/app/utils/email";
import { NextResponse } from "next/server"; 

export async function POST(request: Request, {
    params,
}: {
    params: Promise<{ invoiceId: string }>;
}) {
    try {
    const session = await requireUser();

    const { invoiceId } = await params;

    const invoiceData = await prisma.invoice.findUnique({
        where: {
            id: invoiceId,
            userId: session.user?.id,
        },
    });

    if (!invoiceData) {
        return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const invoiceLink = `${getAppBaseUrl()}/api/invoice/${invoiceData.id}`;
    await sendEmail({
      to: invoiceData.clientEmail,
      subject: `Reminder: Invoice ${invoiceData.invoiceNumber} is due`,
      text: `Hi ${invoiceData.clientName}, this is a reminder for invoice ${invoiceData.invoiceNumber}. View invoice: ${invoiceLink}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <h2>Invoice Reminder</h2>
          <p>Hi ${invoiceData.clientName},</p>
          <p>This is a reminder for invoice <strong>${invoiceData.invoiceNumber}</strong>.</p>
          <p><a href="${invoiceLink}">View or download invoice PDF</a></p>
        </div>
      `,
    });
    return NextResponse.json({ success: true });

    }
    catch (error) {
    return NextResponse.json({ error: "Failed to send email reminder" }, { status: 500 });
    }
}
