{
const ExStats = require("exstats");
const METERS_PER_MILE = 1609.344;

// Anton font (SIL Open Font License), 42px high. Only contains - . 0-9 :
const FONT = atob("AAAAAAAAAAAAAAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAA/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf///+AB/////gH/////4P/////8P/////8f/////+f/////+///////////////4AAAH//wAAAD//wAAAD//4AAAH///////////////f/////+f/////+P/////8P/////4D/////wB/////gAH///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/AAAAAB/AAAAAD+AAAAAD+AAAAAH8AAAAAP//////f////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+AAAHA/+AAD/D/+AAP/H/+AA//P/+AB//f/+AD//f/+AP////+Af////+A////4AD////wAH////wAf/z//wB//j/////+D/////8D/f///4D/f///wD/f///AD/P//+AD/H//4AD/D//gAD/Af+AAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfAAf+AD/AAf/wH/AAf/4P/AAf/8f/AAf/+f/AAf/+f/AAf////AAf////AAAP//4H8AD//wH8AD//wP+AD//4f/gH///////////////f/////+f/////+P/////8P//f//4D/+P//wB/8H//AAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+AAAAAf+AAAAH/+AAAA//+AAAP//+AAD///+AA////+AH////+A////j+A///4D+A//+AD+A//AAD+A/wAAD+A////////////////////////////////////////////////////////AAAAD+AAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/A///4P/w///4P/4///4P/8///4P/+///4P/+///4P/+///4P/////4P///wfgAH//w/AAD//w/AAD//x/gAH//x//////w//////w////+/w////+/wf///8/wf///8/wP///w/wD///AAAAP/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB///4AA/////gD/////4H/////8P/////8f/////+f/////+///////////////wA/AH//gB+AD//gD+AD//gD/AH//8D//////D////f/D///+f/D///+f/B///8P/B///8H/A///4D/Af//gAPAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAAA/wAAAAB/wAAAH//wAAB///wAAP///wAB////wAP////wB/////wH/////w//////z//////////+A/////AA////4AA///+AAA///wAAA///AAAA//4AAAA//gAAAA/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wD/8AD/8P//gH/+///4P/////8f/////8f/////+f/////+///////////////wP+AH//wP8AD//wP8AD//4f+AH///////////////f/////+f/////+f/////8P/////4H/+f//wB/8P//AAPAB/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAAAA//8A/gD///A/4H///g/8P///g/8f///w/+f///w/+////w//////w///8B/wD//wAfwB//wAfgB//wAfgB///////////////f/////+f/////+f/////8P/////8H/////4D/////gAf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/AB/AAB/AB/AAB/AB/AAB/AB/AAB/AB/AAB/AB/AAB/AB/AAB/AB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=");
const FONT_WIDTHS = atob("Eg4BGxsbGxsbGxsbGw8=");
const FONT_HEIGHT = 42;

const exs = ExStats.getStats(["time", "dist", "bpm", "maxbpm"]);
let hasFix = false;
let hadFix = false; // has there been a GPS fix since the app started?
let results; // values frozen at the end of a ride (undefined unless a ride has just ended)

const getValues = () => ({
  time: exs.stats.time.getString(),
  miles: exs.state.distance / METERS_PER_MILE,
  bpm: exs.state.BPM,
  maxBPM: exs.state.maxBPM
});

const bigFont = () => g.setFontCustom(FONT, 45, FONT_WIDTHS, FONT_HEIGHT);

const draw = () => {
  const riding = exs.state.active;
  const v = results || getValues();
  // Before a ride the highest reading so far isn't meaningful
  const maxBPM = (riding || results) ? v.maxBPM : 0;
  const miles = v.miles.toFixed(v.miles < 99.995 ? 2 : 1);

  g.reset().setColor("#000").setBgColor("#fff").clearRect(0, 0, 175, 175);
  g.fillRect(0, 47, 175, 47).fillRect(0, 95, 175, 95).fillRect(88, 95, 88, 159);

  bigFont().setFontAlign(0, -1).drawString(v.time, 88, 3);

  // distance, with its unit in a smaller font, centered as one item
  const milesWidth = g.stringWidth(miles);
  g.setFont("6x8:3");
  const x = (176 - (milesWidth + 4 + g.stringWidth("mi"))) >> 1;
  g.setFontAlign(-1, -1).drawString("mi", x + milesWidth + 4, 72);
  bigFont().drawString(miles, x, 51);

  g.setFontAlign(0, -1);
  g.drawString(v.bpm || "--", 44, 116).drawString(maxBPM || "--", 133, 116);
  g.setFont("6x8:2").drawString("HR", 44, 97).drawString("MAX", 133, 97);

  g.setBgColor(hasFix ? "#0f0" : "#f00").clearRect(0, 160, 87, 175);
  g.setColor(hasFix ? "#000" : "#fff").drawString(hasFix ? "GPS" : "NO GPS", 44, 161);
  g.setBgColor(riding ? "#0f0" : results ? "#f00" : "#ff0").clearRect(88, 160, 175, 175);
  g.setColor(results ? "#fff" : "#000");
  g.drawString(riding ? "RIDING" : results ? "ENDED" : "READY", 133, 161);
};

const onButton = () => {
  if (exs.state.active) {
    // exstats keeps updating heart rate after stop(), so keep our own copy
    results = getValues();
    exs.stop();
  } else {
    results = undefined;
    // exstats remembers its last position, even from a previous day. Without a
    // current fix, forget it so the gap isn't counted as distance ridden
    if (!hasFix) exs.state.thisGPS = {};
    exs.start();
  }
  draw();
};

Bangle.on("GPS", fix => {
  hasFix = !!fix.fix;
  if (hasFix && !hadFix) {
    // Only for the first fix, so losing and regaining it mid-ride doesn't buzz
    hadFix = true;
    Bangle.buzz(1000);
    draw();
  }
});

// Act when the button is released, so that holding it to exit doesn't also end the ride
Bangle.setUI({ mode: "custom", btnRelease: onButton });
draw();
setInterval(draw, 1000);
}
