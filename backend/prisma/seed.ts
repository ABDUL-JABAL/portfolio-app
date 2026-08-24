import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.skill.createMany({
    data: [
      { name: "Frontend (HTML)", percentage: 95, category: "frontend", order: 1 },
      { name: "TailwindCSS", percentage: 90, category: "frontend", order: 2 },
      { name: "Python", percentage: 80, category: "backend", order: 3 },
      { name: "JavaScript", percentage: 80, category: "frontend", order: 4 },
      { name: "React", percentage: 90, category: "frontend", order: 5 },
    ],
  });

  await prisma.project.createMany({
    data: [
      {
        title: "E-commerce Website",
        description:
          "A fully responsive e-commerce platform with product filtering, cart functionality, and secure checkout process.",
        techStack: ["HTML", "CSS", "JavaScript", "PHP"],
        imageUrl: "/assets/e.jpg",
        order: 1,
      },
      {
        title: "Personal Blog Platform",
        description:
          "A clean and modern blog platform with content management system, comment section, and responsive design for all devices.",
        techStack: ["HTML", "CSS", "JavaScript", "LocalStorage"],
        imageUrl: "/assets/e2.png",
        order: 2,
      },
      {
        title: "Weather Application",
        description:
          "A real-time weather application that provides current conditions and forecasts for any location. Features include interactive maps and saved locations.",
        techStack: ["HTML", "CSS", "JavaScript", "API Integration"],
        imageUrl: "/assets/w.jpg",
        order: 3,
      },
    ],
  });

  await prisma.blogPost.create({
    data: {
      title: "Welcome to My Blog",
      slug: "welcome-to-my-blog",
      excerpt: "The first post on my new TypeScript-powered portfolio.",
      content:
        "This is the first post on my rebuilt portfolio, now powered by Next.js, TypeScript, GraphQL and PostgreSQL.",
    },
  });

  console.log("✅ Seed data created");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
