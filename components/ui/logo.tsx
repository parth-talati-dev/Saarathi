import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
    className?: string;
    width?: number;
    height?: number;
    showText?: boolean;
}

export function Logo({ className, width = 40, height = 40, showText = true }: LogoProps) {
    return (
        <Link href="/dashboard" className={`flex items-center gap-3 ${className}`}>
            <div className="relative">
                <Image
                    src="/saarathi-icon.png"
                    alt="Saarathi Logo"
                    width={width}
                    height={height}
                    className="object-contain"
                />
            </div>
            {showText && (
                <span className="font-bold text-xl tracking-tight">
                    Saarathi
                </span>
            )}
        </Link>
    );
}
