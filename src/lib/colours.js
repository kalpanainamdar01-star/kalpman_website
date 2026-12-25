// Swatch colours for the colour names used in the admin. Common ethnic-wear names are listed;
// anything else is tried as a CSS colour name (e.g. "Dark Khaki" → darkkhaki).
const NAMED = {
  maroon: "#6d1424", wine: "#5a1428", burgundy: "#6b1631", red: "#b3202e", rani: "#c2185b", "rani pink": "#c2185b",
  pink: "#e88aa6", "baby pink": "#f4c2cf", "onion pink": "#e3a3a0", peach: "#f2b38f", coral: "#f0745f", rust: "#a8471f",
  orange: "#e7782b", mustard: "#d6a21e", yellow: "#efc93b", gold: "#c9a24b", golden: "#c9a24b", "antique gold": "#b39256",
  beige: "#e2cfb0", cream: "#f3e7cf", ivory: "#f6efdf", "off white": "#f3eee3", white: "#ffffff", silver: "#c0c0c6",
  grey: "#8d8d94", gray: "#8d8d94", black: "#1d1a1c", brown: "#6e4a32", coffee: "#5b3a29",
  green: "#2f7d4a", "bottle green": "#11503a", emerald: "#0f7a54", olive: "#6f7436", mint: "#a8dcc0", "pista": "#b5d39a", "pista green": "#b5d39a",
  "sea green": "#2e8b74", teal: "#0f7173", "rama": "#1f8a8a", "rama green": "#1f8a8a", turquoise: "#3cb8b2",
  blue: "#2a5bb5", "royal blue": "#2747a8", navy: "#1f2b5b", "navy blue": "#1f2b5b", "sky blue": "#8cc4ea", "powder blue": "#b6d0e2",
  purple: "#6a2c8c", violet: "#7b3fa0", lavender: "#b9a4d8", lilac: "#c8a2c8", magenta: "#b0236f", indigo: "#3b2a8c", plum: "#6b2a55",
  multicolour: "conic-gradient(#c2185b,#e7782b,#efc93b,#2f7d4a,#2a5bb5,#6a2c8c,#c2185b)",
  multicolor: "conic-gradient(#c2185b,#e7782b,#efc93b,#2f7d4a,#2a5bb5,#6a2c8c,#c2185b)",
};

/** A CSS background for a colour name, e.g. "Royal Blue" → "#2747a8". */
export function swatch(name = "") {
  const key = name.toLowerCase().trim().replace(/\s+/g, " ");
  if (NAMED[key]) return NAMED[key];
  // Same answer on the server and in the browser. A name that is not a CSS colour is dropped by the
  // browser, and the swatch keeps its neutral default from the stylesheet.
  return key.replace(/[^a-z]/g, "");
}
