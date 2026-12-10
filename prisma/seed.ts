
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const jobs = [
    {
      title: "Software Engineer",
      company: "Google",
      location: "Hyderabad",
      description: "Develop and maintain scalable software applications.",
      url: "https://example.com/jobs/google-software-engineer",
      source: "Manual",
      employmentType: "Full-time",
      tags: ["JavaScript", "Node.js", "TypeScript"],
      publishedAt: new Date(),
      contentHash: "google-software-engineer-hyd-001",
    },
    {
      title: "Python Developer",
      company: "Microsoft",
      location: "Bangalore",
      description: "Build backend applications using Python and APIs.",
      url: "https://example.com/jobs/python-developer",
      source: "Manual",
      employmentType: "Full-time",
      tags: ["Python", "Django", "SQL"],
      publishedAt: new Date(),
      contentHash: "microsoft-python-dev-002",
    },
    {
      title: "Data Analyst",
      company: "Amazon",
      location: "Hyderabad",
      description: "Analyze data and generate business insights.",
      url: "https://example.com/jobs/data-analyst",
      source: "Manual",
      employmentType: "Full-time",
      tags: ["SQL", "Excel", "Power BI"],
      publishedAt: new Date(),
      contentHash: "amazon-data-analyst-003",
    },
  ];

  for (const job of jobs) {
    await prisma.job.upsert({
      where: { contentHash: job.contentHash },
      update: {},
      create: job,
    });
  }

  console.log("Sample jobs inserted successfully!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
