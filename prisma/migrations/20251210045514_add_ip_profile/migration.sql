-- CreateTable
CREATE TABLE "IpProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "ipName" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "priceRange" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "mainGoals" TEXT NOT NULL,
    "coreSellingPoints" TEXT NOT NULL,
    "toneAndStyle" TEXT NOT NULL
);
