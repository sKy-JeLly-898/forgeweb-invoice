import { EditInvoice } from "@/app/components/EditInvoice";
import prisma from "@/app/utils/db";
import { requireUser } from "@/app/utils/hooks";
import { redirect } from "next/navigation";

async function authorize(invoiceId: string, userId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
      userId,
    },
  });

  if (!invoice) {
    return redirect("/dashboard/invoices");
  }

  return invoice;
}

type Params = Promise<{ invoiceId: string }>;

export default async function EditInvoicePage({ params }: { params: Params }) {
  const { invoiceId } = await params;
  const session = await requireUser();
  const invoice = await authorize(invoiceId, session.user?.id as string);

  return <EditInvoice data={invoice} />;
}
