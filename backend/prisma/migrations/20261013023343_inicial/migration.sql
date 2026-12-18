-- CreateTable
CREATE TABLE "analisis" (
    "id" TEXT NOT NULL,
    "nombreArchivo" TEXT,
    "codigoFuente" TEXT NOT NULL,
    "lenguaje" TEXT NOT NULL DEFAULT 'javascript',
    "hallazgos" JSONB NOT NULL,
    "totalHallazgos" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analisis_pkey" PRIMARY KEY ("id")
);
