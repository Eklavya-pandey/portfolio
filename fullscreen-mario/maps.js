/* Maps.js */
// Contains functions for creating, populating, and using maps

function resetMapsManager() {
  window.MapsManager = new MapsManagr({
    prething_maker: ObjectMaker,
    recipient: window.map_settings || window,
    recipient_receives: [
      "gravity",
      "fillStyle",
      "refy",
      "setting",
      "underwater",
      "time"
    ],
    groupings: [
      "scenery",
      "solid",
      "character",
      "text"
    ],
    on_spawn: function(prething, xloc) {
      var thing = prething.thing;
      addThing(thing, prething.xloc * unitsize - gamescreen.left, (map_settings.refy - prething.yloc) * unitsize);
    },
    entry_functions: {
      true: entryPlain,
      "normal": entryNormal,
      "Castle": entryCastle,
      "Cloud": entryCloud,
      "ExitPipeVertical": exitPipeVertical,
      "WalkToPipe": walkToPipe
    },
    entry_default: "plain",
    on_entry: function() { MapsManager.spawnMap((gamescreen.right + QuadsKeeper.getOutDifference() ) / unitsize); },
    macros: {
      "Floor": makeFloor,
      "Pipe": makePipe,
      "Ceiling": makeCeiling,
      "Tree": makeTree,
      "Shroom": makeShroom,
      "Water": makeWater,
      "Bridge": makeBridge,
      "PlatformGenerator": makePlatformGenerator,
      "EndCastleOutside": makeEndCastleOutside,
      "StartCastleInside": makeStartCastleInside,
      "EndCastleInside": makeEndCastleInside
    },
    macros_defaults: {
      "Fill": {
        "xwidth": 8,
        "yheight": 8
      }
    },
    patterns: window.Scenery,
    defaults: {
      Map: {
        curloc: -1
      },
      Area: {
        floor: 140,
        refy: 140, // floor + yloc
        time: 400,
        width: 0,
        underwater: false,
        gravity: round(12 * unitsize) / 100 // Typically .48
      },
      Location: {
        x: 0,
        y: 0,
        area: 0,
        entry: "normal"
      }
    },
    preload: {
      1: {
        2: "World12",
        3: "World13",
        4: "World14"
      }
    }
  });
  
  window.World11JSON = {
    "locations": [
      {"entry":true},
      {"area":1},
      {"entry":"ExitPipeVertical"},
      {"area":2,"entry":true},
      {"entry":"ExitPipeVertical"},
      {"area":3,"entry":true},
      {"entry":"ExitPipeVertical"},
      {"area":4},
      {"entry":"ExitPipeVertical"},
      {"area":5,"entry":true},
      {"area":6,"entry":true},
      {"area":5,"entry":true,"xloc":530}
    ],
    "areas": [
      // MAIN ROAD (INDIA)
      { "setting": "Overworld", "creation": [
        {"location":0},
        {"macro":"Pattern","pattern":"BackRegular","repeat":6},
        {"macro":"Floor","width":648},
        {"thing":"Block","x":128,"y":32},
        {"thing":"Brick","x":160,"y":32},
        {"thing":"Block","x":168,"y":32,"contents":"Mushroom"},
        {"thing":"Goomba","x":176,"y":8},
        {"thing":"Brick","x":176,"y":32},
        {"thing":"Block","x":176,"y":64},
        {"thing":"Block","x":184,"y":32},
        {"thing":"Brick","x":192,"y":32},
        {"macro":"Pipe","x":224,"height":16,"entrance":1},
        {"macro":"Pipe","x":304,"height":24,"exit":2},
        {"thing":"Goomba","x":436,"y":8},
        {"macro":"Pipe","x":464,"height":32,"entrance":3},
        {"thing":"Goomba","x":508,"y":8},
        {"thing":"Goomba","x":518,"y":8},
        {"macro":"Pipe","x":552,"height":32,"exit":4},
        {"thing":"Block","x":608,"y":40,"contents":"Mushroom1Up","hidden":true},
        {"macro":"Floor","x":664,"width":120},
        {"thing":"Brick","x":712,"y":32},
        {"thing":"Block","x":720,"y":32,"contents":"Mushroom"},
        {"thing":"Brick","x":728,"y":32},
        {"thing":"Brick","x":736,"y":32},
        {"thing":"Goomba","x":736,"y":72},
        {"thing":"Brick","x":744,"y":64},
        {"thing":"Brick","x":752,"y":64},
        {"thing":"Goomba","x":752,"y":72},
        {"macro":"Fill","thing":"Brick","x":760,"y":64,"xnum":5,"xwidth":8},
        {"macro":"Floor","x":808,"width":624},
        {"macro":"Fill","thing":"Brick","x":824,"y":64,"xnum":3,"xwidth":8},
        {"thing":"Brick","x":848,"y":32,"empty":true,"funnyLabel":["SORRY","OUT OF CASH!"]},
        {"thing":"Block","x":848,"y":64},
        {"thing":"Goomba","x":872,"y":8},
        {"thing":"Goomba","x":884,"y":8},
        {"thing":"Brick","x":896,"y":32},
        {"thing":"Brick","x":904,"y":32,"contents":"Star"},
        {"thing":"Block","x":944,"y":32,"empty":true,"funnyLabel":["ATM","OUT OF SERVICE!"]},
        {"thing":"Koopa","x":952,"y":12},
        {"thing":"Block","x":968,"y":32},
        {"thing":"Block","x":968,"y":64,"contents":"Mushroom"},
        {"thing":"Block","x":992,"y":32},
        {"thing":"Goomba","x":1008,"y":8},
        {"thing":"Goomba","x":1020,"y":8},
        {"thing":"Brick","x":1152,"y":32},
        {"macro":"Fill","thing":"Brick","x":1176,"y":64,"xnum":3,"xwidth":8},
        {"macro":"Fill","thing":"Goomba","x":1200,"y":8,"xnum":4,"xwidth":16},
        {"thing":"Brick","x":1232,"y":64},
        {"thing":"Brick","x":1240,"y":32},
        {"thing":"Block","x":1240,"y":64},
        {"thing":"Brick","x":1248,"y":32},
        {"thing":"Block","x":1248,"y":64},
        {"thing":"Brick","x":1256,"y":64},
        {"thing":"Stone","x":1280,"y":8},
        {"thing":"Stone","x":1288,"y":16,"height":16},
        {"thing":"Stone","x":1296,"y":24,"height":24},
        {"thing":"Stone","x":1304,"y":32,"height":32},
        {"thing":"Stone","x":1328,"y":32,"height":32},
        {"thing":"Stone","x":1336,"y":24,"height":24},
        {"thing":"Stone","x":1344,"y":16,"height":16},
        {"thing":"Stone","x":1352,"y":8},
        {"thing":"Stone","x":1392,"y":8},
        {"thing":"Stone","x":1400,"y":16,"height":16},
        {"thing":"Stone","x":1408,"y":24,"height":24},
        {"thing":"Stone","x":1416,"y":32,"height":32},
        {"thing":"Stone","x":1424,"y":32,"height":32},
        {"macro":"Floor","x":1448,"width":688},
        {"thing":"Stone","x":1448,"y":32,"height":32},
        {"thing":"Stone","x":1456,"y":24,"height":24},
        {"thing":"Stone","x":1464,"y":16,"height":16},
        {"thing":"Stone","x":1472,"y":8},
        {"macro":"Pipe","x":1512,"height":16,"entrance":7},
        {"thing":"Brick","x":1552,"y":32},
        {"thing":"Brick","x":1560,"y":32},
        {"thing":"Block","x":1568,"y":32},
        {"thing":"Brick","x":1576,"y":32},
        {"thing":"Goomba","x":1600,"y":8},
        {"thing":"Goomba","x":1612,"y":8},
        {"macro":"Pipe","x":1640,"height":16,"exit":8},
        {"thing":"Stone","x":1656,"y":8},
        {"thing":"Stone","x":1664,"y":16,"height":16},
        {"thing":"Stone","x":1672,"y":24,"height":24},
        {"thing":"Stone","x":1680,"y":32,"height":32},
        {"thing":"Stone","x":1688,"y":40,"height":40},
        {"thing":"Stone","x":1696,"y":48,"height":48},
        {"thing":"Stone","x":1704,"y":56,"height":56},
        {"thing":"Stone","x":1712,"y":64,"height":64,"width":16},
        {"macro":"EndCastleOutside","x":1788,"y":0},
        {"macro":"Pipe","x":1048,"height":16,"entrance":5},
        {"macro":"Pipe","x":1120,"height":16,"exit":6}
      ] },
      // ABOUT ME (MUMBAI)
      { "setting": "Underworld", "creation": [
        // Built from half of the original 1-2
        {"location":1},
        {"macro":"Floor","width":640},
        {"macro":"Fill","thing":"Brick","y":8,"ynum":11},
        {"macro":"Ceiling","x":48,"width":664},
        {"thing":"Block","x":56,"y":32,"infoKey":"about-1"},
        {"thing":"Block","x":80,"y":32,"contents":"Mushroom"},
        {"macro":"Fill","thing":"Block","x":88,"y":32,"xnum":4},
        {"thing":"Goomba","x":128,"y":8},
        {"thing":"Stone","x":136,"y":8},
        {"thing":"Goomba","x":136,"y":16},
        {"thing":"Stone","x":152,"y":16,"height":16},
        {"thing":"Stone","x":168,"y":24,"height":24},
        {"thing":"Stone","x":184,"y":32,"height":32},
        {"thing":"Stone","x":200,"y":32,"height":32},
        {"thing":"Stone","x":216,"y":24,"height":24},
        {"thing":"Goomba","x":232,"y":8},
        {"thing":"Brick","x":232,"y":40,"contents":"Coin","projectKey":"stock-trading-app"},
        {"thing":"Stone","x":248,"y":24,"height":24},
        {"thing":"Stone","x":264,"y":16,"height":16},
        {"thing":"Block","x":288,"y":32,"infoKey":"about-2"},
        {"macro":"Fill","thing":"Brick","x":312,"y":32,"ynum":3},
        {"thing":"Brick","x":320,"y":32},
        {"thing":"Coin","x":321,"y":39},
        {"macro":"Fill","thing":"Brick","x":328,"y":32,"ynum":3},
        {"macro":"Fill","thing":"Coin","x":330,"y":60,"xnum":4},
        {"thing":"Brick","x":336,"y":48},
        {"thing":"Brick","x":344,"y":48},
        {"macro":"Fill","thing":"Koopa","x":352,"y":12,"xnum":2,"xwidth":12},
        {"macro":"Fill","thing":"Brick","x":352,"y":32,"ynum":3},
        {"thing":"Brick","x":360,"y":32},
        {"thing":"Coin","x":361,"y":39},
        {"macro":"Fill","thing":"Brick","x":368,"y":32,"ynum":2},
        {"thing":"Brick","x":368,"y":48,"contents":"Star"},
        {"macro":"Fill","thing":"Brick","x":416,"y":32,"xnum":2,"ynum":5},
        {"macro":"Fill","thing":"Brick","x":432,"y":16,"xnum":2,"ynum":3},
        {"macro":"Fill","thing":"Brick","x":432,"y":72,"xnum":2,"ynum":2},
        {"macro":"Fill","thing":"Brick","x":464,"y":32,"xnum":4,"ynum":1},
        {"macro":"Fill","thing":"Brick","x":464,"y":72,"xnum":5,"ynum":2},
        {"macro":"Fill","thing":"Coin","x":465,"y":39,"xnum":4},
        {"thing":"Koopa","x":472,"y":12},
        {"thing":"Goomba","x":494,"y":8},
        {"macro":"Fill","thing":"Brick","x":496,"y":32,"xnum":2,"ynum":7},
        {"thing":"Goomba","x":510,"y":8},
        {"thing":"Block","x":520,"y":32,"infoKey":"about-3"},
        {"macro":"Fill","thing":"Brick","x":528,"y":72,"xnum":4,"ynum":2},
        {"macro":"Fill","thing":"Brick","x":536,"y":32,"ynum":5},
        {"macro":"Fill","thing":"Brick","x":544,"y":32,"xnum":2},
        {"thing":"Coin","x":545,"y":39},
        {"thing":"Brick","x":552,"y":40,"contents":"Mushroom"},
        {"macro":"Fill","thing":"Brick","x":576,"y":32,"xnum":2},
        {"thing":"Brick","x":576,"y":40},
        {"macro":"Fill","thing":"Brick","x":576,"y":48,"xnum":2,"ynum":3},
        {"thing":"Brick","x":584,"y":40,"contents":"Coin","projectKey":"investment-modules"},
        {"thing":"Goomba","x":584,"y":72},
        {"macro":"Fill","thing":"Brick","x":608,"y":32,"xnum":4},
        {"macro":"Fill","thing":"Goomba","x":608,"y":40,"xnum":2,"xwidth":12},
        {"macro":"Fill","thing":"Brick","x":608,"y":72,"xnum":4,"ynum":2},
        {"macro":"Floor","x":664,"width":436},
        {"macro":"Fill","thing":"Brick","x":672,"y":40,"xnum":6,"ynum":2},
        {"macro":"Fill","thing":"Coin","x":674,"y":64,"xnum":6},
        {"thing":"Brick","x":712,"y":88,"contents":"Mushroom1Up"},
        {"macro":"Ceiling","x":720,"width":184},
        {"thing":"Block","x":744,"y":32,"infoKey":"about-4"},
        {"macro":"Fill","thing":"Goomba","x":768,"y":8,"xnum":3,"xwidth":12},
        {"macro":"Pipe","x":800,"height":24,"pirhana":true},
        {"macro":"Pipe","x":848,"height":32,"pirhana":true},
        {"thing":"Goomba","x":880,"y":8},
        {"thing":"PipeHorizontal","x":912,"y":16,"entrance":2,"width":16},
        {"thing":"PipeVertical","x":928,"y":88,"height":88}
      ] },
      // EXPERIENCE (JAIPUR)
      { "setting": "Overworld", "creation": [
        // Built from the trees and lifts of the original 1-3, then the flying fish bridges of 2-3
        {"location":3},
        {"macro":"Pattern","pattern":"BackCloud","x":0,"y":4,"repeat":5},
        {"macro":"Floor","x":0,"y":0,"width":128},
        {"thing":"Block","x":96,"y":32,"infoKey":"exp-1"},
        {"macro":"Tree","x":144,"y":8,"width":32},
        {"macro":"Tree","x":192,"y":32,"width":64},
        {"macro":"Tree","x":208,"y":64,"width":40},
        {"macro":"Fill","thing":"Coin","x":217,"y":71,"xnum":3},
        {"thing":"Koopa","x":240,"y":76,"smart":true},
        {"macro":"Tree","x":256,"y":8,"width":24},
        {"thing":"Coin","x":266,"y":15},
        {"macro":"Tree","x":280,"y":40,"width":40},
        {"thing":"Block","x":296,"y":72,"infoKey":"exp-2"},
        {"macro":"Tree","x":320,"y":72,"width":56},
        {"macro":"Fill","thing":"Goomba","x":352,"y":80,"xnum":2,"xwidth":16},
        {"macro":"Tree","x":400,"width":32},
        {"macro":"Fill","thing":"Coin","x":402,"y":55,"xnum":2},
        {"thing":"Platform","x":440,"y":56,"width":24,"floating":true,"begin":-4,"end":56},
        {"macro":"Tree","x":472,"width":40},
        {"thing":"Block","x":472,"y":24,"contents":"Mushroom"},
        {"macro":"Tree","x":480,"y":64,"width":32},
        {"macro":"Fill","thing":"Coin","x":482,"y":71,"xnum":4},
        {"macro":"Tree","x":520,"width":40},
        {"macro":"Tree","x":560,"y":32,"width":24},
        {"thing":"Koopa","x":592,"y":76,"smart":true,"jumping":true,"floating":true,"begin":16,"end":88},
        {"macro":"Tree","x":608,"y":56,"width":48},
        {"thing":"Block","x":796,"y":48,"infoKey":"exp-3"},
        {"thing":"Goomba","x":640,"y":64},
        {"macro":"Fill","thing":"Coin","x":681,"y":63,"xnum":2},
        {"thing":"Platform","x":688,"y":40,"width":24,"sliding":true,"begin":660,"end":720},
        {"macro":"Fill","thing":"Coin","x":745,"y":71,"xnum":2},
        {"thing":"Platform","x":752,"y":32,"width":24,"sliding":true,"begin":770,"end":776},
        {"macro":"Fill","thing":"Coin","x":777,"y":71,"xnum":2},
        {"macro":"Tree","x":784,"y":16,"width":32},
        {"macro":"Bridge","x":832,"y":24,"width":136,"end":true},
        {"macro":"Bridge","x":968,"y":24,"width":128,"end":true},
        {"macro":"Fill","thing":"Coin","x":1002,"y":63,"xnum":4},
        {"thing":"Block","x":1080,"y":56,"infoKey":"exp-4"},
        {"macro":"Bridge","x":1096,"y":24,"width":128,"end":true},
        {"macro":"Floor","x":1240,"width":296},
        {"thing":"Koopa","x":1270,"y":12},
        {"macro":"Pipe","x":1312,"height":16,"entrance":4},
        {"thing":"Stone","x":1360,"y":88,"height":88}
      ] },
      // WORK (DELHI)
      { "setting": "Overworld", "creation": [
        // Built from the street of the original 2-1
        {"location":5},
        {"macro":"Floor","width":736},
        {"thing":"Block","x":72,"y":32,"infoKey":"onestepprint"},
        {"thing":"Brick","x":120,"y":32},
        {"thing":"Brick","x":128,"y":32,"contents":"Mushroom"},
        {"thing":"Brick","x":136,"y":32},
        {"thing":"Stone","x":160,"y":8},
        {"thing":"Stone","x":168,"y":16,"height":16},
        {"thing":"Stone","x":176,"y":24,"height":24},
        {"thing":"Stone","x":184,"y":32,"height":32},
        {"thing":"Stone","x":192,"y":40,"height":40},
        {"thing":"Goomba","x":192,"y":48},
        {"thing":"Block","x":224,"y":32,"hidden":true},
        {"thing":"Block","x":224,"y":64,"contents":"Mushroom1Up","hidden":true},
        {"macro":"Fill","thing":"Brick","x":232,"y":64,"xnum":3},
        {"thing":"Koopa","x":256,"y":12},
        {"thing":"Koopa","x":264,"y":12},
        {"thing":"Stone","x":272,"y":24,"height":24},
        {"thing":"Stone","x":280,"y":16,"height":16},
        {"thing":"Block","x":312,"y":32,"infoKey":"stock-trading-app"},
        {"thing":"Goomba","x":336,"y":8},
        {"thing":"Goomba","x":348,"y":8},
        {"macro":"Pipe","x":368,"height":24,"pirhana":"true"},
        {"thing":"Block","x":424,"y":32,"contents":"Mushroom"},
        {"macro":"Fill","thing":"Block","x":424,"y":64,"xnum":5},
        {"macro":"Fill","thing":"Block","x":432,"y":32,"xnum":4},
        {"thing":"Koopa","x":440,"y":44},
        {"thing":"Goomba","x":472,"y":8},
        {"thing":"Goomba","x":484,"y":8},
        {"thing":"Block","x":512,"y":32,"infoKey":"investment-modules"},
        {"thing":"Koopa","x":528,"y":12},
        {"macro":"Fill","thing":"Goomba","x":544,"y":8,"xnum":3,"xwidth":12},
        {"thing":"Brick","x":544,"y":32},
        {"thing":"Brick","x":552,"y":64,"contents":"Star"},
        {"thing":"Brick","x":560,"y":64,"xnum":3},
        {"macro":"Pipe","x":592,"height":24,"pirhana":true},
        {"macro":"Fill","thing":"Block","x":632,"y":32,"xnum":4},
        {"macro":"Fill","thing":"Brick","x":648,"y":64,"xnum":2},
        {"thing":"Brick","x":664,"y":64,"contents":"Coin"},
        {"macro":"Fill","thing":"Brick","x":672,"y":64,"xnum":2},
        {"macro":"Fill","thing":"Block","x":680,"y":32,"xnum":3},
        {"macro":"Fill","thing":"Goomba","x":704,"y":8,"xnum":3,"xwidth":12},
        {"macro":"Fill","thing":"Brick","x":736,"y":64,"xnum":4},
        {"macro":"Floor","x":768,"width":80},
        {"thing":"Goomba","x":820,"y":40},
        {"macro":"Pipe","x":824,"height":24,"pirhana":true},
        {"macro":"Floor","x":872,"width":336},
        {"thing":"Block","x":904,"y":32,"infoKey":"design-system"},
        {"thing":"Goomba","x":916,"y":24},
        {"thing":"Goomba","x":962,"y":8},
        {"macro":"Pipe","x":984,"height":16,"entrance":6},
        {"thing":"Stone","x":1032,"y":88,"height":88}
      ] },
      // SECRET BONUS (GOA - underwater, no portfolio content)
      { "setting": "Underwater", "underwater": true, "creation": [
        // Built from half of the original 2-2
        {"location":7},
        {"macro":"Floor","width":536},
        {"thing":"Block","x":72,"y":40,"funnyLabel":["NO OFFICE HERE","ONLY FISH"]},
        {"thing":"Coral","x":96,"y":24,"height":24},
        {"macro":"Fill","thing":"Coin","x":121,"y":7,"xnum":2},
        {"thing":"Stone","x":152,"y":32,"width":24},
        {"thing":"Blooper","x":184,"y":16},
        {"thing":"Goomba","x":208,"y":8},
        {"macro":"Fill","thing":"Coin","x":224,"y":64,"xnum":3},
        {"thing":"CheepCheep","x":240,"y":56},
        {"thing":"Coral","x":272,"y":40,"height":80},
        {"macro":"Fill","thing":"Coin","x":296,"y":7,"xnum":3},
        {"thing":"Block","x":312,"y":40,"funnyLabel":["WIFI NAHI HAI","THANK GOD"]},
        {"thing":"Stone","x":344,"y":32,"width":16},
        {"thing":"Coral","x":344,"y":48,"height":16},
        {"thing":"Blooper","x":376,"y":32},
        {"thing":"Coral","x":408,"y":32,"height":32},
        {"thing":"Goomba","x":430,"y":8},
        {"thing":"Blooper","x":448,"y":24},
        {"thing":"CheepCheep","x":480,"y":64,"red":true},
        {"thing":"Stone","x":520,"y":24,"height":24},
        {"thing":"Stone","x":528,"y":40,"height":40},
        {"macro":"Fill","x":546,"y":23,"xnum":3},
        {"thing":"Stone","x":576,"y":40,"height":40},
        {"macro":"Floor","x":576,"width":556},
        {"thing":"Stone","x":584,"y":24,"height":24},
        {"thing":"CheepCheep","x":616,"y":24},
        {"thing":"Stone","x":632,"y":24,"width":16,"height":24},
        {"thing":"Stone","x":632,"y":88,"width":16,"height":24},
        {"thing":"CheepCheep","x":640,"y":48},
        {"thing":"CheepCheep","x":656,"y":16},
        {"thing":"Stone","x":664,"y":64,"width":24},
        {"thing":"Blooper","x":672,"y":40},
        {"thing":"Coral","x":672,"y":80,"height":16},
        {"thing":"Goomba","x":700,"y":8},
        {"thing":"Coral","x":720,"y":24,"height":24},
        {"thing":"Block","x":744,"y":40,"funnyLabel":["KAAM BAAD MEIN","PEHLE COINS"]},
        {"thing":"Blooper","x":760,"y":80},
        {"thing":"CheepCheep","x":760,"y":56},
        {"thing":"CheepCheep","x":784,"y":80,"red":true},
        {"macro":"Fill","thing":"Coin","x":816,"y":15,"xnum":3},
        {"thing":"Stone","x":824,"y":32,"width":16},
        {"thing":"Coral","x":824,"y":64,"height":32},
        {"thing":"Blooper","x":848,"y":16},
        {"thing":"Goomba","x":890,"y":8},
        {"thing":"Stone","x":928,"y":40,"width":16},
        {"thing":"PipeHorizontal","x":952,"y":16,"entrance":8,"width":16},
        {"thing":"PipeVertical","x":968,"y":88,"height":88}
      ] },
      // PALACE (CONTACT): contact blocks, then the lava, fire bars, bridge and boss of the original 1-4
      { "setting": "Castle", "creation": [
        {"location":9},
        {"macro":"Floor","x":0,"y":0,"width":256},
        {"macro":"Fill","thing":"Brick","x":0,"y":88,"xnum":124,"xwidth":8},
        {"thing":"Block","x":72,"y":32,"infoKey":"contact-email"},
        {"thing":"Block","x":120,"y":32,"infoKey":"contact-linkedin"},
        {"thing":"Block","x":168,"y":32,"infoKey":"contact-behance"},
        {"thing":"Block","x":216,"y":32,"infoKey":"contact-whatsapp"},
        {"macro":"Fill","thing":"Coin","x":233,"y":31,"xnum":3,"xwidth":8},
        {"macro":"Water","x":256,"y":0,"width":24},
        {"macro":"Floor","x":280,"y":16,"width":24},
        {"thing":"Coin","x":289,"y":39},
        {"macro":"Water","x":304,"y":0,"width":24},
        {"macro":"Floor","x":328,"y":0,"width":208},
        {"thing":"CastleBlock","x":368,"y":32,"fireballs":6},
        {"thing":"Block","x":408,"y":32,"contents":"Mushroom"},
        {"thing":"CastleBlock","x":448,"y":32,"fireballs":6},
        {"macro":"Fill","thing":"Coin","x":473,"y":7,"xnum":4,"xwidth":8},
        {"thing":"Stone","x":512,"y":8},
        {"thing":"Stone","x":520,"y":16,"height":16},
        {"macro":"Floor","x":528,"y":24,"width":40},
        {"macro":"Water","x":568,"y":0,"width":104},
        {"thing":"CastleBridge","x":568,"y":24,"width":104},
        {"thing":"Bowser","x":640,"y":42},
        {"thing":"CastleChain","x":664,"y":32},
        {"thing":"Axe","x":676,"y":40},
        {"macro":"Floor","x":672,"y":0,"width":456},
        {"thing":"Stone","x":672,"y":32,"width":24,"height":32}
      ] },
      // CHOOSE YOUR NEXT WORLD (pipes to the other themes)
      { "setting": "Underworld", "creation": [
        {"location":10},
        {"macro":"Floor","x":0,"y":0,"width":360},
        {"macro":"Fill","thing":"Brick","x":0,"y":8,"ynum":11,"yheight":8},
        {"macro":"Pipe","x":40,"height":16,"entrance":"theme:editorial"},
        {"macro":"Pipe","x":96,"height":16,"entrance":"theme:windows98"},
        {"macro":"Pipe","x":152,"height":16,"entrance":"theme:designfile"},
        {"macro":"Pipe","x":208,"height":16,"entrance":"theme:scroll3d"},
        {"macro":"Pipe","x":264,"height":16,"entrance":"theme:road"},
        {"macro":"Fill","thing":"Brick","x":304,"y":8,"xnum":7,"ynum":11,"xwidth":8,"yheight":8}
      ] }
    ]
  };
  
  MapsManager.mapStore([1,1], World11JSON);
}



/* Map Transitions */

function setMap(name) {
  if(!name) name = MapsManager.getMapName();
  window.currentmap = name;
  gamecount = 0;
  gamehistory = [];
  resetQuadrants();
  // From shiftToLocation
  TimeHandler.clearAllEvents();
  TimeHandler.addEventInterval(updateDataTime, 25, Infinity);
  resetGameState();
  resetGameScreenPosition();
  resetQuadrants();
  
  // Globally accessible settings
  window.map_settings = {
    gravity: window.gravity,
    shifting: false,
    refy: 104,
    gravity: .48,
    maxyvel: 7,
    maxyvelinv: -7,
    floor: 104,
    underwater: false,
    jumpmod: 1.056,
    canscroll: true
  };
  
  // Ensure clean entity lists before spawning the map
  window.characters = [];
  window.solids = [];
  window.scenery = [];

  // MapsManager.setRecipient(map_settings);
  MapsManager.setMap(name);
  StatsHolder.set("world", name.join('-'));
  startDataTime();
  InputWriter.restart();
  if(window.onTitleScreen) {
    if(typeof refillCanvas === "function") refillCanvas();
    pause();
  } else {
    unpause();
  }
}

function entryPlain() {
  var me = placePlayer();
  setLeft(me, unitsizet16);
  setBottom(me, map_settings.floor * unitsize);
  me.nocollide = false;
}
function entryNormal() {
  var me = placePlayer();
  setLeft(me, unitsizet16);
  setTop(me, unitsizet16);
  me.nocollide = false;
}
function entryCastle() {
  var me = placePlayer();
  setBottom(me, unitsize * 56);
  setLeft(me, unitsizet2);
  me.nocollide = me.piping = false;
  me.placed = true;
}
function entryCloud() {
  var me = placePlayer();
}

function intoPipeVertical(me, pipe) {
  if(!pipe.entrance || !me.resting || 
      me.right + unitsizet2 > pipe.right ||
      me.left - unitsizet2 < pipe.left) return;
  pipePreparations(me);
  switchContainers(me, characters, scenery);
  unpause();
  var entrance = pipe.entrance;
  // Counted in game steps, so it keeps pace with the game on phones that draw slowly
  TimeHandler.addEventInterval(function() {
    shiftVert(me, unitsized4);
    if(me.top >= pipe.top) {
      setTimeout(function() { goToTransport(entrance); }, 700);
      return true;
    }
  }, 1, Infinity);
}
function intoPipeHorizontal(me, pipe) {
  // If Player isn't resting or swimming, he shouldn't be allowed to pipe
  // (resting may have been cleared at this point, so yvel is how it checks)
  // if(abs(me.yvel) > unitsized8) return;
  // if(!map.underwater) return;
  pipePreparations(me);
  switchContainers(me, characters, scenery);
  unpause();
  var entrance = pipe.entrance;
  TimeHandler.addEventInterval(function() {
    shiftHoriz(me, unitsized4);
    if(me.left >= pipe.left) {
      setTimeout(function() { goToTransport(entrance); }, 700);
      return true;
    }
  }, 1, Infinity);
}
function pipePreparations(me) {
  AudioPlayer.pauseTheme();
  AudioPlayer.play("Pipe");
  locMovePreparations(me);
  me.nofall = me.nocollide = nokeys = notime = true;
  me.movement = me.xvel = me.yvel = 0;
}

function exitPipeVertical(pipe) {
  switchContainers(player, characters, scenery);
  player.nofall = nokeys = notime = true;
  AudioPlayer.play("Pipe");
  setTop(player, pipe.top);
  setMidXObj(player, pipe, true);
  var dy = unitsize / -4;
  TimeHandler.addEventInterval(function() {
    shiftVert(player, dy, true);
    if(player.bottom <= pipe.top) {
      switchContainers(player, scenery, characters);
      player.nocollide = player.nofall = nokeys = notime = false;
      player.movement = movePlayer;
      return true;
    }
  }, 1, Infinity);
}

function walkToPipe() {
  placePlayer();
  startWalking(player);

  var hasPipingStarted = false,
      move = TimeHandler.addEventInterval(function() {
        if(player.piping) {
          // We have started piping
          AudioPlayer.pauseTheme();
          // nokeys = player.keys.run = notime = false;
          clearInterval(move);
          player.maxspeed = player.maxspeedsave;
        }
      }, timer);
}

function startWalking(me) {
  me.movement = movePlayer;
  me.maxspeed = me.walkspeed;
  nokeys = notime = me.keys.run = true;
  me.nofall = me.nocollide = false;
}

function locMovePreparations(me) {
  me.keys = new Keys();
  me.nocollide = 1;
  removeCrouch();
  removeClass(me, "running");
  removeClass(me, "jumping");
  removeClass(me, "flipped");
}

function goToTransport(transport) {
  // Goes to a new map
  if(transport instanceof Array) { 
    MapsManager.setMap(transport);
  }
  // Goes to a new Location
  else MapsManager.setLocation(transport);
}

/* Misc. Helpers */

// Distance from the yloc to botmax
//// Assumes yloc is in the form given by mapfuncs - distance from floor
function DtB(yloc, divider) {
  return (yloc + botmax) / (divider || 1);
}
function clearTexts() {
  if(window.texts)
    for(var i = texts.length - 1; i >= 0; --i)
      if(texts[i])
        removeChildSafe(texts[i], body);
  window.texts = [];
}
// Given a setting, returns the background color
function getAreaFillStyle(setting) {
  if(stringHas(setting, "Underworld") ||
     stringHas(setting, "Castle") ||
     stringHas(setting, "Night"))
      return stringHas(setting, "Underwater") ? "#2038ec" : "black";
  if(stringHas(setting, "Underwater")) return "#2038ec";
  return "#5c94fc";
}

function endLevel() {
  if(window.handleEndLevel) {
    return window.handleEndLevel();
  }
  if(currentmap[1]++ == 4) {
    ++currentmap[0];
    currentmap[1] = 1;
  }
  setMap(currentmap);
}


/* Macro functions for analyzePreThing
*/


function makeFloor(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      floor = proliferate({
        thing: "Floor",
        x: x,
        y: y,
        width: (reference.width || 8),
        height: DtB(y) + 24 // extra 24 so the player doesn't cause scrolling when falling
      }, reference, true );
  delete floor.macro;
  return floor;
}

function makePipe(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      height = reference.height || 16,
      pipe = proliferate({
        thing: "Pipe",
        x: x,
        y: y,
        width: 16,
        height: reference.height || 8
      }, reference, true),
      output = [pipe];
  
  delete pipe.macro;
  if(height == "Infinity") pipe.height = gamescreen.height;
  else pipe.y += height;
  
  if(reference.pirhana) {
    output.push({
      thing: "Pirhana",
      x: reference.x + 4,
      y: pipe.y + 12
    });
  }
  
  return output;
}

function makeCeiling(reference) {
  return {
    "macro": "Fill",
    "thing": "Brick",
    "x": reference.x,
    "y": 88, // ceillev
    "xnum": floor(reference.width / 8),
    "xwidth": 8
  };
}

function makeEndCastleOutside(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      output;
  
  // Output starts off with the general flag & collision detection
  output = [
    // Initial collision detector
    { thing: "DetectCollision", x: x + 8, y: y + 108, height: 108, activate: FlagCollisionTop, activate_fail: killNormal },
    // Flag (scenery)
    { thing: "Flag", x: x + .5, y: y + 79.5, "id": "endflag" },
    { thing: "FlagTop", x: x + 6.5, y: y + 84 },
    { thing: "FlagPole", x: x + 8, y: y + 80 },
    // Bottom stone
    { thing: "Stone", x: x + 4, y: y + 8 }
  ];

  if(
    typeof window !== "undefined" &&
    window.THEME === "india" &&
    window.library &&
    window.library.sprites &&
    window.library.sprites.scenery &&
    window.library.sprites.scenery.Castle
  ) {
    // Royal Ivory Taj Mahal (80x80 NES px = 40x40 units); central dark arch cols 32-47 aligns at x + 60..68
    output.push({
      thing: "Castle",
      x: x + 44,
      y: y + 40,
      width: 40,
      height: 40,
      spritewidth: 40,
      spriteheight: 40,
      repeat: false
    });
  } else {
    // Classic Castle outside (doorway centered at x + 60)
    output.push(
      { thing: "BrickPlain", x: x + 44, y: y + 16, width: 16, height: 16 },
      { thing: "BrickHalf", x: x + 44, y: y + 20, width: 16, height: 4 },
      { thing: "CastleDoor", x: x + 60, y: y + 20 },
      { thing: "BrickPlain", x: x + 68, y: y + 16, width: 16, height: 16 },
      { thing: "BrickHalf", x: x + 68, y: y + 20, width: 16, height: 4 },
      { thing: "CastleRailing", x: x + 44, y: y + 24 },
      { thing: "CastleRailingFilled", x: x + 52, y: y + 24, width: 24 },
      { thing: "CastleRailing", x: x + 76, y: y + 24 },
      { thing: "CastleTop", x: x + 52, y: y + 36 },
      { thing: "CastleTop", x: x + 64, y: y + 36 },
      { thing: "CastleRailing", x: x + 52, y: y + 40, width: 24 }
    );

    // If this is a big castle (*-3), extend with tall CastleWall backdrop
    if(reference.big) {
      output.push({ thing: "CastleWall", x: x + 44, y: y + 48, width: reference.wallwidth || 88 });
    }
  }

  // Full height, so holding jump during the walk to the castle cannot carry the player over it
  output.push({ thing: "DetectCollision", x: x + 60, y: y + 88, height: 88, activate: endLevelPoints });
  
  return output;
}

function makeEndCastleInside(reference) {
  var x = reference.x || 0,
      y = reference.y || 0;
  
  return [
    { "thing": "Stone", "x": x, "y": y + 88, "width": 256 },
    { "macro": "Water", "x": x, "y": y, "width": 104 },
    // Bridge & Bowser area
    { "thing": "CastleBridge", "x": x, "y": y + 24, "width": 104 },
    { "thing": "Bowser", "x": x + 69, "y": y + 42, "hard": reference.hard },
    { "thing": "CastleChain", "x": x + 96, "y": y + 32 },
    // Axe area
    { "thing": "Axe", "x": x + 104, "y": y + 40 },
    { "macro": "Floor", "x": x + 104, "y": y, "width": 152 },
    { "thing": "Stone", "x": x + 104, "y": y + 32, "width": 24, "height": 32 },
    { "thing": "Stone", "x": x + 112, "y": y + 80, "width": 16, "height": 24 },
    // Peach's Magical Happy Chamber of Fantastic Love
    { "thing": "ScrollBlocker", "x": 112 }
  ];
}

function makePlatformGenerator(reference) {
  return {
    thing: "PlatformGenerator",
    x: reference.x || 0,
    y: reference.y || 120, // ceilmax (104) + 16
    width: reference.width || 4,
    dir: reference.dir || 1
  }
}

function makeTree(reference) {
  // Although the tree trunks in later trees overlap earlier ones, it's ok because
  // the pattern is indistinguishible when placed correctly.
  var x = reference.x || 0,
      y = reference.y || 0,
      dtb = DtB(y),
      width = reference.width || 24;
  return [
    { "thing": "TreeTop", "x": x, "y": y, "width": width },
    { "thing": "TreeTrunk", "x": x + 8, "y": y - 8, "width": width - 16, "height": dtb - 8 }
  ];
}

function makeShroom(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      dtb = DtB(y),
      width = reference.width || 24;
  return [
    { "thing": "ShroomTop", "x": x, "y": y, "width": width },
    { "thing": "ShroomTrunk", "x": x + (width - 8) / 2, "y": y - 8, "height": dtb - 8 }
  ];
}

function makeWater(reference) {
  var x = reference.x || 0,
      y = (reference.y || 0) + 2, // water is 3.5 x 5.5
      output = proliferate({
        "thing": "Water",
        "x": x,
        "y": y,
        height: DtB(y)
      }, reference, true);
  delete output.macro;
  return output;
}

function makeBridge(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      width = max(reference.width || 0, 16),
      output = [];
  
  // A beginning column reduces the width and pushes it forward
  if(reference.begin) {
    width -= 8;
    output.push({ "thing": "Stone", "x": x, "y": y, "height": DtB(y) });
    x += 8;
  }
  
  // An ending column just reduces the width 
  if(reference.end) {
    width -= 8;
    output.push({ "thing": "Stone", "x": x + width, "y": y, "height": DtB(y) });
  }
  
  // Between any columns is a BridgeBase with a Railing on top
  output.push({ "thing": "BridgeBase", "x": x, "y": y, "width": width });
  output.push({ "thing": "Railing", "x": x, "y": y + 4, "width": width });
  
  return output;
}

function makeStartCastleInside(reference) {
  var x = reference.x || 0,
      y = reference.y || 0,
      width = (reference.width || 0) - 40,
      output = [
        { "thing": "Stone", "x": x, "y": y + 48, "width": 24, "height": DtB(48) },
        { "thing": "Stone", "x": x + 24, "y": y + 40, "width": 8, "height": DtB(40) },
        { "thing": "Stone", "x": x + 32, "y": y + 32, "width": 8, "height": DtB(32) }
      ];
  if(width > 0)
    output.push({ "macro": "Floor", "x": x + 40, "y": y + 24, "width": width });
  return output;
}