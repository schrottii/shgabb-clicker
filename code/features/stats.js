///////////////////////////////////
// Stats   #6D61696E736563
///////////////////////////////////

function statIncrease(name, number) {
    //console.log(name, number);
    if (game.stats[name].mantissa != undefined) {
        if (isNaN(game.stats_prestige[name])) game.stats_prestige[name] = new Decimal(0);
        if (isNaN(game.stats_today[name])) game.stats_today[name] = new Decimal(0);

        game.stats[name] = game.stats[name].add(number);
        game.stats_prestige[name] = game.stats_prestige[name].add(number);
        game.stats_today[name] = game.stats_today[name].add(number);
    }
    else {
        if (isNaN(game.stats_prestige[name])) game.stats_prestige[name] = 0;
        if (isNaN(game.stats_today[name])) game.stats_today[name] = 0;

        game.stats[name] += number;
        game.stats_prestige[name] += number;
        game.stats_today[name] += number;
    }

    if (game.stats.hms >= 1000 && currentMStep() != undefined) {
        currentMStep().conditionProgress(name, number);
    }
}

var statCurr = ["shgabb", "sw", "gs", "si", "cop", "fishvalue"];
var statTypes = ["stats", "stats_prestige", "stats_today"];

function numberSaver(number) {
    if (number == undefined) number = 0;
    // turn a break infinity object (mantissa - exponent) into a simple string, for saving
    // mantissa: 1.2, exponent: 10 -> 1.2e10
    if (number.mantissa == undefined) {
        if (number.toString().split("e+")[1] != undefined) {
            number = new Decimal(number.toString().split("e+")[0] + "e" + Math.floor(number.toString().split("e+")[1]));
        }
        else {
            number = new Decimal(number);
        }
    }
    return "" + number.mantissa + "e" + number.exponent;
}

function numberLoader(number) {
    // same thing but load the saved string
    // 1.2e10 -> mantissa: 1.2, exponent: 10
    return new Decimal("" + number);
}

function fn(number) {
    if (number == undefined) return "?";

    // return basic number if it is 0 - 999 999
    if (number < 1000000) return (number < 100) ? ((number * 1).toFixed(2).substr((number * 1).toFixed(2).length - 2, 2) == "00" ? (number * 1).toFixed(2).split(".")[0] : (number * 1).toFixed(2)) : (number * 1).toFixed(0);

    // 1 million or more? do notation stuff
    let notationSymbol = ""; // M, :joy:, etc.

    // Breakinfinity numbers
    if (number.mantissa == undefined) {
        number = new Decimal(number);
        // note: originally (early 2.5) I was planning on doing 2 fn methods, pretty much, one for breakinf, one normal
        // but I just realized that's tons of effort when I can just force decimal you
    }

    switch (settings.notation) {
        case "normal": // 1M, 10M
            //notationSymbol = normalNotation[Math.floor(number.exponent / 3) - 2];

            let m = (number.mantissa * Math.pow(10, number.exponent % 3)).toFixed(2);

            if (number.lt(1e12)) {
                return m + " " + pre.start[Math.floor(number.exponent / 3)];
            }
            if (number.gt(1e303)) {
                return m + " ???";
            }

            let newE = number.exponent - 3;
            let thousand = Math.floor(newE / 3000) < 10 ? pre.thousands[Math.floor(newE / 3000)] : "[" + formatNumber(Math.floor(newE / 3000)) + "]M";
            return m + " " + thousand +
                pre.hundreds[Math.floor(newE / 300) % pre.hundreds.length] +
                pre.ones[Math.floor(newE / 3) % pre.ones.length] +
                pre.tens[Math.floor(newE / 30) % pre.tens.length];
            break;

        case "scientific": // special case: 1e6, 1e7
            return number.mantissa.toString().substr(0, 4) + "e" + number.exponent.toString();
            break;
        case "engineering": // special case: 1E6, 10E6
            return (number.mantissa * Math.pow(10, number.exponent.toString() % 3)).toString().substr(0, 4) + "E" + (Math.floor(number.exponent.toString() / 3) * 3);
            break;
        case "alphabet": // 1a, 10a
            notationSymbol = alphabetNotation[Math.floor(number.exponent / 3) - 2];
            break;
    }

    let numberDisplay = (number.mantissa * (Math.pow(10, number.exponent % 3))).toString().substr(0, 4);
    if (numberDisplay.substr(2, 4) == "00") numberDisplay = numberDisplay.substr(0, 2);
    if (numberDisplay.substr(-1) == ".") numberDisplay = numberDisplay.split(".")[0];

    return numberDisplay + notationSymbol;
}

var statDisplay = 1;
function statLoader(title, format = true) {
    switch (statDisplay) {
        case 1:
            return format ? fn(game.stats[title]) : game.stats[title];
        case 2:
            return format ? fn(game.stats_prestige[title]) : game.stats_prestige[title];
        case 3:
            return format ? fn(game.stats_today[title]) : game.stats_today[title];
    }
}

function statsSet(no) {
    document.getElementById("statsTime1").style.backgroundColor = "white";
    document.getElementById("statsTime2").style.backgroundColor = "white";
    document.getElementById("statsTime3").style.backgroundColor = "white";
    document.getElementById("statsTime" + no).style.backgroundColor = "yellow";

    statDisplay = no;
    updateStats();
}

var higherStatsSize = 200;
function updateStats() {
    // LEFT SIDE
    ui.stats.innerHTML = "<div style='float: left; width: 50%; min-height: " + higherStatsSize + "px' class='square2' id='statsDisplayLeft'>"
        + "<b>Progress:</b>"
        + "<br />Highest More Shgabb: " + statLoader("hms")
        + "<br />Total Clicks: " + (parseInt(statLoader("clicks", false)) + parseInt(statLoader("idleClicks", false)))
        + "<br />Normal Clicks: " + statLoader("clicks")
        + "<br />Idle Clicks: " + statLoader("idleClicks")
        + "<br />(v4.6) Critical Clicks: " + statLoader("criticalClicks")
        + "<br />(v4.6) Sandwich Clicks: " + statLoader("swClicks")
        + "<br />Total Time: " + (game.stats.playTime > 18000 ? (statLoader("playTime", false) / 3600).toFixed(1) + " hours" : statLoader("playTime"))
        + "<br />(v4.6) Clicking Time: " + (game.stats.playTimeClicking > 18000 ? (statLoader("playTimeClicking", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeClicking"))
        + "<br />(v4.6) Fridge Time: " + (game.stats.playTimeFridge > 18000 ? (statLoader("playTimeFridge", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeFridge"))
        + "<br />Total Prestiges: " + statLoader("pr")
        + "<br />Total Ads watched: " + statLoader("ads")
        + (statDisplay == 1 ? "<br />(SC: " + game.stats.wads.sc + "/SA: " + game.stats.wads.sa + "/MSW: " + game.stats.wads.msw + "/FS: " + game.stats.wads.fs + "/MC: " + game.stats.wads.mc + "/MSI: " + game.stats.wads.msi + "/MG: " + game.stats.wads.mg + ")" : "")
        + "<br />"

        + "<br /><b>Currencies:</b>"
        + "<br />Total Shgabb: " + statLoader("shgabb")
        + "<br />Total Sandwiches: " + statLoader("sw")
        + "<br />Total Golden Shgabb: " + statLoader("gs")
        + "<br />Total Gems: " + statLoader("tgems")
        + "<br />Total Silicone Shgabb: " + statLoader("si")
        + "<br />Total Artifact Scrap: " + statLoader("artifactScrap")
        + "<br />Total Améliorer: " + statLoader("ame")
        + "<br />Total Amess: " + statLoader("amess")
        + "<br />Total Pearls: " + calcPearls()
        + "<br />Total Chengas: " + statLoader("chenga")
        + "<br />Total Bags: " + statLoader("bags")
        + "<br />Total Copper Shgabb: " + statLoader("cop")
        + "<br />Total Copper Clicks: " + statLoader("copClicks")
        + "<br />Total Etenvs: " + statLoader("etenvs")
        + "<br />Total Iron: " + statLoader("iron")
        + "<br />Total Bananas: " + statLoader("bananas")
        + "<br />Total Banana Seeds: " + statLoader("bananaseeds")
        + "<br />"

        + "<br /><b>Events:</b>"
        + "<br />Total Gifts: " + statLoader("gifts")
        + "<br />Total Cakes: " + statLoader("cakes")
        + "<br />Total Qian: " + statLoader("qian")
        + "<br />Total Eggs: " + statLoader("eggs")
        + "<br />Found Couples: " + statLoader("couples")
        + "<br />Total Shorts: " + statLoader("shorts")
        + "<br />Total Witch Shgabb: " + statLoader("witchshgabb")
        + "<br />Total Event currencies: " + (new Decimal(statLoader("gifts")).add(statLoader("cakes")).add(statLoader("qian")).add(statLoader("eggs")).add(statLoader("shorts")).add(statLoader("witchshgabb")))
        + "<br />Total Events Summoned: " + statLoader("events")
        + "<br />(v4.6) Time during Events: " + (game.stats.playTimeEvent > 18000 ? (statLoader("playTimeEvent", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeEvent"))
        + "<br />"

        + "<br /><b>Shgic Shgac Shgoe:</b>"
        + "<br />Total SSS wins: " + statLoader("tttw") + " (Points: " + statLoader("tttpw") + ")"
        + "<br />Total SSS losses: " + statLoader("tttl") + " (Points: " + statLoader("tttpl") + ")"
        + "<br />(v4.6) Total Time: " + (game.stats.playTimeShgic > 18000 ? (statLoader("playTimeShgic", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeShgic"))
        + "<br />"

        + "<br /><b>Fishgang:</b>"
        + "<br />Total Trash: " + statLoader("trash")
        + "<br />Total Fish: " + statLoader("fish")
        + "<br />Total Fish Weight: " + statLoader("fishweight") + " (Best: " + game.bfishweight + ")"
        + "<br />Total Fish Value: " + statLoader("fishvalue") + " (Best: " + game.bfishvalue + ")"
        + "<br />(v4.6) Total Time: " + (game.stats.playTimeFishgang > 18000 ? (statLoader("playTimeFishgang", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeFishgang"))
        + "<br />"

        + "<br /><b>The Mine:</b>"
        + "<br />Tiles walked: " + statLoader("mineTiles")
        + "<br />Total mining progress: " + statLoader("mineProgress")
        + "<br />Mined GS: " + statLoader("mineGS")
        + "<br />Mined Silicone: " + statLoader("mineSI")
        + "<br />Mined Copper: " + statLoader("mineCOP")
        + "<br />Mined Iron: " + statLoader("mineIRON")
        + "<br />(v4.6) Total Time: " + (game.stats.playTimeMine > 18000 ? (statLoader("playTimeMine", false) / 3600).toFixed(1) + " hours" : statLoader("playTimeMine"))
        + "<br />"


        + "</div><div style='float: right; width: 50%; min-height: " + higherStatsSize + "px' class='square2' id='statsDisplayRight'>"

        // RIGHT SIDE
        + "<b>Chances:</b>"
        + "<br />Click Cooldown: " + getCooldown().toFixed(2) + "s" + (getCooldown() == 0.1 ? " [MAX]" : "")
        + "<br />Critical Hit Chance: " + (getCritChance()) + "%"
        + "<br />Critical Hit Power: x" + (getCritPower())
        + "<br />Sandwich Chance: " + (shgabbUpgrades.swChance.currentEffect() * (ads.moreSandwiches.getCurrentBoost())).toFixed(2) + "%"
        + "<br />Gem Chance: " + fn(getGemChance()) + "%" + (getGemChance() == 10 + getArtifact(308).getValue(0) ? " [MAX]" : "") + " (+" + getArtifactsSimpleBoost("gems").toFixed(2) + ")"
        + "<br />Copper Chance: " + getCopperChance().toFixed(1) + "%"
        + "<br />Luck: " + Math.floor(luck)
        + (isEvent("christmas") ? "<br />Gift Chance: 1/" + Math.ceil(250 / getCooldown()) : "")
        + "<br />"

        + "<br /><b>Progress:</b>"
        + "<br />Achievements: " + game.ach.length + "/" + achievements.length
        + "<br />Améliorer Levels: " + getTotalAme()
        + "<br />Total Tiers: " + fn(getTotalTiers())
        + "<br />"

        + "<br />Artifacts: " + getArtifactAmount() + "/" + totalAmountOfArtifacts()
        + "<br />- Common: " + getArtifactAmount(1) + "/" + totalAmountOfArtifacts(1)
        + "<br />- Rare: " + getArtifactAmount(2) + "/" + totalAmountOfArtifacts(2)
        + "<br />- Epic: " + getArtifactAmount(3) + "/" + totalAmountOfArtifacts(3)
        + "<br />- Legendary: " + getArtifactAmount(4) + "/" + totalAmountOfArtifacts(4)
        + "<br />"

        + "<br />" + (unlockedArtifacts() ? "<b>Artifact Chances:</b>"
            + "<br />Common " + (1 / 8 * getArtifactGainBoost()).toFixed(3) + "% (1/" + Math.ceil(800 / getArtifactGainBoost()) + ")" + (allArtifactsOfRarity(1) ? " [ALL]" : "")
            + "<br />Rare " + (1 / 40 * getArtifactGainBoost()).toFixed(3) + "% (1/" + Math.ceil(4000 / getArtifactGainBoost()) + ")" + (allArtifactsOfRarity(2) ? " [ALL]" : "")
            + "<br />Epic " + (1 / 320 * getArtifactGainBoost()).toFixed(3) + "% (1/" + Math.ceil(32000 / getArtifactGainBoost()) + ")" + (allArtifactsOfRarity(3) ? " [ALL]" : "")
            + "<br />Legendary " + (1 / 10000 * getArtifactGainBoost()).toFixed(3) + "% (1/" + Math.ceil(1000000 / getArtifactGainBoost()) + ")" + (allArtifactsOfRarity(4) ? " [ALL]" : "")
            : "Artifacts locked!")
        + "<br />Total Artifact gain multi: x" + getArtifactGainBoost()
        + "<br />"

        + "<br /><b>Artifact effects:</b>"
        // this can be done better
        + (getArtifactsSimpleBoost("clickspeed") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("clickspeed")) + " click cooldown") : "")
        + (getArtifactsSimpleBoost("shgabb") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("shgabb")) + " Shgabb") : "")
        + (getArtifactsSimpleBoost("clickshgabb") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("clickshgabb")) + " Click Shgabb") : "")
        + (getArtifactsSimpleBoost("autoshgabb") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("autoshgabb")) + " Auto Shgabb") : "")
        + (getArtifactsSimpleBoost("resetshgabb") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("resetshgabb")) + " Reset Shgabb") : "")
        + (getArtifactsSimpleBoost("sw") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("sw")) + " Sandwiches") : "")
        + (getArtifactsSimpleBoost("gs") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("gs")) + " Golden Shgabb") : "")
        + (getArtifactsSimpleBoost("prestigegs") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("prestigegs")) + " Prestige GS") : "")
        + (getArtifactsSimpleBoost("clicksi") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("clicksi")) + " Click Silicone") : "")
        + (getArtifactsSimpleBoost("si") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("si")) + " Silicone Shgabb") : "")
        + (getArtifactsSimpleBoost("gemchance") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("gemchance")) + " Gem chance") : "")
        + (getArtifactsSimpleBoost("gems") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("gems")) + " Gem amount") : "")
        + (getArtifactsSimpleBoost("bags") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("bags")) + " Bags") : "")
        + (getArtifactsSimpleBoost("cop") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("cop")) + " Copper") : "")
        + (getArtifactsSimpleBoost("copChance") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("copChance")) + " Copper Chance") : "")
        + (getArtifactsSimpleBoost("artifactchance") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("artifactchance")) + " Artifact chance") : "")
        + (getArtifactsSimpleBoost("lorechance") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("lorechance")) + " Lore chance") : "")
        + (getArtifactsSimpleBoost("wispchance") > 1 ? ("<br />x" + fn(getArtifactsSimpleBoost("wispchance")) + " Wisp chance") : "")

        + "</div>";

    higherStatsSize = Math.max(document.getElementById("statsDisplayLeft").offsetHeight, document.getElementById("statsDisplayRight").offsetHeight);
}