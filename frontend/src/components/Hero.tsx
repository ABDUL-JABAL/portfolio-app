import Image from "next/image";

export default function Hero() {
  return (
    <section id="Home" className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-10 px-6 py-20 md:flex-row">
      <div className="flex-1">
        <p className="text-lg text-gray-500 dark:text-gray-400">Hello, I&apos;m</p>
        <h1 className="mt-2 text-4xl font-bold md:text-5xl">
          BAKORA ABDUL <span className="text-primary">DJABAL</span>
        </h1>
        <p className="mt-4 max-w-md text-gray-600 dark:text-gray-300">
          I&apos;m a web developer and designer with 3+ years of experience.
        </p>
        <div className="mt-6 flex gap-4">
          <a href="#Contact" className="rounded-full bg-primary px-6 py-2 font-medium text-white hover:opacity-90">
            Hire Me
          </a>
          <a
            href="/assets/Bakora_Abdul_Djabal_Resume.pdf"
            download
            className="rounded-full border border-primary px-6 py-2 font-medium text-primary hover:bg-primary hover:text-white"
          >
            Download CV
          </a>
        </div>
        <div className="mt-8 flex gap-4 text-2xl">
          <a href="#" aria-label="Instagram" className="hover:text-primary">📷</a>
          <a href="#" aria-label="LinkedIn" className="hover:text-primary">💼</a>
          <a href="#" aria-label="Behance" className="hover:text-primary">🎨</a>
          <a href="#" aria-label="GitHub" className="hover:text-primary">🐙</a>
        </div>
      </div>
      <div className="flex-1">
        <Image
          src="/assets/me.jpeg"
          alt="DJABAL"
          width={420}
          height={420}
          className="mx-auto rounded-full object-cover"
          priority
        />
      </div>
    </section>
  );
}
