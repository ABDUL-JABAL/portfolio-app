import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Education from "@/components/Education";
import Projects from "@/components/Projects";
import Blog from "@/components/Blog";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { getBlogPosts, getProjects, getSkills } from "@/lib/api";

export default async function Home() {
  const [projects, skills, posts] = await Promise.all([getProjects(), getSkills(), getBlogPosts(true)]);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Education skills={skills} />
        <Projects projects={projects} />
        <Blog posts={posts} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
