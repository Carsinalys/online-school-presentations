// Из оригинального обработчика pointermove.
function svgPoint(doc,e){const p=doc.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(doc.getScreenCTM().inverse());}
