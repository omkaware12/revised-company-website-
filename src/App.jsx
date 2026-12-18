import { useState } from "react";
import Header from "./components/Header";
import Wave from "./components/Wave";
import Services from "./components/Services";
import Industries from "./components/Industries";
import ProjectDialog from "./components/ProjectDialog";
export default function App() {
  const [panel, setPanel] = useState(null);
  const contact = () => setPanel({ service: null });
  return (
    <>
      <Header contact={contact} />
      <main>
        <section className="hero">
          <Wave />
          <div className="wrap">
            <div className="eyebrow">VirtuVision Infotech</div>
            <h1>
              Your vision.
              <br />
              <span>Our code.</span>
            </h1>
            <p>
              From a first prototype to a cloud platform, we build custom
              software and AI tools around the way your team works.
            </p>
            <div className="actions">
              <button onClick={contact} className="primary contact">
                Start a Project
              </button>
              <a className="outline" href="#industries">
                Try a Demo
              </a>
            </div>
          </div>
        </section>
        <Services onSelect={(service) => setPanel({ service })} />
        <Industries contact={(industry) => setPanel({ industry })} />
        <section id="about" className="wrap block split">
          <div>
            <div className="eyebrow">About Us</div>
            <h2>From idea to launch</h2>
            <p>
              VirtuVision Infotech brings design, software engineering and AI
              together to build tools for real business problems.
            </p>
          </div>
          <div>
            <div className="process">
              {[
                [
                  "Discover",
                  "We map the work your team does today and choose one problem to solve first.",
                ],
                [
                  "Prototype",
                  "You try a working design and tell us where the workflow needs to change.",
                ],
                [
                  "Build and launch",
                  "We develop, test and roll out the product with your team, then use feedback to plan improvements.",
                ],
              ].map(([label, copy]) => (
                <details key={label}>
                  <summary>{label}</summary>
                  <p>{copy}</p>
                </details>
              ))}
            </div>
            <button onClick={contact} className="primary contact">
              Let’s Talk
            </button>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap bar">
          © 2026 VirtuVision Infotech Private Limited
          <a href="#home">Back to top</a>
        </div>
      </footer>
      <ProjectDialog panel={panel} close={() => setPanel(null)} />
    </>
  );
}
