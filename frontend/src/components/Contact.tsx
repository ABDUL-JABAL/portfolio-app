import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="Contact" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-2 text-center text-3xl font-bold">Let&apos;s Work Together</h2>
      <p className="mb-10 text-center text-gray-500 dark:text-gray-400">
        Do you have a project in your mind? Contact me here.
      </p>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="text-xl font-semibold">Find Me →</h3>
          <p className="mt-4 text-gray-600 dark:text-gray-300">✉️ abduldjabal7@gmail.com</p>
          <p className="mt-2 text-gray-600 dark:text-gray-300">📞 +250 783 803 902</p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
