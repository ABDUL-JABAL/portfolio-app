import Image from "next/image";
import { Project } from "@/types";

export default function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="Projects" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-10 text-center text-3xl font-bold">MY PROJECTS</h2>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <div key={project.id} className="overflow-hidden rounded-xl border border-gray-200 shadow-sm dark:border-gray-700">
            {project.imageUrl && (
              <div className="relative h-48 w-full">
                <Image src={project.imageUrl} alt={project.title} fill className="object-cover" />
              </div>
            )}
            <div className="p-5">
              <h3 className="text-lg font-semibold">{project.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{project.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span key={tech} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-sm font-medium">
                {project.githubUrl && (
                  <a href={project.githubUrl} className="text-primary hover:underline">
                    GitHub
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} className="text-primary hover:underline">
                    Live Demo
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
