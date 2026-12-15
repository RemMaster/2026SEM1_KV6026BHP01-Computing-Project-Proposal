import Home from './pages/Home';
import FilmListings from './pages/FilmListings';
import Actors from './pages/Actors';
import NotFound from './pages/NotFound';
import Menu from './components/Menu';
import { Routes, Route } from "react-router-dom";
import './App.css';

/**
 * App
 *
 * Main application component managing routing and layout.
 *
 * @author CHAN Tsz Keung Tony
 */
function App() {
  return (
    <>
    
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/films" element={<FilmListings />} />
        <Route path="/actors" element={<Actors />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Menu />
    </>
  );
}

export default App;