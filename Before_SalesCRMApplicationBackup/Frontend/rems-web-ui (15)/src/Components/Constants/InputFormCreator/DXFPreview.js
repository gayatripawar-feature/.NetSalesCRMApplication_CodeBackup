import React, { useEffect, useState } from "react";
import DxfParser from "dxf-parser";
import Modal from "react-modal";
import "./DXFPreview.css"; // ✅ Ensure CSS is included!
import ToggleIcon from "../../assets/images/toggle_close.svg";  


Modal.setAppElement("#root");

const DXFPreview = ({ file }) => {
  const [thumbnail, setThumbnail] = useState(null);
  const [fullPreview, setFullPreview] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => processDXF(e.target.result);
      reader.readAsText(file);
    }
  }, [file]);

  const processDXF = (dxfString) => {
    try {
      const parser = new DxfParser();
      const dxf = parser.parseSync(dxfString);

      if (!dxf || !dxf.entities) {
        console.error("Invalid DXF data");
        return;
      }

      // Convert DXF to SVG
      const { svgString, viewBox } = dxfToSvg(dxf);
      setFullPreview(`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`); // ✅ Fix encoding issue

      // Generate thumbnail
      convertSvgToThumbnail(svgString, viewBox);
    } catch (error) {
      console.error("Error parsing DXF:", error);
    }
  };

  const dxfToSvg = (dxf) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">`;

    dxf.entities.forEach((entity) => {
      if (entity.vertices) {
        entity.vertices.forEach((vertex) => {
          minX = Math.min(minX, vertex.x);
          maxX = Math.max(maxX, vertex.x);
          minY = Math.min(minY, vertex.y);
          maxY = Math.max(maxY, vertex.y);
        });
      }
    });

    let width = maxX - minX || 100;
    let height = maxY - minY || 100;

    svg += `<g transform="translate(${0 - minX},${0 - minY}) scale(1)">`;

    dxf.entities.forEach((entity) => {
      if (entity.type === "LINE") {
        svg += `<line x1="${entity.vertices[0].x}" y1="${entity.vertices[0].y}" 
                     x2="${entity.vertices[1].x}" y2="${entity.vertices[1].y}" 
                     stroke="black" stroke-width="1"/>`;
      }
    });

    svg += `</g></svg>`;

    return { svgString: svg, viewBox: `${minX} ${minY} ${width} ${height}` };
  };

  const convertSvgToThumbnail = (svgString, viewBox) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = 150;
      canvas.height = 150;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, 150, 150);
      setThumbnail(canvas.toDataURL("image/png"));
    };
    img.onerror = (err) => console.error("Thumbnail generation error:", err);
    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`;
  };

  return (
    <>
      {/* Small DXF Preview (Thumbnail) */}
      {thumbnail && (
        <div
          className="dxf-thumbnail"
          onClick={() => setModalOpen(true)}
          title="Click to enlarge"
          style={{ backgroundImage: `url(${thumbnail})` }}
        ></div>
      )}

      {/* DXF Full-Screen Preview Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setModalOpen(false)}
        contentLabel="DXF Preview"
        className="dxf-modal"
        overlayClassName="dxf-modal-overlay"
      >
        <button className="close-btn" onClick={() => setModalOpen(false)}>
          <img src={ToggleIcon} alt="" />
        </button>
        <h3>DXF Preview</h3>

        {/* Full-Size DXF Image in Modal */}
        {fullPreview && <img src={fullPreview} alt="DXF Full Preview" className="dxf-modal-image" />}
      </Modal>
    </>
  );
};

export default DXFPreview;
