// Paint the actual download in the preview so the two always match.
export async function makePoster(canvas: HTMLCanvasElement, save: HTMLAnchorElement, runner: SVGElement) {
  const { name, year, personality, totals } = JSON.parse(canvas.dataset.poster!);
  const art = new Image();
  // The trailing shoe extends beyond the on-screen SVG's viewBox.
  // Canvas clips overflow, so leave extra room when rasterizing it.
  const drawing = runner.cloneNode(true) as SVGElement;
  drawing.setAttribute('viewBox','-20 0 680 610');
  drawing.setAttribute('width','680');
  drawing.setAttribute('height','610');
  art.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(drawing));
  await Promise.all([art.decode(), document.fonts.ready]);
  const g = canvas.getContext('2d')!;
  const ink = '#191914', cream = '#fff9e7';
  g.textAlign = 'center';
  const text = (label: string, y: number, size: number, x = 540, color = ink, plain = false, width = 990) => {
    g.fillStyle = color;
    g.font = plain ? `800 ${size}px "DM Sans Variable", sans-serif` : `${size}px Caprasimo, serif`;
    g.fillText(label,x,y,width);
  };
  g.fillStyle = cream;
  g.fillRect(0,0,1080,1350);
  text(name.toUpperCase()+'   ✦   '+year+' IN BOOKS',96,40,540,ink,true);
  const words = personality.split(' ');
  text(words.slice(0,-1).join(' '),230,133);
  text(words.at(-1),358,146);
  g.fillStyle='#ffdf59';
  g.beginPath();
  g.arc(540,738,322,0,Math.PI*2);
  g.fill();
  const stars = [[135,523,65],[291,449,31],[879,729,60],[965,681,34],[117,849,32],[920,459,44],[813,1030,38]];
  for (const [x,y,r] of stars) {
    g.fillStyle=ink;
    g.beginPath();
    g.moveTo(x,y-r);
    g.quadraticCurveTo(x+4,y-3,x+.78*r,y);
    g.quadraticCurveTo(x+4,y+3,x,y+r);
    g.quadraticCurveTo(x-4,y+3,x-.78*r,y);
    g.quadraticCurveTo(x-4,y-3,x,y-r);
    g.fill();
  }
  g.drawImage(art,152,380,776,696);
  g.beginPath();
  g.ellipse(540,1042,189,14,-.06,0,Math.PI*2);
  g.fill();
  g.fillStyle='#3157fb';
  g.fillRect(0,1104,1080,246);
  totals.forEach(([label,value]: [string,string],i: number)=>{
    const x = 180 + i * 360;
    text(String(value),1231,92,x,cream,false,320);
    text(label.toUpperCase(),1293,32,x,cream,true);
  });
  save.href = canvas.toDataURL('image/png');
}
