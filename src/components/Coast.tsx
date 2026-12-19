// Original illustration. The foreground sits flush with the lower edge of the progress panel.
export function Coast() {
  return (
    <svg className="coast" viewBox="0 0 360 322" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#e5f4f0" stopOpacity="0" />
          <stop offset=".56" stopColor="#fdf3d8" />
          <stop offset="1" stopColor="#f6e9b9" />
        </linearGradient>
        <linearGradient id="sea" x2=".25" y2="1">
          <stop stopColor="#98d7cd" />
          <stop offset="1" stopColor="#2d9c9a" />
        </linearGradient>
        <linearGradient id="rock" x2=".5" y2="1">
          <stop stopColor="#28666a" />
          <stop offset="1" stopColor="#0b3f4a" />
        </linearGradient>
        <linearGradient id="light" x2="1" y2=".2">
          <stop stopColor="#ffc66d" />
          <stop offset="1" stopColor="#ffe2a0" />
        </linearGradient>
        <g id="pine">
          <path d="M0 0l-5 18 3-1-6 14 4-1-7 16h22L4 30l4 1-6-14 3 1z" />
          <path d="M-1 42h2v12h-2z" />
        </g>
        <g id="gull">
          <path
            d="M0 0Q6 -1 11 5Q13 -1 21 -3"
            stroke="#336264"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h360v214H0z" />
      <circle cx="241" cy="139" r="44" fill="url(#light)" />
      <g fill="#fffdf1">
        <path d="M125 104q13-5 24-4 15-12 31 0 14-1 24 4zM267 84q11-6 26-5 12-15 29-4 9-2 17 5l21 4zM0 124q12-4 27-3 11-7 20 0l14 3z" />
        <path d="M191 154h64l-20 3h-63zM272 125h72l-42 3z" opacity=".68" />
      </g>
      <use href="#gull" transform="translate(163 59) rotate(-9)" />
      <use href="#gull" transform="translate(193 42) scale(.64)" />
      <use href="#gull" transform="translate(201 72) scale(.51)" />
      <path
        d="M0 173q50-35 112-6l64 14q24-16 47-9 37 6 78-18 29-12 59-9v54H0"
        fill="#afd7c5"
      />
      <path d="M360 148l-37 12-26 16-36 5-26 10h125z" fill="#72b4ac" />
      <path d="M0 189h360v133H0z" fill="url(#sea)" />
      <path
        d="M0 189h360M145 195h157m-101 9h87m-104 4h47m-77 11h39m93-5h47m-36 52h34m-115-15h33m-10 25h35m4 19h30m-78 10h34"
        stroke="#e1f2dc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M213 190h59l-17 3h-35zm5 7h47l-24 2zm8 5h28l-19 2zm-11 10h45l-27 3zm14 8h23l-13 2zm-8 12h27l-21 2zm15 7h19l-7 2z"
        fill="#ffecc2"
      />
      <path d="M360 164l-31 7-14 13-27 7 58-2 14-3z" fill="#408f88" />
      <g fill="#428f88">
        {[310, 317, 324, 328, 336, 341, 350, 358].map((x, i) => (
          <use
            key={x}
            href="#pine"
            transform={
              "translate(" +
              x +
              " " +
              (175 - i * 3) +
              ") scale(" +
              (0.21 + i * 0.045) +
              ")"
            }
          />
        ))}
      </g>
      <path d="M0 154l42-6 34 12 37 5 24 16 58 13 15 10H0z" fill="#579e90" />
      <path d="M0 162l41-7 33 18 29 9 39 2 18 13 23 5 5 13H0z" fill="#327d78" />
      <g transform="translate(292 206)">
        <path stroke="#305e62" strokeWidth="1.3" d="M0 0v36" />
        <path d="M-2 4l-18 27h18z" fill="#fffbea" />
        <path d="M2 11l11 20H2z" fill="#ffdd9c" />
        <path d="M-23 34h41l-5 6h-29z" fill="#145962" />
        <path d="M-29 42h54m-34 4H8" stroke="#d2f4e4" strokeWidth="1.6" />
      </g>
      <g transform="translate(90 69)">
        <path d="M-10 32h20l9 80h-38z" fill="#fffceb" />
        <path d="M-10 32h9l-2 80h-16z" fill="#b6d3ca" />
        <path d="M-12 51h24l2 18h-28z" fill="#e0754e" />
        <path d="M-12 51h10l-1 18h-11z" fill="#ad5641" />
        <path d="M-13 28h26l-4 9H-9zM-10 12h20v16h-20z" fill="#174958" />
        <path d="M-7 15H7v10H-7z" fill="#ffcf71" />
        <path d="M-14 13L0 2l14 11z" fill="#c95d40" />
        <path
          d="M0-4v9m-14 23h28m-28 0v-7h28v7m-16-13v12m6-12v12"
          stroke="#164958"
          strokeWidth="1.7"
        />
        <path
          d="M2 41h4v7H2zm0 34h4v8H2zm-5 35V98a5 5 0 0110 0v12z"
          fill="#245665"
        />
        <path d="M16 91h25v19H16z" fill="#fff2ce" />
        <path d="M12 94l9-11h17l8 11z" fill="#c96240" />
        <path d="M28 98h6v9h-6z" fill="#225463" />
      </g>
      <g fill="#1d655e">
        <use href="#pine" transform="translate(9 111) scale(1.45)" />
        <use href="#pine" transform="translate(30 132) scale(.99)" />
        <use href="#pine" transform="translate(47 146) scale(.7)" />
        <use href="#pine" transform="translate(141 151) scale(.71)" />
        <use href="#pine" transform="translate(151 160) scale(.6)" />
      </g>
      <path
        d="M0 175l42 1 25-6 35 4 44 5 30 22-37 9-63-7-76 14z"
        fill="#89ae68"
      />
      <path
        d="M0 181l50-1 35 6 35-5 29 8 20 10 29 8 7 12 27 12-42 3-22-5-83 7L0 250z"
        fill="#38746b"
      />
      <path
        d="M0 186l49-5 23 10 33 2 14 11 18-6 19 4 23 23 25 9-98 3-46 16L0 254z"
        fill="url(#rock)"
      />
      <path
        d="M63 191l25 5-17 32-22 2zm64 14l11-6-6 23-24 9zm30 3l12 12 9 10-20-7z"
        fill="#4a8981"
      />
      <path
        d="M99 243q63-9 127-6l-18 3-76 3zM76 259l123 2-46 3zM122 273l59 4-30 1z"
        fill="#b1e3cd"
      />
      <path
        d="M0 223l39-7 30 10 39 22 48 11-11 8 23 23 45 13 29 19H0z"
        fill="#19635d"
      />
      <path
        d="M0 241q28-15 52 9 31-8 52 17 30 1 43 23l46 32H0z"
        fill="#0c484c"
      />
      <g fill="#589478">
        {[
          [16, 245],
          [32, 265],
          [53, 249],
          [66, 273],
          [90, 283],
          [120, 303],
          [144, 311],
          [13, 292],
        ].map(([x, y], i) => (
          <g
            key={i}
            transform={
              "translate(" + x + " " + y + ") rotate(" + (i * 23 - 50) + ")"
            }
          >
            <path d="M0 20Q-14 2-5-14Q4-7 0 20Q4-6 15-3Q12 12 0 20" />
          </g>
        ))}
      </g>
      <g fill="#ffce79">
        {[
          [7, 241],
          [26, 250],
          [40, 257],
          [39, 246],
          [55, 270],
          [71, 262],
          [97, 290],
          [90, 280],
          [116, 302],
          [134, 305],
          [122, 290],
          [81, 307],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 2 : 3} />
        ))}
      </g>
    </svg>
  );
}
