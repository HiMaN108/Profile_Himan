import EasterEggs from "@/components/EasterEggs";
import GameLauncher from "@/components/game/GameLauncher";
import Footer from "@/components/site/Footer";
import Hero from "@/components/site/Hero";
import LiveCursors from "@/components/site/LiveCursors";
import Navbar from "@/components/site/Navbar";
import PaperMotion from "@/components/site/PaperMotion";
import ScrollProgress from "@/components/site/ScrollProgress";
import ClickPow from "@/components/site/ClickPow";
import CursorCat from "@/components/site/CursorCat";
import Tape from "@/components/site/Tape";
import Section from "@/components/site/Section";
import StayAWhile from "@/components/site/StayAWhile";
import About from "@/components/site/sections/About";
import Achievements from "@/components/site/sections/Achievements";
import Contact from "@/components/site/sections/Contact";
import Experience from "@/components/site/sections/Experience";
import Freelance from "@/components/site/sections/Freelance";
import OffClock from "@/components/site/sections/OffClock";
import Projects from "@/components/site/sections/Projects";
import Skills from "@/components/site/sections/Skills";

export default function Home() {
  return (
    <PaperMotion>
      <div className="paper relative min-h-dvh overflow-x-clip text-[var(--foreground)]">
        <ScrollProgress />
        <EasterEggs />
        <Navbar />
        <main>
          <Hero />
          <Tape />
          <Section id="about">
            <About />
          </Section>
          <Section id="experience">
            <Experience />
          </Section>
          <Section id="projects">
            <Projects />
          </Section>
          <Section id="skills">
            <Skills />
          </Section>
          <Tape tilt={1} />
          <Section id="freelance">
            <Freelance />
          </Section>
          <Section id="achievements">
            <Achievements />
          </Section>
          <Section id="offclock">
            <OffClock />
          </Section>
          <Section id="contact">
            <Contact />
          </Section>
        </main>
        <Footer />
        <LiveCursors />
        <StayAWhile />
        <ClickPow />
        <CursorCat />
      </div>
      <GameLauncher />
    </PaperMotion>
  );
}
