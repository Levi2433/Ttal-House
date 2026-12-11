import React from "react";
import { BrowserRouter, Route } from "react-router-dom";
import "./index.css";

import AnimatedRoutes from "./components/AnimatedRoutes";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Social from "./components/Social";
import Preloader from "./components/Preloader";

import Media from "./pages/Medi";
import Publication from "./pages/Publication";
import Gift from "./pages/Gift";
import Comment from "./pages/Comment";
import About from "./pages/About";
import Services from "./pages/Services";
import AbroadHouse from "./pages/AbroadHouse";
import Contact from "./pages/Contact";
import House from "./pages/House";


const Home = () => (
  <>
    <Navbar />
    <main>
      <Hero />
      <Work />
      <Social />
    </main>
    
    <Footer />
  </>
);

const App = () => {
  return (
    <BrowserRouter>
    <Preloader />
      <AnimatedRoutes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/media" element={<Media />} />
        <Route path="/publication" element={<Publication />} />
        <Route path="/gift" element={<Gift />} />
        <Route path="/comment" element={<Comment />} />
        <Route path="*" element={<Home />} />
        <Route path="/abroad-house" element={<AbroadHouse />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/house" element={<House />} />
        <Route path="/abroad-house/:id" element={<House />} />
      </AnimatedRoutes>
    </BrowserRouter>
  );
};

export default App;