import { cvUrl, profile } from "#constants";
import { emailHref, githubHref, linkedInHref } from "../../data/content";

const Footer = () => (
  <footer className="home-footer">
    <span>{profile.name}</span>
    <nav>
      <a href={emailHref}>Email</a>
      <a href={githubHref} target="_blank" rel="noreferrer">
        GitHub
      </a>
      <a href={linkedInHref} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
      <a href={cvUrl} target="_blank" rel="noreferrer">
        CV
      </a>
    </nav>
    <span>© {new Date().getFullYear()}</span>
  </footer>
);

export default Footer;
