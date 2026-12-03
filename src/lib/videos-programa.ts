// Lo escribe publicar_dia.py (curso-director-con-claude/oferta/aula-mentoria). No tocar a mano.
// Vídeos propios de las clases del programa de 21 días, por slug.
export const VIDEOS_21: Record<string, { video: string; portada?: string; capitulos?: { t: number; titulo: string }[] }> = {
  "dia-02": {
    "portada": "/videos/programa/p-dia-02-19d190fc67.jpg",
    "video": "/videos/programa/p-dia-02-19d190fc67.mp4"
  },
  "dia-04": {
    "portada": "/videos/programa/p-dia-04-b1493edeb7.jpg",
    "video": "/videos/programa/p-dia-04-b1493edeb7.mp4"
  },
  "fundamentos": {
    "portada": "/videos/programa/p-fundamentos-86d48b2bba.jpg",
    "video": "/videos/programa/p-fundamentos-86d48b2bba.mp4"
  }
};
