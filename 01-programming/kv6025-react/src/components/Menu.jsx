import { Link } from 'react-router-dom';

/**
 * Main menu
 *
 * This is the main navigation component in
 * the app, with links to all main pages.
 *
 * @author CHAN Tsz Keung Tony
 */
function Menu() {
  return (
    <nav>
      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/films">Film Listings</Link></li>
        <li><Link to="/actors">Actors</Link></li>
      </ul>
    </nav>
  );
}

export default Menu;