import Image from "next/image";

type LogoProps = {
  /** Altura del logo. Se pasa por clase para no deformar la imagen. */
  className?: string;
  priority?: boolean;
};

/**
 * Logo de NovaStar, en un solo sitio.
 *
 * El PNG original es muy ancho (19664x3661): se fija la altura por CSS y el
 * ancho se calcula solo (`w-auto`) para no deformarlo. Es la version blanca,
 * asi que va sobre fondos oscuros.
 */
export function NovaLogo({ className = "h-7 w-auto", priority = false }: LogoProps) {
  return (
    <Image
      src="/imgs/Logo_NovaStar_Blanco.png"
      alt="NovaStar"
      width={966}
      height={180}
      priority={priority}
      className={className}
    />
  );
}
