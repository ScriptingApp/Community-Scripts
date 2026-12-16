/* Small text-only surface. Cache glyphs in both theme colors; frame drawing
   bends image strips instead of invalidating SVG text layout and gradients. */
window.createStartupCaption=canvas=>{
 const ctx=canvas.getContext('2d'),pad=2,stride=2;
 let config,dpr,overscan,caption=[],captionText='',number,numberText='';
 const raster=(text,font,family,image=document.createElement('canvas'))=>{
  const ink=image.getContext('2d');
  const face=`${font}px ${family}`;ink.font=face;
  const advance=ink.measureText(text).width,width=Math.ceil(advance)+pad*2,height=Math.ceil(font*1.5)+pad*2;
  const pixelsWide=Math.ceil(width*dpr),pixelsHigh=Math.ceil(height*2*dpr);
  if(image.width!==pixelsWide)image.width=pixelsWide;
  if(image.height!==pixelsHigh)image.height=pixelsHigh;
  ink.setTransform(dpr,0,0,dpr,0,0);ink.clearRect(0,0,width,height*2);ink.font=face;
  for(const [row,color] of [config.secondary,config.accent].entries()){
   ink.fillStyle=color;ink.fillText(text,pad,row*height+pad+font);
  }
  return {image,advance,height,font};
 };
 const paint=(glyph,left,progress,wave,top=0)=>{
  const end=Math.ceil(glyph.advance)+pad;
  const boundary=progress<=0?-pad:progress>=1?end:progress*glyph.advance;
  for(const [from,to,row] of [[-pad,boundary,1],[boundary,end,0]]){
   for(let x=from;x<to;x+=stride){
    const width=Math.min(stride,to-x),dy=wave(left+x+width/2);
    ctx.drawImage(glyph.image,(x+pad)*dpr,row*glyph.height*dpr,width*dpr,glyph.height*dpr,
     overscan+left+x,overscan-pad+config.font-glyph.font+dy+top,width,glyph.height);
   }
  }
 };
 return {
  configure(next){
   config=next;dpr=Math.min(2,window.devicePixelRatio||1);overscan=Math.ceil(next.amplitude)+4;
   const width=next.width+overscan*2,height=Math.ceil(next.font*1.5)+overscan*2;
   canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);
   canvas.style.width=width+'px';canvas.style.height=height+'px';canvas.style.marginLeft=-overscan+'px';canvas.style.marginTop=next.gap-overscan+'px';canvas.style.marginBottom=-overscan+'px';
   ctx.setTransform(dpr,0,0,dpr,0,0);
   captionText='';caption=[];
   numberText='';number=null;
  },
  draw(progress,wave,text='下载开发者镜像'){
   if(text!==captionText){
    // Wrap only when the message changes; all frames reuse these glyph images.
    ctx.font=`${config.font}px -apple-system,'PingFang SC',sans-serif`;
    const lines=[];let line='';
    for(const char of text){
     const limit=lines.length?config.width:config.width-config.percentFont*4;
     if(line&&ctx.measureText(line+char).width>limit){lines.push(line);line=char}else line+=char;
    }
    lines.push(line);caption=lines.map(line=>raster(line,config.font,"-apple-system,'PingFang SC',sans-serif"));captionText=text;
    const height=Math.ceil(config.font*1.5*lines.length)+overscan*2;
    canvas.height=Math.ceil(height*dpr);canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
   }
   const label=Math.floor(progress*100)+'%';
   if(label!==numberText){number=raster(label,config.percentFont,'Menlo,monospace',number?.image);numberText=label}
   ctx.clearRect(0,0,canvas.width/dpr,canvas.height/dpr);
   caption.forEach((glyph,i)=>paint(glyph,0,progress,wave,i*config.font*1.5));
   paint(number,config.width-number.advance,progress,wave);
  },
 };
};
