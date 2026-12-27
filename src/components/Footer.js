import React from "react";
import "../styles/Footer.css";

const buildDateLabel = () => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    process.env.REACT_APP_BUILD_DATE || "",
  );
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
};

const Footer = () => {
  const lastUpdated = buildDateLabel();
  return (
    <footer className="footer">
      <p>
        &copy; {new Date().getFullYear()} Taehyung Noh. All rights reserved.
      </p>
      {lastUpdated && <p>Last updated: {lastUpdated}</p>}
    </footer>
  );
};

export default Footer;
