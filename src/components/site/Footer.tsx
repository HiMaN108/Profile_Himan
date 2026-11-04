export default function Footer() {
  return (
    <footer className="mt-10 border-t-[2.5px] border-[var(--ink)] bg-[var(--ink)] text-[#fff]">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-10 text-center sm:px-6">
        <p className="font-display text-5xl text-[var(--yellow)]">The End…</p>
        <p className="font-display text-xl tracking-wider">…or is it? To be continued in your inbox →</p>
        <p className="mt-4 text-sm opacity-70">© {new Date().getFullYear()} Himanshu Maurya · Drawn with Next.js & too much chai</p>
      </div>
    </footer>
  );
}
