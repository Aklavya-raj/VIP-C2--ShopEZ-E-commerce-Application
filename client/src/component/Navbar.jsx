import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Icon, Logo } from './ui';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const links = [
    { path: '/', label: 'Store', icon: 'store' },
    { path: '/orders', label: 'Orders', icon: 'orders' },
    { path: '/profile', label: 'Profile', icon: 'profile' },
    ...(user?.role === 'admin' ? [{ path: '/admin', label: 'Admin', icon: 'admin' }] : []),
    { path: '/cart', label: 'Cart', icon: 'cart' },
  ];

  return (
    <header className="nav">
      <Link to="/" className="nav-logo" aria-label="ShopEZ store"><Logo /></Link>
      <nav className="nav-links" aria-label="Main">
        {links.map(({ path, label, icon }) => (
          <NavLink key={path} to={path} end className={`nav-link nav-${icon}`}>
            <span className="nav-icon" {...(icon === 'cart' ? { 'data-cart-target': true } : {})}>
              <Icon name={icon} />
              {icon === 'cart' && count > 0 && <b key={count} className="nav-count">{count}</b>}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-user">
        <span>{user?.name?.split(' ')[0]}</span>
        <button type="button" className="link" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
      </div>
    </header>
  );
};

export default Navbar;
