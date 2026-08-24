import { Skill } from "@/types";

export default function Education({ skills }: { skills: Skill[] }) {
  return (
    <section id="Education" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-10 text-center text-3xl font-bold">MY EDUCATION BACKGROUND</h2>
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h3 className="text-2xl font-semibold">Web Developer</h3>
          <p className="mt-3 max-w-md text-gray-600 dark:text-gray-300">
            My name is Djabal! I&apos;m a web developer and designer with 3+ years of experience.
          </p>
          <a href="#Contact" className="mt-6 inline-block rounded-full bg-primary px-6 py-2 font-medium text-white hover:opacity-90">
            Hire Me
          </a>
        </div>
        <div className="space-y-5">
          {skills.map((skill) => (
            <div key={skill.id}>
              <div className="mb-1 flex justify-between text-sm font-medium">
                <span>{skill.name}</span>
                <span>{skill.percentage}%</span>
              </div>
              <div className="skill-bar-track">
                <div className="skill-bar-fill" style={{ width: `${skill.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
