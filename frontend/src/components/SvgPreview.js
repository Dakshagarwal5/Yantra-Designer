import React from 'react';

export default function SvgPreview({ svgString }) {
  if (!svgString) return null;
  return (
    <div className="svg-preview" dangerouslySetInnerHTML={{ __html: svgString }} />
  );
}
