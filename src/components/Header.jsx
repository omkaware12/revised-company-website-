import { useEffect, useState } from "react";
const links = {
  home: "Home",
  services: "Services",
  industries: "Industries",
  about: "About Us",
};
export default function Header({ contact }) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState("home");
  useEffect(() => {
    function update() {
      const current = Object.keys(links)
        .filter(
          (id) => document.getElementById(id).getBoundingClientRect().top < 190,
        )
        .pop();
      setActive(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
          ? "about"
          : current,
      );
    }
    function escape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="./mark.png" alt="" />
          <img src="./name.png" alt="VirtuVision Infotech Private Limited" />
        </a>
        <nav id="nav" className={open ? "open" : ""}>
          {Object.entries(links).map(([id, label]) => (
            <a
              key={id}
              href={"#" + id}
              className={active === id ? "active" : ""}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          className="primary"
          onClick={() => {
            setOpen(false);
            contact();
          }}
        >
          Let’s Talk
        </button>
        <button
          id="menu"
          aria-label="Toggle navigation"
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>
    </header>
  );
}
