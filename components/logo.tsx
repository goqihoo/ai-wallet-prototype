import Image from "next/image"

export function Logo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <div className={className}>
      <Image
        src="/logo.png"
        alt="Omniporta Logo"
        width={40}
        height={40}
        className="w-full h-full"
        priority
      />
    </div>
  )
}
