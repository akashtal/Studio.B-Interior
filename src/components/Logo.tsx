import Image from "next/image";
import logo from "@/assets/logo.png";

/** Official Studio.B gold monogram. `size` is the rendered height in px. */
export default function LogoMark({
  size = 24,
  className,
  alt = "",
  eager = false,
}: {
  size?: number;
  className?: string;
  alt?: string;
  eager?: boolean;
}) {
  const width = Math.round((logo.width / logo.height) * size);
  return (
    <Image
      src={logo}
      alt={alt}
      width={width}
      height={size}
      sizes={`${width}px`}
      loading={eager ? "eager" : "lazy"}
      className={className}
    />
  );
}
