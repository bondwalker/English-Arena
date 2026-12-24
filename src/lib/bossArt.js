// Boss Battle artwork: the Grammar Goblin and the four animals, as SVG strings.
// Moods — goblin: idle | laugh | hurt | low | beaten. Animals: idle | happy | panic | sleep.
export function goblinSvg(m = "idle", crown = true) {
 const eye={idle:'<ellipse cx="158" cy="148" rx="25" ry="28" fill="#fff5df"/><ellipse cx="242" cy="148" rx="29" ry="32" fill="#fff5df"/><circle cx="164" cy="153" r="11" fill="#14183d"/><circle cx="236" cy="153" r="12" fill="#14183d"/><path d="M126 118 184 138M274 110 214 138" stroke="#1d5a22" stroke-width="13" stroke-linecap="round"/>',
 laugh:'<path d="M134 156Q158 122 182 156M214 156Q242 118 270 156" fill="none" stroke="#14183d" stroke-width="10" stroke-linecap="round"/>',
 hurt:'<path d="M138 132 176 150 138 168M266 132 226 150 266 168" fill="none" stroke="#14183d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
 low:'<ellipse cx="158" cy="148" rx="27" ry="31" fill="#fff5df"/><ellipse cx="242" cy="148" rx="31" ry="35" fill="#fff5df"/><circle cx="158" cy="142" r="7" fill="#14183d"/><circle cx="242" cy="142" r="7" fill="#14183d"/><path d="M128 122 176 104M272 116 222 102" stroke="#1d5a22" stroke-width="11" stroke-linecap="round"/><path d="M302 128q14 22 0 30q-14-8 0-30" fill="#7db4ff"/>',
 beaten:'<path d="M136 148H180M218 148H266" stroke="#14183d" stroke-width="10" stroke-linecap="round"/><path d="M134 130 176 116M266 130 222 116" stroke="#1d5a22" stroke-width="11" stroke-linecap="round"/><path d="M150 162q15 26 0 36q-17-10 0-36M252 162q15 26 0 36q-17-10 0-36" fill="#7db4ff"/>'}[m];
 const mouth={idle:'<path d="M142 214Q200 244 262 206" fill="none" stroke="#14183d" stroke-width="9" stroke-linecap="round"/><path d="M160 221 166 198 180 226ZM224 226 238 200 246 214Z" fill="#fff5df"/>',
 laugh:'<path d="M134 200Q200 212 268 200Q258 270 200 270Q142 270 134 200Z" fill="#5a0d33"/><path d="M160 262Q200 226 240 262Q200 276 160 262Z" fill="#ff3d8f"/><path d="M150 203 162 226 174 207ZM226 207 238 228 252 203Z" fill="#fff5df"/>',
 hurt:'<ellipse cx="200" cy="226" rx="27" ry="32" fill="#5a0d33"/><path d="M182 202 190 220 200 196Z" fill="#fff5df"/>',
 low:'<path d="M148 226q13-18 26 0t26 0 26 0 26 0" fill="none" stroke="#14183d" stroke-width="9" stroke-linecap="round"/>',
 beaten:'<path d="M156 240Q200 204 246 240" fill="none" stroke="#14183d" stroke-width="9" stroke-linecap="round"/>'}[m];
 return `<svg viewBox="0 0 400 390" role="img" aria-label="The Grammar Goblin">
 <g transform="rotate(16 344 240)"><rect x="326" y="96" width="40" height="230" fill="#ffce47"/><rect x="352" y="96" width="14" height="230" fill="#e59a12"/><path d="M326 96 346 44 366 96Z" fill="#fbe3b4"/><path d="M338 64 346 44 354 64Z" fill="#14183d"/><rect x="326" y="318" width="40" height="16" fill="#c9cde0"/><rect x="326" y="334" width="40" height="26" rx="9" fill="#ff3d8f"/></g>
 <path d="M112 246Q88 380 118 384H286Q314 380 290 246Z" fill="#4cae3a"/><path d="M244 250Q276 320 250 384H286Q314 380 290 246Z" fill="#35872a"/>
 <path d="M108 268 292 340 288 372 104 302Z" fill="#ff3d8f"/><text x="196" y="329" transform="rotate(21 196 325)" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="900" font-size="23" fill="#14183d">CHAMPIOM</text>
 <path d="M90 160Q30 142 4 82Q66 84 116 116Z" fill="#6fd052"/><path d="M84 146Q44 130 24 98Q70 102 104 124Z" fill="#ff8fbd"/>
 <path d="M310 160Q370 142 396 82Q334 84 284 116Z" fill="#4cae3a"/><path d="M316 146Q356 130 376 98Q330 102 296 124Z" fill="#d95a93"/>
 <path d="M200 50C292 50 326 112 318 178C310 244 262 286 200 286C138 286 90 244 82 178C74 112 108 50 200 50Z" fill="#6fd052"/>
 <path d="M256 60C312 82 324 130 318 178C310 244 262 286 200 286C186 286 172 284 160 280C260 270 296 170 256 60Z" fill="#4cae3a"/>
 ${crown ? `<path d="M130 66 118 12 160 40 194 2 226 40 270 10 264 64Q196 40 130 66Z" fill="#ffce47"/><path d="M226 40 270 10 264 64Q244 54 222 53Z" fill="#e59a12"/><circle cx="194" cy="32" r="8" fill="#ff3d8f"/>` : ""}
 <circle cx="110" cy="196" r="6" fill="#35872a"/><circle cx="124" cy="212" r="4" fill="#35872a"/>${eye}
 <path d="M188 168Q168 206 200 206Q230 204 212 168Z" fill="#8fe672"/><path d="M204 170Q230 200 206 206Q230 204 212 168Z" fill="#35872a"/>${mouth}
 <path d="M96 268Q50 288 62 330Q82 346 100 326Q94 304 118 296Z" fill="#6fd052"/><path d="M290 262Q334 250 350 236Q376 244 366 268Q340 298 294 300Z" fill="#6fd052"/>
 <path d="M112 380Q84 366 78 388H166Q160 368 140 376ZM258 376Q236 366 232 388H322Q314 366 288 380Z" fill="#6fd052"/></svg>`}

export function beastSvg(k, m = "idle", crown = false) {
 const C={wolf:['#e3263c','#a5122a'],shark:['#4c86ff','#2a58c4'],tiger:['#58c247','#35872a'],eagle:['#a45cf0','#6f2fb8']}[k],[c,d]=C;
 const head={wolf:`<path d="M18 52 20 6 46 28H74L100 6 102 52Q104 84 60 104Q16 84 18 52Z" fill="${c}"/><path d="M74 28 100 6 102 52Q104 84 60 104Q90 74 74 28Z" fill="${d}"/><path d="M28 34 28 20 40 31ZM92 34 92 20 80 31Z" fill="#ffc0d8"/><path d="M36 72Q60 56 84 72Q80 96 60 102Q40 96 36 72Z" fill="#fff5df"/><ellipse cx="60" cy="70" rx="8" ry="6" fill="#14183d"/>`,
 shark:`<path d="M60 0Q82 14 78 34H44Q58 22 60 0Z" fill="${d}"/><path d="M14 62Q14 24 60 24Q106 24 106 62Q106 104 60 104Q14 104 14 62Z" fill="${c}"/><path d="M84 30Q106 40 106 62Q106 104 60 104Q100 84 84 30Z" fill="${d}"/><path d="M26 76Q60 58 94 76Q88 102 60 102Q32 102 26 76Z" fill="#fff5df"/>`,
 tiger:`<circle cx="26" cy="24" r="15" fill="${c}"/><circle cx="94" cy="24" r="15" fill="${d}"/><circle cx="26" cy="24" r="7" fill="#ffc0d8"/><circle cx="94" cy="24" r="7" fill="#ffc0d8"/><path d="M14 60Q14 18 60 18Q106 18 106 60Q106 104 60 104Q14 104 14 60Z" fill="${c}"/><path d="M84 23Q106 34 106 60Q106 104 60 104Q100 84 84 23Z" fill="${d}"/><path d="M54 18 60 40 66 18ZM36 23 44 38 46 20ZM84 23 76 38 74 20ZM14 56 30 62 14 68ZM106 56 90 62 106 68Z" fill="#14183d"/><path d="M38 78Q60 62 82 78Q78 100 60 100Q42 100 38 78Z" fill="#fff5df"/><path d="M53 70H67L60 78Z" fill="#14183d"/>`,
 eagle:`<path d="M40 24 34 4 54 14 62 0 70 14 88 6 82 24Z" fill="${d}"/><path d="M14 62Q14 16 60 16Q106 16 106 62Q106 104 60 104Q14 104 14 62Z" fill="${c}"/><path d="M84 22Q106 34 106 62Q106 104 60 104Q100 84 84 22Z" fill="${d}"/><path d="M24 52Q24 30 60 34Q96 30 96 52Q90 72 60 66Q30 72 24 52Z" fill="#fff5df"/>`}[k];
 const y=k=='wolf'?50:k=='eagle'?50:54;
 const eyes={idle:`<circle cx="42" cy="${y}" r="9" fill="#fff"/><circle cx="78" cy="${y}" r="9" fill="#fff"/><circle cx="43" cy="${y-1}" r="5" fill="#14183d"/><circle cx="77" cy="${y-1}" r="5" fill="#14183d"/>`,
 happy:`<path d="M33 ${y+4}q9-14 18 0M69 ${y+4}q9-14 18 0" fill="none" stroke="#14183d" stroke-width="5" stroke-linecap="round"/>`,
 panic:`<circle cx="42" cy="${y}" r="12" fill="#fff"/><circle cx="78" cy="${y}" r="12" fill="#fff"/><circle cx="42" cy="${y}" r="3" fill="#14183d"/><circle cx="78" cy="${y}" r="3" fill="#14183d"/><path d="M108 28q8 14 0 19q-8-5 0-19" fill="#9cc6ff"/>`,
 sleep:`<path d="M34 ${y}q8 7 16 0M70 ${y}q8 7 16 0" fill="none" stroke="#14183d" stroke-width="4" stroke-linecap="round"/><text x="96" y="14" font-family="Fraunces,Georgia,serif" font-weight="900" font-size="24" fill="#fff5df" stroke="#14183d" stroke-width="4" paint-order="stroke">Zz</text>`}[m];
 const mouth=k=='eagle'?(m=='happy'||m=='panic'?'<path d="M44 66Q60 56 76 66L60 80Z" fill="#ffce47"/><path d="M48 82 60 86 72 82 60 98Z" fill="#e59a12"/>':'<path d="M44 66Q60 56 76 66L60 92Z" fill="#ffce47"/><path d="M60 60Q70 60 76 66L60 92Z" fill="#e59a12"/>')
 :{idle:'<path d="M48 86Q60 94 72 86" fill="none" stroke="#14183d" stroke-width="4" stroke-linecap="round"/>',happy:'<path d="M44 82H76Q74 101 60 101Q46 101 44 82Z" fill="#5a0d33"/><path d="M50 82 54 88 58 82ZM62 82 66 88 70 82Z" fill="#fff"/>',panic:'<path d="M46 91q5-8 9 0t9 0 9 0" fill="none" stroke="#14183d" stroke-width="4" stroke-linecap="round"/>',sleep:'<circle cx="60" cy="90" r="5" fill="#14183d"/>'}[m];
 const hat = crown ? '<path d="M36 12 30-22 46-6 60-28 74-6 90-22 84 12Q60 2 36 12Z" fill="#ffce47" stroke="#14183d" stroke-width="4" stroke-linejoin="round"/><path d="M74-6 90-22 84 12Q78 9 71 8Z" fill="#e59a12"/><circle cx="60" cy="-6" r="4.500" fill="#ff3d8f"/>' : "";
 return `<svg viewBox="0 ${crown ? -30 : 0} 120 ${crown ? 138 : 108}" aria-hidden="true">${head}${eyes}${mouth}${hat}</svg>`}
