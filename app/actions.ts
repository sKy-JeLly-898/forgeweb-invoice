"use server";

import { requireUser } from "./utils/hooks";
import { parseWithZod } from "@conform-to/zod"
import { invoiceSchema, onboardingSchema } from "./utils/zodSchemas";
import prisma from "./utils/db";
import { redirect } from "next/navigation";
import { formatCurrency } from "./utils/formatCurrency";
import { getAppBaseUrl, sendEmail } from "./utils/email";

function formatInvoiceDueDate(date: string, dueDateDays: number) {
    const dueDate = new Date(date);
    dueDate.setDate(dueDate.getDate() + dueDateDays);
    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
    }).format(dueDate);
}

export async function onboardUser(prevState: any, formData: FormData){
    const session = await requireUser();

    const submission = parseWithZod(formData, {
        schema: onboardingSchema,
    });

    if(submission.status !== "success"){
        return submission.reply();
    }

    const data = await prisma.user.update({
        where:{
            id: session.user?.id,
        },
        data:{
            firstName: submission.value.firstName,
            lastName: submission.value.lastName,
            address: submission.value.address,
        }
    });

    return redirect("/dashboard");
}

export async function createInvoice(prevState: any, formData: FormData){
    const session = await requireUser();

    const submission = parseWithZod(formData, {
        schema: invoiceSchema,
    });

    if (submission.status !== "success"){
        return submission.reply();
    }

    const data = await prisma.invoice.create({
        data:{
            clientAddress: submission.value.clientAddress,
            clientEmail: submission.value.clientEmail,
            clientName: submission.value.clientName,
            currency: submission.value.currency,
            date: submission.value.date,
            dueDate: submission.value.dueDate,
            fromAddress: submission.value.fromAddress,
            fromEmail: submission.value.fromEmail,
            fromName: submission.value.fromName,
            invoiceItemDescription: submission.value.invoiceItemDescription,
            invoiceItemQuantity: submission.value.invoiceItemQuantity,
            invoiceItemRate: submission.value.invoiceItemRate,
            invoiceName: submission.value.invoiceName,
            invoiceNumber: submission.value.invoiceNumber,
            status: submission.value.status,
            total: submission.value.total,
            note: submission.value.note,
            userId: session.user?.id,
        },
    });

    const dueDate = formatInvoiceDueDate(submission.value.date, submission.value.dueDate);
    const totalAmount = formatCurrency({
        amount: submission.value.total,
        currency: submission.value.currency as any,
    });
    const invoiceLink = `${getAppBaseUrl()}/api/invoice/${data.id}`;

    await sendEmail({
        to: submission.value.clientEmail,
        subject: `Invoice ${submission.value.invoiceNumber} from ${submission.value.fromName}`,
        text: `Hi ${submission.value.clientName}, your invoice ${submission.value.invoiceNumber} for ${totalAmount} is due on ${dueDate}. View invoice: ${invoiceLink}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Invoice ${submission.value.invoiceNumber}</h2>
                <p>Hi ${submission.value.clientName},</p>
                <p>Your invoice for <strong>${totalAmount}</strong> is ready.</p>
                <p><strong>Due date:</strong> ${dueDate}</p>
                <p><a href="${invoiceLink}">View or download invoice PDF</a></p>
            </div>
        `,
    });

    return redirect("/dashboard/invoices")
}

export async function editInvoice(prevState: any, formData: FormData){
    const session = await requireUser();
    const submission = parseWithZod(formData, {
        schema: invoiceSchema,
    });

    if (submission.status !== "success"){
        return submission.reply();
    }

    const data = await prisma.invoice.update({
        where:{
            id: formData.get("id") as string,
            userId: session.user?.id, 
        },
        data:{
            clientAddress: submission.value.clientAddress,
            clientEmail: submission.value.clientEmail,
            clientName: submission.value.clientName,
            currency: submission.value.currency,
            date: submission.value.date,
            dueDate: submission.value.dueDate,
            fromAddress: submission.value.fromAddress,
            fromEmail: submission.value.fromEmail,
            fromName: submission.value.fromName,
            invoiceItemDescription: submission.value.invoiceItemDescription,
            invoiceItemQuantity: submission.value.invoiceItemQuantity,
            invoiceItemRate: submission.value.invoiceItemRate,
            invoiceName: submission.value.invoiceName,
            invoiceNumber: submission.value.invoiceNumber,
            status: submission.value.status,
            total: submission.value.total,
            note: submission.value.note,
        },
    });

    const dueDate = formatInvoiceDueDate(submission.value.date, submission.value.dueDate);
    const totalAmount = formatCurrency({
        amount: submission.value.total,
        currency: submission.value.currency as any,
    });
    const invoiceLink = `${getAppBaseUrl()}/api/invoice/${data.id}`;

    await sendEmail({
        to: submission.value.clientEmail,
        subject: `Updated Invoice ${submission.value.invoiceNumber} from ${submission.value.fromName}`,
        text: `Hi ${submission.value.clientName}, your invoice ${submission.value.invoiceNumber} has been updated. New total: ${totalAmount}. Due date: ${dueDate}. View invoice: ${invoiceLink}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Updated Invoice ${submission.value.invoiceNumber}</h2>
                <p>Hi ${submission.value.clientName},</p>
                <p>Your invoice has been updated.</p>
                <p><strong>Total amount:</strong> ${totalAmount}</p>
                <p><strong>Due date:</strong> ${dueDate}</p>
                <p><a href="${invoiceLink}">View or download updated invoice PDF</a></p>
            </div>
        `,
    });

    return redirect("/dashboard/invoices");
}

export async function DeleteInvoice(invoiceId: string) {
    const session = await requireUser();

    const data = await prisma.invoice.delete({
        where: {
            id: invoiceId,
            userId: session.user?.id,
        },
    });

    return redirect("/dashboard/invoices");
}

export async function MarkAsPaidAction(invoiceId: string) {
    const session = await requireUser();
    const data = await prisma.invoice.update({
        where: {
            id: invoiceId,
            userId: session.user?.id,
        },
        data: {
            status: "PAID",
        },
    });

    return redirect("/dashboard/invoices");
}
