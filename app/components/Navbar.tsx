import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/logo.png";
import { RainbowButton } from "@/components/ui/rainbow-button";
export function Navbar() {
    return(
        <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
                <Image src={Logo} alt="Logo" className="size-10"/>
                <h3 className="text-3xl font-semibold tracking-tight">
                    <span className="text-blue-500">Invoice</span>
                </h3>
            </Link>
            <Link href="/login">
                <RainbowButton>Get Started</RainbowButton>
            </Link>

        </div>
    );
}
