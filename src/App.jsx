
import Navbar from "./Component/Navbar";
import Hero from "./Component/Hero";
import IntroSection from "./Component/IntroSection";
import HowItWorks from "./Component/HowItWorks";
import Footer from "./Component/Footer";


function App() {
  return (
    <>
      <Hero>
        <Navbar user={null} />
      </Hero>
      <IntroSection/>
      <HowItWorks/>
      <Footer/>
    </>
  );
}

export default App;
