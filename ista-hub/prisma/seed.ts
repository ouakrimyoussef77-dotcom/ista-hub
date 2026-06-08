import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Upsert Roles
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  const formateurRole = await prisma.role.upsert({
    where: { name: "FORMATEUR" },
    update: {},
    create: { name: "FORMATEUR" },
  });

  await prisma.role.upsert({
    where: { name: "STAGIAIRE" },
    update: {},
    create: { name: "STAGIAIRE" },
  });

  console.log("Roles seeded: ADMIN, FORMATEUR, STAGIAIRE");

  // 2. Seed Admin User
  const adminEmail = "admin@istahub.ma";
  const hashedPassword = bcrypt.hashSync("admin123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      password: hashedPassword,
    },
    create: {
      email: adminEmail,
      firstName: "Admin",
      lastName: "Hub",
      password: hashedPassword,
      roleId: adminRole.id,
    },
  });

  console.log(`Admin user seeded: ${adminUser.email}`);

  // 3. Seed Mock Formateur User
  const formateurEmail = "formateur@istahub.ma";
  const formateurUser = await prisma.user.upsert({
    where: { email: formateurEmail },
    update: {},
    create: {
      email: formateurEmail,
      firstName: "Ahmed",
      lastName: "Alami",
      password: hashedPassword,
      roleId: formateurRole.id,
    },
  });
  console.log(`Formateur user seeded: ${formateurUser.email}`);

  // 4. Seed Mock Sector
  const nticSector = await prisma.sector.create({
    data: {
      name: "Digital & Intelligence Artificielle",
      description: "Secteur NTIC (Nouvelles Technologies de l'Information et de la Communication)",
    },
  });
  console.log(`Sector seeded: ${nticSector.name}`);

  // 5. Seed Mock Filiere
  const devFiliere = await prisma.filiere.create({
    data: {
      name: "Développement Digital",
      code: "DEV",
      sectorId: nticSector.id,
    },
  });
  await prisma.filiere.create({
    data: {
      name: "Infrastructure Digitale",
      code: "ID",
      sectorId: nticSector.id,
    },
  });
  console.log("Filières seeded: DEV, ID");

  // 6. Seed Mock Level
  const level1 = await prisma.level.create({
    data: {
      name: "1ère Année (Tronc Commun)",
      filiereId: devFiliere.id,
    },
  });
  const level2 = await prisma.level.create({
    data: {
      name: "2ème Année (Développement Web Fullstack)",
      filiereId: devFiliere.id,
    },
  });
  console.log("Levels seeded");

  // 7. Seed Mock Group
  const groupA = await prisma.group.create({
    data: {
      name: "DEV101",
      levelId: level1.id,
    },
  });
  const groupB = await prisma.group.create({
    data: {
      name: "DEV201",
      levelId: level2.id,
    },
  });
  console.log("Groups seeded: DEV101, DEV201");

  // 8. Seed Mock Students
  await prisma.student.create({
    data: {
      massar: "D123456789",
      firstName: "Yassine",
      lastName: "Bennani",
      email: "yassine.bennani@istahub.ma",
      phone: "+212612345678",
      birthDate: new Date("2003-05-15"),
      gender: "MALE",
      groupId: groupA.id,
    },
  });

  await prisma.student.create({
    data: {
      massar: "K987654321",
      firstName: "Salma",
      lastName: "Raji",
      email: "salma.raji@istahub.ma",
      phone: "+212698765432",
      birthDate: new Date("2002-11-20"),
      gender: "FEMALE",
      groupId: groupB.id,
    },
  });
  console.log("Students seeded");

  // 9. Seed Mock Announcements
  await prisma.announcement.create({
    data: {
      title: "Bienvenue sur la plateforme ISTA Hub",
      content: "Bienvenue à tous les formateurs et stagiaires sur notre nouveau portail de gestion académique de l'ISTA.",
      published: true,
    },
  });

  await prisma.announcement.create({
    data: {
      title: "Planning des examens de fin de module",
      content: "Les examens de fin de module pour le secteur Digital débuteront à partir du lundi prochain. Veuillez consulter les tableaux d'affichage pour les horaires détaillés.",
      published: true,
    },
  });
  console.log("Announcements seeded");

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
