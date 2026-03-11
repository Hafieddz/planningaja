-- AlterTable
ALTER TABLE "Project" ALTER COLUMN "color" DROP NOT NULL,
ALTER COLUMN "isArchived" SET DEFAULT false;

-- AlterTable
ALTER TABLE "project_member" ALTER COLUMN "role" SET DEFAULT 'OWNER';
