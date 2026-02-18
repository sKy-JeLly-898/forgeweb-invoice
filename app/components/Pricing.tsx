import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RainbowButton } from "@/components/ui/rainbow-button";

const features = [
  "Unlimited invoices",
  "Reminder emails",
  "PDF downloads",
  "Client and payment tracking",
];

export function Pricing() {
  return (
    <section id="pricing" className="py-10 lg:py-16 scroll-mt-24">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Simple Pricing
        </h2>
        <p className="mt-3 text-muted-foreground">
          One plan for freelancers and teams that need reliable invoicing.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto mt-8 border-2 border-blue-200 shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">ForgeWeb Invoice Pro</CardTitle>
          <p className="text-4xl font-bold mt-2">
            $19<span className="text-base font-medium text-muted-foreground">/month</span>
          </p>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {features.map((feature) => (
              <li key={feature}>- {feature}</li>
            ))}
          </ul>
          <div className="mt-6 flex justify-center">
            <Link href="/login">
              <RainbowButton>Get Unlimited Access</RainbowButton>
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

