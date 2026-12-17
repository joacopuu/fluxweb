import dynamic from "next/dynamic";
import { ElTuyo } from "@/components/sections/el-tuyo";
import { Hero } from "@/components/sections/hero";
import { Portal } from "@/components/sections/portal";
import { WorkChapters, WorkIntro, WorkReel } from "@/components/sections/work";
import { Studio } from "@/components/sections/studio";
import { Contact } from "@/components/sections/contact";
import { Audiences } from "@/components/sections/audiences";
import { Process } from "@/components/sections/process";

// Las secciones interactivas van cada una en su trozo. Se renderizan igual en
// el servidor, pero el navegador las hidrata por separado y en tareas cortas,
// en lugar de una sola tarea larga al cargar.
const Services = dynamic(() => import("@/components/sections/services").then((m) => m.Services));
const Faq = dynamic(() => import("@/components/sections/faq").then((m) => m.Faq));

export default function Home() {
  return (
    <main id="contenido">
      <Hero />
      <Portal>
        <WorkIntro />
        <WorkReel />
      </Portal>
      <WorkChapters />
      <ElTuyo />
      <Services />
      <Audiences />
      <Process />
      <Studio />
      <Faq />
      <Contact />
    </main>
  );
}
