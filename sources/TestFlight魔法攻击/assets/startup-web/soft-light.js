/* Only the changing soft ribbon is rasterized. Faces, edges and title remain
   vector paths. The two separable GPU passes use the original 9pt Gaussian. */
window.createStartupSoftLight=canvas=>{
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
 if(!gl?.createShader)return null;
 const shader=(type,source)=>{
  const result=gl.createShader(type);gl.shaderSource(result,source);gl.compileShader(result);
  if(!gl.getShaderParameter(result,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(result));
  return result;
 };
 const program=(vertex,fragment)=>{
  const result=gl.createProgram(),v=shader(gl.VERTEX_SHADER,vertex),f=shader(gl.FRAGMENT_SHADER,fragment);
  gl.attachShader(result,v);gl.attachShader(result,f);gl.linkProgram(result);gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(result,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(result));
  return result;
 };
 const shape=program(`attribute vec2 position;uniform vec2 viewport;varying vec2 point;
  void main(){point=position;gl_Position=vec4(position.x/viewport.x*2.-1.,1.-position.y/viewport.y*2.,0.,1.);}`,
  `precision highp float;varying vec2 point;uniform vec4 bounds;uniform vec3 color;uniform float travel;
   void main(){vec2 p=(point-bounds.xy)/max(bounds.zw,vec2(.001));float t=(p.x+p.y-(travel-.5)*.4)*.5;
    float a=t<.42?mix(0.,.03,clamp(t/.42,0.,1.)):t<.57?mix(.03,.7,(t-.42)/.15):mix(.7,0.,clamp((t-.57)/.15,0.,1.));
    gl_FragColor=vec4(color*a,a);}`);
 const vertex=`attribute vec2 position;varying vec2 uv;void main(){uv=(position+1.)*.5;gl_Position=vec4(position,0.,1.);}`;
 // Pair adjacent Gaussian samples with hardware bilinear interpolation.
 const weights=Array.from({length:28},(_,i)=>Math.exp(-i*i/(2*9*9))),sum=weights[0]+2*weights.slice(1).reduce((a,b)=>a+b,0);
 let taps=`vec4 c=texture2D(image,uv)*${(weights[0]/sum).toFixed(10)};`;
 for(let i=1;i<weights.length;i+=2){
  const weight=weights[i]+(weights[i+1]||0),offset=i+(weights[i+1]||0)/weight;
  taps+=`c+=(texture2D(image,uv+axis*${offset.toFixed(8)})+texture2D(image,uv-axis*${offset.toFixed(8)}))*${(weight/sum).toFixed(10)};`;
 }
 const blur=program(vertex,`precision highp float;varying vec2 uv;uniform sampler2D image;uniform vec2 axis;void main(){${taps}gl_FragColor=c;}`);
 const triangles=gl.createBuffer(),quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const textures=[gl.createTexture(),gl.createTexture()],frames=[gl.createFramebuffer(),gl.createFramebuffer()];
 // Preserve the very low alpha stops through both passes when renderable.
 // Extension presence alone does not guarantee framebuffer completeness.
 const half=gl.getExtension('OES_texture_half_float');
 let textureType=half&&gl.getExtension('OES_texture_half_float_linear')&&gl.getExtension('EXT_color_buffer_half_float')?half.HALF_FLOAT_OES:gl.UNSIGNED_BYTE;
 let width=0,height=0,color=[1,1,1],lost=false,disposed=false;
 const location=(p,name)=>gl.getUniformLocation(p,name);
 const uniforms={shape:{viewport:location(shape,'viewport'),bounds:location(shape,'bounds'),color:location(shape,'color'),travel:location(shape,'travel')},blur:{image:location(blur,'image'),axis:location(blur,'axis')}};
 const positions={shape:gl.getAttribLocation(shape,'position'),blur:gl.getAttribLocation(blur,'position')};
 const bind=(p,buffer,attribute)=>{gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0)};
 const vertices=new Float32Array(129*4);
 const point=(points,t,j)=>{const u=1-t;return u*u*u*points[0][j]+3*u*u*t*points[1][j]+3*u*t*t*points[2][j]+t*t*t*points[3][j]};
 const extrema=(p,j)=>{
  const a=-p[0][j]+3*p[1][j]-3*p[2][j]+p[3][j],b=2*(p[0][j]-2*p[1][j]+p[2][j]),c=p[1][j]-p[0][j],values=[p[0][j],p[3][j]];
  const roots=Math.abs(a)<1e-8?(Math.abs(b)<1e-8?[]:[-c/b]):b*b-4*a*c<0?[]:[(-b+Math.sqrt(b*b-4*a*c))/(2*a),(-b-Math.sqrt(b*b-4*a*c))/(2*a)];
  for(const t of roots)if(t>0&&t<1)values.push(point(p,t,j));
  return [Math.min(...values),Math.max(...values)];
 };
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;canvas.style.display='none'});
 return {
  get available(){return !lost&&!disposed},
  configure(w,h,rgb){
   if(disposed)return;
   color=rgb;
   if(width===w&&height===h)return;
   width=w;height=h;canvas.width=w;canvas.height=h;canvas.style.width=w+'px';canvas.style.height=h+'px';
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);
   const allocate=()=>{let complete=true;for(let i=0;i<2;i++){
    gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,textureType,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frames[i]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[i],0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)complete=false;
   }return complete};
   if(!allocate()){textureType=gl.UNSIGNED_BYTE;if(!allocate())lost=true}
  },
  dispose(){
   if(disposed)return;disposed=true;
   for(const texture of textures)gl.deleteTexture(texture);
   for(const frame of frames)gl.deleteFramebuffer(frame);
   gl.deleteBuffer(triangles);gl.deleteBuffer(quad);gl.deleteProgram(shape);gl.deleteProgram(blur);
  },
  draw(points,travel){
   if(lost||disposed)return;
   for(let i=0;i<=128;i++){
    const t=i/128,u=1-t,x=point(points,t,0),y=point(points,t,1);
    const dx=3*u*u*(points[1][0]-points[0][0])+6*u*t*(points[2][0]-points[1][0])+3*t*t*(points[3][0]-points[2][0]);
    const dy=3*u*u*(points[1][1]-points[0][1])+6*u*t*(points[2][1]-points[1][1])+3*t*t*(points[3][1]-points[2][1]);
    const length=Math.hypot(dx,dy)||1,nx=-dy/length*48,ny=dx/length*48;
    const base=i*4;vertices[base]=x+nx;vertices[base+1]=y+ny;vertices[base+2]=x-nx;vertices[base+3]=y-ny;
   }
   const x=extrema(points,0),y=extrema(points,1);
   gl.bindFramebuffer(gl.FRAMEBUFFER,frames[0]);gl.clear(gl.COLOR_BUFFER_BIT);bind(shape,triangles,positions.shape);
   gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);gl.uniform2f(uniforms.shape.viewport,width,height);
   gl.uniform4f(uniforms.shape.bounds,x[0],y[0],x[1]-x[0],y[1]-y[0]);gl.uniform3fv(uniforms.shape.color,color);gl.uniform1f(uniforms.shape.travel,travel);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,258);bind(blur,quad,positions.blur);gl.uniform1i(uniforms.blur.image,0);
   for(let i=0;i<2;i++){
    gl.bindFramebuffer(gl.FRAMEBUFFER,i===0?frames[1]:null);gl.bindTexture(gl.TEXTURE_2D,textures[i]);
    gl.uniform2f(uniforms.blur.axis,i===0?1/width:0,i===0?0:1/height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   }
  },
 };
};
