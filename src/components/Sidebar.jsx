import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Receipt,
  History,
  LogOut
} from 'lucide-react';
import '../styles/Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Account Details', path: '/account', icon: Building2 },
    { name: 'Agreements & Docs', path: '/agreements', icon: FileText },
    { name: 'Invoices', path: '/invoices', icon: Receipt },
    { name: 'Activity History', path: '/activity', icon: History }
  ];

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`vopro-sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Top Official VoPro Solutions Logo */}
        <div className="sidebar-brand-box">
          <img
            src="/vopro-logo.webp"
            alt="VoPro Solutions"
            className="sidebar-brand-logo"
          />
        </div>

        {/* Navigation List with Signature Curved Tab Cutout (Admin Pattern) */}
        <div className="sidebar-nav-container">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <div className="sidebar-icon-box">
                  <Icon size={17} />
                </div>
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Bottom Highlighted Logout Button */}
        <div className="sidebar-footer">
          <button onClick={logout} className="sidebar-logout-btn">
            <div className="sidebar-icon-box logout-icon-box">
              <LogOut size={16} />
            </div>
            <span className="sidebar-logout-text">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
