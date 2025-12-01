import Link from 'next/link'
import React, { useState } from 'react'

function SingleMenu({item,children}: {item: any,children: any[]}) {
    const [isOpen, setIsOpen] = useState(false);
    const openMenu = () => {
        setIsOpen(true);
    }
    const closeMenu = () => {
        setIsOpen(false);
    }
  return (
    <div className="te-navbar-dropdown">
    <Link href={item?.url} className="te-navbar-link te-navbar-link-has-submenu" onMouseEnter={openMenu} onMouseLeave={closeMenu}>{item?.label}</Link>
    <div onMouseEnter={openMenu} onMouseLeave={closeMenu} className={`te-navbar-submenu-content ${isOpen ? 'te-submenu-show' : ''}`}>
        {children?.map((child: any) => (
            <Link href={child?.url} key={child?.id} className="te-navbar-submenu-link">{child?.label}</Link>
        ))}
    </div>
</div>
  )
}

export default SingleMenu
