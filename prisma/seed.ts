import { PrismaClient } from "@prisma/client";

import {
  calculateFootprint,
  defaultCarbonInput,
  ecoGoals,
  generateInsights,
} from "../src/lib/ecotrack/carbon";

const prisma = new PrismaClient();

async function main() {
  const email = "student@example.com";
  const userId = "seed-eco-learner";
  const result = calculateFootprint(defaultCarbonInput);
  const insights = generateInsights(defaultCarbonInput, result);

  await prisma.$executeRaw`
    INSERT INTO users (id, name, email, "createdAt", "updatedAt")
    VALUES (${userId}, ${"Eco learner"}, ${email}, NOW(), NOW())
    ON CONFLICT (email)
    DO UPDATE SET name = EXCLUDED.name, "updatedAt" = NOW()
  `;

  const recordId = "seed-footprint-record";

  await prisma.$executeRaw`
    INSERT INTO footprint_records (
      id,
      "userId",
      "transportationMode",
      "weeklyTravelKm",
      "electricityKwh",
      "renewablePercent",
      "dietType",
      "mealsOutPerWeek",
      "shoppingFrequency",
      "wasteBagsPerWeek",
      "recyclingHabit",
      "shortFlightsPerYear",
      "longFlightsPerYear",
      "monthlyKg",
      "yearlyKg",
      breakdown,
      "majorSource",
      "createdAt"
    )
    VALUES (
      ${recordId},
      ${userId},
      ${defaultCarbonInput.transportationMode},
      ${defaultCarbonInput.weeklyTravelKm},
      ${defaultCarbonInput.electricityKwh},
      ${defaultCarbonInput.renewablePercent},
      ${defaultCarbonInput.dietType},
      ${defaultCarbonInput.mealsOutPerWeek},
      ${defaultCarbonInput.shoppingFrequency},
      ${defaultCarbonInput.wasteBagsPerWeek},
      ${defaultCarbonInput.recyclingHabit},
      ${defaultCarbonInput.shortFlightsPerYear},
      ${defaultCarbonInput.longFlightsPerYear},
      ${result.monthlyKg},
      ${result.yearlyKg},
      ${JSON.stringify(result.breakdown)}::jsonb,
      ${result.majorSource},
      NOW()
    )
    ON CONFLICT (id)
    DO NOTHING
  `;

  for (const insight of insights) {
    await prisma.$executeRaw`
      INSERT INTO insights (
        id,
        "footprintRecordId",
        category,
        title,
        action,
        rationale,
        "impactKgMonthly",
        "createdAt"
      )
      VALUES (
        ${`seed-${insight.id}`},
        ${recordId},
        ${insight.category},
        ${insight.title},
        ${insight.action},
        ${insight.rationale},
        ${insight.impactKgMonthly},
        NOW()
      )
      ON CONFLICT (id)
      DO NOTHING
    `;
  }

  for (const goal of ecoGoals) {
    await prisma.$executeRaw`
      INSERT INTO eco_goals (
        id,
        "userId",
        title,
        category,
        cadence,
        target,
        points,
        badge,
        "carbonSavingKg",
        "completedAt",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${`seed-${goal.id}`},
        ${userId},
        ${goal.title},
        ${goal.category},
        ${goal.cadence},
        ${goal.target},
        ${goal.points},
        ${goal.badge},
        ${goal.carbonSavingKg},
        ${goal.id === ecoGoals[0].id ? new Date() : null},
        NOW(),
        NOW()
      )
      ON CONFLICT (id)
      DO UPDATE SET
        title = EXCLUDED.title,
        category = EXCLUDED.category,
        cadence = EXCLUDED.cadence,
        target = EXCLUDED.target,
        points = EXCLUDED.points,
        badge = EXCLUDED.badge,
        "carbonSavingKg" = EXCLUDED."carbonSavingKg",
        "updatedAt" = NOW()
    `;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
