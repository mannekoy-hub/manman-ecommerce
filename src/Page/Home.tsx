import Hero from "../Components/Product-List(parent)-n-Card/Hero";
import FeaturedProducts from "../Components/Product-List(parent)-n-Card/FeaturedProducts";
import CategorySection from "../Components/Product-List(parent)-n-Card/CategorySection";
import ValueStrip from "../Components/Product-List(parent)-n-Card/ValueStrip";
import { Header } from "../Components/Navigation-Headers/Nav-Header";

export default function Home() {
    return (
         <>
              <Header />
              <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 md:pb-10">
                  <Hero />
                  <FeaturedProducts />
                  <CategorySection />
                  <ValueStrip />
              </main>
         </>
    );
}