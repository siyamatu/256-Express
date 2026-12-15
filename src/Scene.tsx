const Box=({x,y,s,c='#c98b4a'}:{x:number;y:number;s:number;c?:string})=><g><rect x={x} y={y} width={s} height={s} fill={c}/>
<polygon points={`${x},${y} ${x+s},${y} ${x+s*1.4},${y-s*.3} ${x+s*.4},${y-s*.3}`} fill="#fff" opacity=".4"/>
<polygon points={`${x+s},${y} ${x+s*1.4},${y-s*.3} ${x+s*1.4},${y+s*.7} ${x+s},${y+s}`} fill="#000" opacity=".22"/>
<rect x={x+s*.42} y={y} width={s*.16} height={s} fill="#fff" opacity=".35"/></g>;
const mv=(d:number,delay:number)=>({animationDuration:`${d}s`,animationDelay:`${delay}s`});
export default function Scene(){return(
<svg viewBox="0 0 1000 300" className="w-full rounded-2xl" role="img" aria-label="Illustration: cargo plane, delivery van, courier on a motorcycle, delivery person and parcels">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe0fa"/><stop offset="1" stopColor="#f4faff"/></linearGradient>
<linearGradient id="vb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd0f7"/><stop offset="1" stopColor="#5a98ce"/></linearGradient>
<linearGradient id="vo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fb923c"/><stop offset="1" stopColor="#ea580c"/></linearGradient>
<linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset="1" stopColor="#c5d8ea"/></linearGradient>
</defs>
<rect width="1000" height="300" fill="url(#sky)"/>
<g className="mv" style={mv(70,-20)} fill="#fff" opacity=".9"><ellipse cx="300" cy="45" rx="55" ry="14"/><ellipse cx="335" cy="35" rx="32" ry="12"/></g>
<g className="mv" style={mv(90,-60)} fill="#fff" opacity=".8"><ellipse cx="560" cy="150" rx="45" ry="11"/><ellipse cx="585" cy="141" rx="26" ry="9"/></g>
<rect y="232" width="1000" height="68" fill="#5b6472"/><rect y="226" width="1000" height="10" fill="#d7dde5"/>
<line x1="0" y1="296" x2="1000" y2="296" stroke="#fff" strokeWidth="3" strokeDasharray="30 24" opacity=".7"/>
{/* cargo plane */}
<g className="mv" style={mv(26,-9)}><ellipse cx="420" cy="100" rx="95" ry="20" fill="url(#pl)"/><path d="M332 98 Q334 88 352 87 L356 100Z" fill="#5a98ce"/>
<polygon points="395,104 440,104 472,142 440,142" fill="#9fb8d1"/><polygon points="490,92 515,56 527,56 514,100" fill="#f97316"/><polygon points="498,102 532,104 520,114 494,110" fill="#cfd8e3"/>
<rect x="348" y="104" width="160" height="6" rx="3" fill="#f97316"/>{[366,384,402,420,438].map(x=><circle key={x} cx={x} cy={95} r={3} fill="#5a98ce"/>)}</g>
{/* delivery van */}
<g className="mv" style={mv(18,-5)}><ellipse cx="435" cy="247" rx="125" ry="7" fill="#000" opacity=".25"/>
<rect x="385" y="150" width="150" height="78" rx="8" fill="url(#vb)"/><polygon points="385,150 535,150 550,141 400,141" fill="#cfe8fc"/><polygon points="535,150 550,141 550,218 535,228" fill="#4f8fc9"/>
<rect x="385" y="204" width="150" height="9" fill="#f97316"/><text x="460" y="190" fontSize="30" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="Arial,sans-serif">256</text>
<path d="M335 228 L335 188 Q335 174 350 172 L385 172 L385 228Z" fill="url(#vo)"/><path d="M341 186 Q342 178 352 177 L380 177 L380 192 L341 192Z" fill="#dff1ff"/>
{[362,497].map(x=><g key={x}><circle cx={x} cy={229} r={18} fill="#1f2937"/><circle cx={x} cy={229} r={8} fill="#cbd5e1"/></g>)}</g>
{/* courier motorcycle */}
<g className="mv" style={mv(11,-2)}><ellipse cx="392" cy="291" rx="60" ry="5" fill="#000" opacity=".25"/>
{[345,435].map(x=><g key={x}><circle cx={x} cy={274} r={16} fill="#1f2937"/><circle cx={x} cy={274} r={6} fill="#cbd5e1"/></g>)}
<path d="M345 274 L382 248 L420 248 L435 274 M382 248 L372 232" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
<line x1="345" y1="274" x2="352" y2="240" stroke="#334155" strokeWidth="4" strokeLinecap="round"/>
<rect x="388" y="206" width="22" height="42" rx="10" fill="#f97316" transform="rotate(-14 399 227)"/>
<line x1="392" y1="216" x2="358" y2="238" stroke="#f97316" strokeWidth="7" strokeLinecap="round"/><line x1="404" y1="246" x2="414" y2="266" stroke="#1f2937" strokeWidth="7" strokeLinecap="round"/>
<circle cx="391" cy="196" r="11" fill="#7ab8ee"/><rect x="380" y="195" width="10" height="6" rx="3" fill="#1e3a5f"/><Box x={414} y={212} s={24} c="#f97316"/></g>
{/* delivery person */}
<g className="bobs"><ellipse cx="108" cy="233" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="97" y="202" width="10" height="30" rx="3" fill="#1f2937"/><rect x="111" y="202" width="10" height="30" rx="3" fill="#1f2937"/>
<rect x="94" y="160" width="30" height="46" rx="10" fill="url(#vo)"/><circle cx="109" cy="146" r="13" fill="#e0a878"/><path d="M95 144 Q109 126 123 144Z" fill="#5a98ce"/><rect x="92" y="143" width="34" height="4" rx="2" fill="#4f8fc9"/>
<Box x={82} y={180} s={28}/></g>
{/* parcels */}
<g className="bobs" style={{animationDelay:'-1.5s'}}><Box x={845} y={196} s={42}/><Box x={896} y={208} s={30} c="#8ec5f2"/><Box x={858} y={152} s={34} c="#f9a15a"/></g>
</svg>)}
