import About from "@/components/About";
import Contact from "@/components/Contact";
import EvidenceCards from "@/components/EvidenceCards";
import Hero from "@/components/Hero";
import RouteHead from "@/components/seo/RouteHead";
import { ROUTE_META } from "@/app/routeMeta";
import { HOME_JSONLD } from "@/app/routeStructuredData";

/**
 * The home page: four sections, in the order a hiring reader needs them.
 *
 * Who this is and what work he wants; the selected work; a paragraph about
 * him; how to reach him. The bar at the top links to the last three.
 *
 * All four load with the page. They used to arrive as separate chunks behind
 * placeholders, which made the page change height after it was drawn and
 * moved a section a link had just scrolled to.
 */
const Index = () => {
  return (
    <div className="min-h-screen">
      <RouteHead
        title={ROUTE_META.home.title}
        description={ROUTE_META.home.description}
        canonicalPath={ROUTE_META.home.path}
        jsonLd={HOME_JSONLD}
      />
      <main>
        <Hero />
        <EvidenceCards />
        <About />
        <Contact />
      </main>
    </div>
  );
};

export default Index;
