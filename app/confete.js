"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// A biblioteca só é baixada no navegador, depois da hidratação, para não
// pesar no carregamento inicial da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function Confete() {
  const [size, setSize] = useState(null);

  useEffect(() => {
    function updateSize() {
      setSize({
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      });
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // O tamanho da janela só é conhecido no navegador.
  if (!size) return null;

  return (
    <Confetti
      width={size.width}
      height={size.height}
      numberOfPieces={400}
      recycle={false}
      style={{ position: "fixed" }}
    />
  );
}
