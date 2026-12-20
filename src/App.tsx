import { useCallback, useState } from "react";
import Background from "./components/Background";
import Logo from "./components/Logo";
import ThemeSwitcher from "./components/ThemeSwitcher";
import Hero from "./components/Hero";
import Weather from "./components/Weather";
import News from "./components/News";
import QuickLinks from "./components/QuickLinks";
import StatusBar from "./components/StatusBar";
import AnswersPanel from "./components/AnswersPanel";
import { useTheme } from "./theme";

export default function App() {
  const { mode, setMode, custom, setCustom, resolved } = useTheme();
  const [answersOpen, setAnswersOpen] = useState(false);
  const closeAnswers = useCallback(() => setAnswersOpen(false), []);

  return (
    <div className="relative flex min-h-screen flex-col">
      <Background />

      <header className="relative z-20 flex items-start justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-8">
        <Logo />
        <ThemeSwitcher mode={mode} setMode={setMode} custom={custom} setCustom={setCustom} />
      </header>

      <main className="relative z-10 flex flex-1 flex-col justify-between gap-10 pt-6">
        <div className="flex flex-1 items-center justify-center py-4">
          <Hero onSecret={() => setAnswersOpen(true)} />
        </div>

        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-5 sm:px-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4"><Weather /></div>
          <div className="lg:col-span-5"><News /></div>
          <div className="md:col-span-2 lg:col-span-3"><QuickLinks /></div>
        </div>
      </main>

      <StatusBar mode={mode} resolved={resolved} />
      <AnswersPanel open={answersOpen} onClose={closeAnswers} />
    </div>
  );
}
