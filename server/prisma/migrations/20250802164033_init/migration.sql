-- CreateTable
CREATE TABLE "public"."patients" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "cpf" TEXT NOT NULL,
    "rg" TEXT,
    "birthDate" TIMESTAMP(3),
    "age" INTEGER,
    "gender" TEXT,
    "occupation" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "priority" TEXT NOT NULL DEFAULT 'low',
    "address" JSONB,
    "medical_history" JSONB,
    "totalSessions" INTEGER DEFAULT 0,
    "averageMood" DOUBLE PRECISION DEFAULT 0.0,
    "improvementRate" DOUBLE PRECISION DEFAULT 0.0,
    "adherenceRate" DOUBLE PRECISION DEFAULT 0.0,

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "patients_email_key" ON "public"."patients"("email");

-- CreateIndex
CREATE UNIQUE INDEX "patients_cpf_key" ON "public"."patients"("cpf");
