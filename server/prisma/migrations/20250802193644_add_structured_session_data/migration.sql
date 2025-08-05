-- AlterTable
ALTER TABLE "public"."therapy_sessions" ADD COLUMN     "adherence_rating" INTEGER,
ADD COLUMN     "objectives_worked" JSONB,
ADD COLUMN     "progress_rating" INTEGER,
ADD COLUMN     "techniques_used" JSONB;
