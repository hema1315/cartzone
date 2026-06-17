import React from "react";

function ScrollSection({ title, children, action }) {
  return (
    <div className="section-card">
      <div className="section-header">
        <p className="section-title">{title}</p>
        {action}
      </div>
      <div className="scroll-area">{children}</div>
    </div>
  );
}

export default ScrollSection;
