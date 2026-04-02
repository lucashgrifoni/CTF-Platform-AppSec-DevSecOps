import { GridBackdrop } from './components/effects/GridBackdrop';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ArchSection } from './components/sections/ArchSection';
import { CtaSection } from './components/sections/CtaSection';
import { DiffSection } from './components/sections/DiffSection';
import { DomainsSection } from './components/sections/DomainsSection';
import { FeaturesSection } from './components/sections/FeaturesSection';
import { FlowSection } from './components/sections/FlowSection';
import { HeroSection } from './components/sections/HeroSection';
import { ImpactSection } from './components/sections/ImpactSection';
import { LocalSection } from './components/sections/LocalSection';
import { WhatIsSection } from './components/sections/WhatIsSection';

export default function App() {
  return (
    <>
      <a href="#platform" className="skip-link">
        Skip to content
      </a>
      <GridBackdrop />
      <Navbar />
      <main>
        <HeroSection />
        <WhatIsSection />
        <FeaturesSection />
        <FlowSection />
        <DiffSection />
        <DomainsSection />
        <ArchSection />
        <LocalSection />
        <ImpactSection />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
