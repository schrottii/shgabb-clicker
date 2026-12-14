// Game made by Schrottii - editing or stealing is prohibited!

// Main JS File

///////////////////////////////////
// Variables and UI   #6D61696E736563
///////////////////////////////////

var doBuyMax = false;
var dateload = new Date();
var timeSinceFullUIUpdate = dateload.getHours() + ":" + dateload.getMinutes();
var firstClick = true;
var userLinux = false;

// some timers
var autoSaveTime = 10;
var quoteTime = 0;
var sandwichTime = 1;
var sandwichFreezeTime = 60;
var time = 0;
var oldTime = 0;

// UI, display, render stuf
var ui = {
    tutorial: {
        container: "tutorial",
        image: "tutorialImage",
        text: "tutorialText",
        next: "tutorialNext"
    },

    SIDEBAR: document.getElementById("SIDEBAR"),
    sosobar: document.getElementById("sosobar"),
    GAMECONTENT: document.getElementById("GAMECONTENT"),

    // Server
    playercount: document.getElementById("server_playercount"),
    server_isConnected: document.getElementById("server_isConnected"),
    server_loggedin: document.getElementById("server_loggedin"),

    // Bars
    cooldownBar: document.getElementById("cooldownBar"),
    adBar: document.getElementById("adBar"),
    threeBars: document.getElementById("threeBars"),
    threeBars2: document.getElementById("threeBars2"),

    sandwichBar: document.getElementById("sandwichBar"),
    sandwichBar2: document.getElementById("sandwichBar2"),
    autoBar: document.getElementById("autoBar"),
    autoBar2: document.getElementById("autoBar2"),
    prestigeBar: document.getElementById("prestigeBar"),
    prestigeBar2: document.getElementById("prestigeBar2"),

    sandwichBarText: document.getElementById("sandwichBarText"),
    sandwichBarText2: document.getElementById("sandwichBarText2"),
    autoBarText: document.getElementById("autoBarText"),
    autoBarText2: document.getElementById("autoBarText2"),
    prestigeBarText: document.getElementById("prestigeBarText"),
    prestigeBarText2: document.getElementById("prestigeBarText2"),

    // Essential displays / top
    gameTitle: document.getElementById("gametitle"),
    gameName: document.getElementById("gameName"),
    quote: document.getElementById("quoteText"),
    patchNotes: document.getElementById("patchNotes"),
    settings: document.getElementById("settings"),
    stats: document.getElementById("stats"),
    achievements: document.getElementById("achievements"),
    achievementsamount: document.getElementById("achievementsamount"),
    playerprofile: document.getElementById("playerProfileRender"),
    gameLoadingText: document.getElementById("gameLoadingText"),

    // Click button
    clickButton: document.getElementById("clickButton"),
    clickButton2: document.getElementById("clickButton2"),
    idleModeRender: document.getElementById("idleModeRender"),
    idleModeRender2: document.getElementById("idleModeRender2"),

    // Joke ad stuff
    adContent: document.getElementById("adContent"),
    adButton: document.getElementById("adButton"),
    adStartButton: document.getElementById("adStartButton"),

    // Amount displays
    shgabbAmount: document.getElementById("shgabbAmount"),
    swAmount: document.getElementById("swAmount"),
    gsAmount: document.getElementById("gsAmount"),
    siAmount: document.getElementById("siAmount"),
    gemAmount: document.getElementById("gemAmount"),
    gemAmountTotal: document.getElementById("gemAmountTotal"),
    ameAmount: document.getElementById("ameAmount"),
    artifactScrapAmount: document.getElementById("artifactScrapAmount"),
    bagAmount: document.getElementById("bagAmount"),
    copAmount: document.getElementById("copAmount"),
    pearlAmount: document.getElementById("pearlAmount"),
    bananaAmount: document.getElementById("bananaAmount"),
    ironAmount: document.getElementById("ironAmount"),

    topSquare: document.getElementById("topSquare"),
    topSquareDisplay: document.getElementById("topSquareDisplay"),
    topSquareDisplay2: document.getElementById("topSquareDisplay2"),

    // Upgrades
    upgradesrender: document.getElementById("upgradesrender"),
    swupgradesrender: document.getElementById("swupgradesrender"),
    gsupgradesrender: document.getElementById("gsupgradesrender"),
    siupgradesrender: document.getElementById("siupgradesrender"),
    ameupgradesrender: document.getElementById("ameupgradesrender"),
    bagupgradesrender: document.getElementById("bagupgradesrender"),
    copupgradesrender: document.getElementById("copupgradesrender"),
    pearlupgradesrender: document.getElementById("pearlupgradesrender"),
    bananaupgradesrender: document.getElementById("bananaupgradesrender"),
    ironupgradesrender: document.getElementById("ironupgradesrender"),

    // Cheats
    cheatCurrency: document.getElementById("cheatCurrency"),
    cheatAmount: document.getElementById("cheatAmount"),
    cheatDisplay: document.getElementById("cheatDisplay"),

    // New Artifact/Achievement display thing
    popup: document.getElementById("popup"),
    popup2: document.getElementById("popup2"),
    popupImage: document.getElementById("popupImage"),
    popupImage2: document.getElementById("popupImage2"),
    popupName: document.getElementById("popupName"),
    popupName2: document.getElementById("popupName2"),
    popupText: document.getElementById("popupText"),
    popupText2: document.getElementById("popupText2"),

    // Notifications
    notifications: document.getElementById("notifications"),
    newestNotification: document.getElementById("newestnotif"),
    newestNotification2: document.getElementById("newestnotif2"),

    // Artifacts stuff
    artifacts: document.getElementById("artifacts"),
    artifactamount: document.getElementById("artifactamount"),
    artifactEquipped: document.getElementById("artifactEquipped"),
    artifactSearch: document.getElementById("artifactSearch"),
    currentArtis: document.getElementById("currentArtis"),

    // Shbook
    shbookArea: document.getElementById("shbookArea"),
    shbookHeader: document.getElementById("shbookHeader"),
    shbookSectionTitle: document.getElementById("shbookSectionTitle"),
    shbookLeft: document.getElementById("shbookLeft"),
    shbookRight: document.getElementById("shbookRight"),
    shbookSizeSlider: document.getElementById("shbookSizeSlider"),
    patchNotesSizeSlider: document.getElementById("patchNotesSizeSlider"),

    // CURRENCIES
    // Sandwiches
    helpButton: document.getElementById("helpButton"),
    autoInfo: document.getElementById("autoInfo"),

    // GS
    prestigeButton: document.getElementById("prestigebutton"),

    // Silicone
    siliconeBoost: document.getElementById("siliconeBoost"),

    // Gems (offers, storage)
    gemOffers: document.getElementById("gemOffers"),
    gemStorageContainer: document.getElementById("gemStorageContainer"),
    gemStorageDisplay: document.getElementById("gemStorageDisplay"),
    gemStorageAmount: document.getElementById("gemStorageAmount"),

    // Ameliorer
    ameReset: document.getElementById("amereset"),
    ameReset2: document.getElementById("amereset2"),
    ameconvert: document.getElementById("ameconvert"),
    ameResetText: document.getElementById("ameResetText"),

    // Pearls
    pearlSection: document.getElementById("pearlSection"),
    pearlreset: document.getElementById("pearlreset"),
    pearlreset2: document.getElementById("pearlreset2"),

    // Bananas
    bananaSection: document.getElementById("bananaSection"),
    bananaSeedButton: document.getElementById("bananaSeedButton"),
    bananatreesrender: document.getElementById("bananatreesrender"),

    // iron man vs captain america who will win
    // Iron / Scrapyard
    ironSection: document.getElementById("ironSection"),
    scrapyardSection: document.getElementById("scrapyardSection"),
    scrapyardRender: document.getElementById("scrapyardRender"),
    scrapyardFloatingText: document.getElementById("scrapyardFloatingText"),

    // FEATURES
    eventRender: document.getElementById("eventRender"),
    challengeRender: document.getElementById("challengeRender"),
    generatorsRender: document.getElementById("generatorsRender"),
    blackMarketRender: document.getElementById("blackMarketRender"),

    // Other
    frWeb: document.getElementById("frWeb"),
    frGalaxy: document.getElementById("frGalaxy"),
    infoSectionLegal: document.getElementById("infoSectionLegal")
}

for (let u in ui.tutorial) {
    ui.tutorial[u] = document.getElementById(ui.tutorial[u]);
}

///////////////////////////////////
// Notations, hotkeys and beta   #6D61696E736563
///////////////////////////////////

// Notations
const upgradeColors = ["normal", "old", "custom"]
const notations = ["normal", "scientific", "engineering", "alphabet"];
const normalNotation = ["M", "B", "T", "q", "Q", "s", "S", "O", "N", "D", "UD", "DD", "TD", "qD", "QD", "sD", "SD", "OD", "ND", "V", "sV", "Tr", "UTR", "QU", "TQU", "qu", "Se", "Sp", "Oc", "No", "Améliorer", "What?!?!", "What?!?!2", "You Broke The Game", "I am crying", "no!!!", "WhyDoesFranceStillExist", "GodIsWatchingYou"];
const alphabetNotation = "a b c d e f g h i j k l m n o p q r s t u v w x y z A B C D E F G H I J K L M N O P Q R S T U V W X Y Z".split(" ")

var pre =
{
    start: ["", "K", "M", "B"],
    ones: ["", "U", "D", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "N"],
    tens: ["", "Dc", "Vg", "Tg", "Qag", "Qig", "Sxg", "Spg", "Og", "Ng"],
    hundreds: ["", "Ct", "DCt", "TCt", "QaCt", "QiCt", "SxCt", "SpCt", "OcCt", "NCt"],
    thousands: ["", "M", "DM", "TM", "qM", "QM", "sM", "SM", "OM", "NM"]
};

// More beta stuff
function cheatEngine(type) {
    let toCheat;
    if (cheatCurrency.value == "stats.playTime") toCheat = game.stats.playTime;
    else toCheat = game[cheatCurrency.value];
    switch (type) {
        case "add":
            toCheat += parseInt(cheatAmount.value);
            break;
        case "set":
            toCheat = parseInt(cheatAmount.value);
            break;
        case "sub":
            toCheat -= parseInt(cheatAmount.value);
            break;
    }
    game.cheated = true;
    if (cheatCurrency.value == "stats.playTime") game.stats.playTime = toCheat;
    else game[cheatCurrency.value] = toCheat;
    updateUI();
    updateArtifacts();
    updateGems();
}

var hotkeysEnabled = true;

function hotkeyNextSelection() {
    let nextOne = selectionTypes[selectedSelection - 1][selectionTypes[selectedSelection - 1].indexOf(selections[selectedSelection - 1]) - 1];
    if (nextOne != undefined) {
        selections[selectedSelection - 1] = nextOne;
    }
    else if (selections[selectedSelection - 1] == "none") {
        selections[selectedSelection - 1] = selectionTypes[selectedSelection - 1][selectionTypes[selectedSelection - 1].length - 1];
    }
    else {
        selections[selectedSelection - 1] = "none";
    }

    renderAllSelection();
}

function hotkeyPreviousSelection() {
    let nextOne = selectionTypes[selectedSelection - 1][selectionTypes[selectedSelection - 1].indexOf(selections[selectedSelection - 1]) + 1];
    if (nextOne != undefined) {
        selections[selectedSelection - 1] = nextOne;
    }
    else if (selections[selectedSelection - 1] == "none") {
        selections[selectedSelection - 1] = selectionTypes[selectedSelection - 1][0];
    }
    else {
        selections[selectedSelection - 1] = "none";
    }

    renderAllSelection();
}

// hotkeys
let recentKeys = [];
document.addEventListener('keydown', function (e) {
    if (currentModal != "") return;

    recentKeys.push(e.key);
    if (!BETA.isIndev && (e.key == 'F12' || (recentKeys.includes("Control") && recentKeys.includes("Shift") && (recentKeys.includes("i") || recentKeys.includes("I"))))) {
        if (e.key == 'F12') report("F12", 1);
        else report("CTRLSHIFTI", 1);
        recentKeys = [];
        e.preventDefault();
        return false;
    }

    if (!hotkeysEnabled) return false;
    if (unlockedArtifacts()) {
        if (e.key == '1') artifactLoadout(0);
        if (e.key == '2') artifactLoadout(1);
        if (e.key == '3') artifactLoadout(2);
        if (e.key == '4') artifactLoadout(3);
        if (e.key == '5') artifactLoadout(4);
        if (e.key == '6') artifactLoadout(5);
        if (e.key == '7') artifactLoadout(6);
        if (e.key == '8') artifactLoadout(7);
    }
    if (game.shgabb >= 1000000 && game.stats_prestige.playTime >= 15) {
        if (e.key == 'p') prestigeButton();
    }

    if (e.key == 'w' && selectedSelection > 1) {
        selectedSelection -= 1;
        renderAllSelection();
    }
    if (e.key == 's' && selectedSelection < 4) {
        selectedSelection += 1;
        renderAllSelection();
    }
    if (e.key == 'a') {
        hotkeyNextSelection();
        while (!isSelectionUnlocked(selections[selectedSelection - 1])) hotkeyNextSelection(); // these two are in case you don't have it (like event)
        renderAllSelection();
    }
    if (e.key == 'd') {
        hotkeyPreviousSelection();
        while (!isSelectionUnlocked(selections[selectedSelection - 1])) hotkeyPreviousSelection();
        renderAllSelection();
    }
    if (e.key == 'c') {
        selections[selectedSelection - 1] = "none";
        renderAllSelection();
    }

    if (selections[1] == "minigames" && wggj.canvas.currentScene == "mine") {
        if (e.key == 'ArrowUp') direction = "up";
        if (e.key == 'ArrowDown') direction = "down";
        if (e.key == 'ArrowLeft') direction = "left";
        if (e.key == 'ArrowRight') direction = "right";
        if (e.key == ' ') direction = "";
        e.preventDefault();
    }

    if (e.key == ' ') {
        clickButton();
        e.preventDefault();
    }
    return true;
}, false);

document.addEventListener('keydown', function (e) {
    if (e.key == "m") doBuyMax = true;
}, false);

document.addEventListener('keyup', function (e) {
    if (e.key == "m") doBuyMax = false;
}, false);

ui.cheatAmount.oninput = () => {
    ui.cheatDisplay.innerHTML = fn(ui.cheatAmount.value);
}

ui.cheatAmount.onfocus = () => {
    hotkeysEnabled = false;
}

ui.cheatAmount.onblur = () => {
    hotkeysEnabled = true;
}

ui.artifactSearch.onfocus = () => {
    hotkeysEnabled = false;
}

ui.artifactSearch.onblur = () => {
    hotkeysEnabled = true;
}

ui.artifactSearch.oninput = () => {
    updateArtifacts();
}

window.addEventListener('keydown', function (e) {
    if (e.keyIdentifier == 'U+000A' || e.keyIdentifier == 'Enter' || e.keyCode == 13) {
        if (e.target.nodeName == 'BUTTON' || e.target.nodeName == 'BODY') {
            e.preventDefault();
            return false;
        }
    }
}, true);

///////////////////////////////////
// rendering   #6D61696E736563
///////////////////////////////////

// currency image
function cImg(imgname, inline = false) {
    return '<img class="' + (inline ? "inlineCurrency" : "currency") + '" src="images/currencies/' + imgname + '.png" />';
}

// Update functions
function updateBG() {
    var body = document.getElementsByTagName('body')[0];
    if (settings.background || isChallenge(5)) {
        // No background (-> black)
        body.style.backgroundImage = "none";
        body.style.backgroundColor = "black";
    }
    else {
        // Background is enabled
        body.style.backgroundColor = "none";

        if (settings.eventBG && isEvent("any")) {
            if (isEvent("christmas") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-christmas.png)";
            else if (isEvent("anniversary") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-anniversary.png)";
            else if (isEvent("lunar") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-lunar.png)";
            else if (isEvent("egg") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-easter.png)";
            else if (isEvent("pride") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-pride.png)";
            else if (isEvent("summer") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-summer.png)";
            else if (isEvent("shgabbthewitch") && settings.eventBG) body.style.backgroundImage = "url(images/backgrounds/bg-stw.png)";
        }
        else {
            body.style.backgroundImage = "url(images/backgrounds/bg-normal.png)";
        }
    }
}

function updateTopSquare() {
    let long = settings.sidebar;
    if (settings.topSquare != 1 || false) {
        let render = "";

        let currencyNames = ["öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö", "öö"];
        if (settings.topSquare == 2) currencyNames = [" Shgabb", " Sandwiches", " Golden Shgabb", " Silicone Shgabb", " Gems", " Améliorer", " Artifact Scrap", " Bags", " Copper", " Bananas"];

        if (long && settings.topSquare == 2) render = render + "<span style='float: left'>";
        render = render + " " + ui.shgabbAmount.innerHTML.split(currencyNames[0]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long && settings.topSquare == 0) render = render + "<br />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: right'>";
        if (unlockedSandwiches()) render = render + " " + ui.swAmount.innerHTML.split(currencyNames[1]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long) render = render + "<br style='clear: both' />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: left'>";
        if (unlockedGS()) render = render + " " + ui.gsAmount.innerHTML.split(currencyNames[2]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long && settings.topSquare == 0) render = render + "<br />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: right'>";
        if (unlockedSilicone()) render = render + " " + ui.siAmount.innerHTML.split(currencyNames[3]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long || settings.topSquare == 0) render = render + "<br style='clear: both' />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: left'>";
        if (unlockedGems()) render = render + " " + ui.gemAmount.innerHTML.split(currencyNames[4]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long && settings.topSquare == 0) render = render + "<br />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: right'>";
        if (unlockedAmeliorer()) render = render + " " + ui.ameAmount.innerHTML.split(currencyNames[5]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long) render = render + "<br style='clear: both' />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: left'>";
        if (unlockedArtifactUpgrading()) render = render + " " + ui.artifactScrapAmount.innerHTML.split(currencyNames[6]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long && settings.topSquare == 0) render = render + "<br />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: right'>";
        if (unlockedBags()) render = render + " " + ui.bagAmount.innerHTML.split(currencyNames[7]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long) render = render + "<br style='clear: both' />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: left'>";
        if (unlockedCopper()) render = render + " " + ui.copAmount.innerHTML.split(currencyNames[8]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        if (long && settings.topSquare == 0) render = render + "<br />";

        if (long && settings.topSquare == 2) render = render + "<span style='float: right'>";
        if (unlockedBananas()) render = render + " " + ui.bananaAmount.innerHTML.split(currencyNames[9]).shift();
        if (long && settings.topSquare == 2) render = render + "</span>";
        //if (long) render = render + "<br style='clear: both' />";

        if (!long) {
            ui.topSquareDisplay.innerHTML = render;
            ui.topSquareDisplay.style.display = "";
            ui.topSquareDisplay2.style.display = "none";
        }
        else {
            ui.topSquareDisplay2.innerHTML = render;
            ui.topSquareDisplay.style.display = "none";
            ui.topSquareDisplay2.style.display = "";
        }
    }
}

function updateCurrencies() {
    if (unlockedSandwiches()) ui.shgabbAmount.innerHTML = cImg("shgabb") + fn(game.shgabb) + " Shgabb (" + fn(calcShgabbAuto()) + "/s)";
    else ui.shgabbAmount.innerHTML = cImg("shgabb") + fn(game.shgabb) + " Shgabb";

    if (unlockedSandwiches()) ui.swAmount.innerHTML = cImg("sandwich") + fn(game.sw) + " Sandwiches";
    else ui.swAmount.innerHTML = "";

    if (unlockedGS()) ui.gsAmount.innerHTML = cImg("gs") + fn(game.gs) + " Golden Shgabb";
    else ui.gsAmount.innerHTML = "";

    if (unlockedSilicone()) ui.siAmount.innerHTML = cImg("silicone") + fn(game.si) + " Silicone Shgabb (" + fn(getSiliconeProduction()) + "/s)";
    else ui.siAmount.innerHTML = "";

    if (unlockedGems()) ui.gemAmount.innerHTML = cImg("gem") + fn(currentGems()) + " Gems";
    else ui.gemAmount.innerHTML = "";

    if (unlockedAmeliorer()) ui.ameAmount.innerHTML = cImg("ameliorer") + game.ame + " Améliorer";
    else ui.ameAmount.innerHTML = "";

    if (unlockedArtifactUpgrading()) ui.artifactScrapAmount.innerHTML = cImg("artifactscrap") + game.artifactScrap + " Artifact Scrap";
    else ui.artifactScrapAmount.innerHTML = "";

    if (unlockedBags()) ui.bagAmount.innerHTML = cImg("bag") + fn(game.bags) + " Bags";
    else ui.bagAmount.innerHTML = "";

    if (unlockedCopper()) ui.copAmount.innerHTML = cImg("copper") + fn(game.cop) + " Copper";
    else ui.copAmount.innerHTML = "";

    if (unlockedFishing() && ui.pearlSection.style.display != "none") ui.pearlAmount.innerHTML = cImg("pearl") + fn(game.pearls) + " Pearls";
    else ui.pearlAmount.innerHTML = "";

    if (unlockedBananas()) ui.bananaAmount.innerHTML = cImg("banana") + fn(game.bananas) + " Bananas";
    else ui.bananaAmount.innerHTML = "";

    if (unlockedMine() && ui.ironSection.style.display != "none") ui.ironAmount.innerHTML = cImg("iron") + fn(game.iron) + " Iron Shgabb";
    else ui.ironAmount.innerHTML = "";
}

function updateUI() {
    // Update UI
    if (game.profile.id == "") {
        game.profile.id = Math.random().toString(16).slice(2);
        game.profile.startVer = gameVersion;
        game.profile.startDay = today();
        game.profile.name = "Name";
    }
    if (game.profile.startVer == "") game.profile.startVer = gameVersion;
    if (game.profile.startDay == "") game.profile.startDay = today();
    if (game.profile.startDay == undefined) game.profile.startDay = today();
    if (game.profile.startDay == "20240100") game.profile.startDay = "20241101";

    // Click Button
    let CBRender;
    if (game.clickCooldown > 0) {
        CBRender = getArtifact(307).isEquipped() ? ("<img src='images/arti/dice-" + Math.ceil((game.clickCooldown % 0.6) * 10) + ".png' width='32px'>") : game.clickCooldown.toFixed(2);
        ui.clickButton.style["background-color"] = "#01f8fd";
        ui.clickButton.style.backgroundSize = 100 * (game.clickCooldown / clickCooldown) + "% 100%";
        ui.clickButton2.style["background-color"] = "#01f8fd";
        ui.clickButton2.style.backgroundSize = 100 * (game.clickCooldown / clickCooldown) + "% 100%";
    }
    else {
        // clickable
        let diceRender = (getArtifact(307).isEquipped() ? ("<img src='images/arti/dice-" + getArtifact(307).getValue(0) + ".png' width='32px'>") : "");
        let gooRender = (getArtifact(314).isEquipped() && hoodGoo > 0 ? ("<img src='images/arti/hoodgoo.png' width='32px'>") : "");

        let amount = calcShgabbClick();
        if (hoodGoo != 0) amount = hoodGoo;
        if (getArtifact(321).isEquipped() && getArtifact(321).forceshgabb != undefined) amount = getArtifact(321).forceshgabb;

        CBRender = diceRender + gooRender + "+"
            + fn(amount)
            + cImg("shgabb", true) + diceRender;

        ui.clickButton.style["background-color"] = "#2e269a";
        ui.clickButton.style.backgroundSize = "0% 100%";
        ui.clickButton2.style["background-color"] = "#2e269a";
        ui.clickButton2.style.backgroundSize = "0% 100%";

        if (game.idleMode == true && game.idleModeTime >= getCooldown(true)) clickButton("idlemode");
    }
    ui.clickButton.innerHTML = ui.clickButton2.innerHTML = CBRender;

    //ui.cooldownBar.value = game.clickCooldown;
    //ui.cooldownBar.max = getCooldown();

    // Sandwiches
    if (selection("sandwich")) {
        ui.autoInfo.innerHTML = "<b>Auto info:</b><table align='center' style='text-align: left;'>"
            + "<tr><td>Fridge Time: </td><td>" + Math.max(0, sandwichFreezeTime).toFixed(1) + "s/" + getFreezeTime().toFixed(0) + "s</tr>"
            + "<tr><td>Normal Auto Prod.: </td><td>" + fn(calcShgabbAuto(false, "auto")) + (calcShgabbAuto(false, "auto") > 0 ? " (" + (100 * calcShgabbAuto(false, "auto") / calcShgabbAuto()).toFixed(1) + "%)" : "") + "</tr>"
            + "<tr><td>Cheese Prod.: </td><td>" + fn(calcShgabbAuto(false, "cheese")) + (calcShgabbAuto(false, "cheese") > 0 ? " (" + (100 * calcShgabbAuto(false, "cheese") / calcShgabbAuto()).toFixed(1) + "%)" : "") + "</tr>"
            + "<tr><td>Total Prod.: </td><td>" + fn(calcShgabbAuto()) + "</tr>"
            + "</table>";
    }

    ui.sandwichBar.value = sandwichFreezeTime;
    ui.sandwichBar2.value = sandwichFreezeTime;
    ui.sandwichBar.max = getFreezeTime();
    ui.sandwichBar2.max = getFreezeTime();
    ui.sandwichBarText.innerHTML = "<sup>(Fridge)</sup> " + ui.sandwichBar.value.toFixed(1) + "s/" + ui.sandwichBar.max + "s";
    ui.sandwichBarText2.innerHTML = ui.sandwichBar.value.toFixed(1) + "s/" + ui.sandwichBar.max + "s";

    // Ads
    if (unlockedAds() && !settings.noAds) {
        ui.adBar.value = (adTime / adMax) * 100;
        if (currentBoost == "none" && adStatus != "watching") ui.adContent.style.display = "";
    }
    else {
        ui.adContent.style.display = "none";
    }

    // GS
    updatePrestigeButton();

    if (selection("ameliorer")) {
        if (game.stats_prestige.playTime >= 600) ui.ameResetText.innerHTML = "";
        else ui.ameResetText.innerHTML = "<br />Available in " + Math.round(600 - game.stats_prestige.playTime) + "s!";
    }

    ui.bananaSeedButton.innerHTML = "<b>Plant a Banana Tree (" + getBananaTreeAmount() + "/4)</b><br />Banana Seeds: " + game.bananaseeds;

    updateTopSquare();
    updateCurrencies();

    if (selection("stats")) updateStats();

    // Notifications
    renderNotifications();
}

function updateEVERYTHING() {
    dateload = new Date();
    timeSinceFullUIUpdate = dateload.getHours() + ":" + dateload.getMinutes();

    ui.helpButton.style.display = game.stats.hms >= 25 ? "" : "none";

    updateArtifacts();
    updateBG();
    updateCurrencies();
    updateGems();
    updateQuote();
    updateStats();
    updateTopSquare();
    updateUI();
    updateUpgradeColors();
    updateUpgrades();

    renderAmeConvert();
    renderUpgrades();
    renderAchievements();
    renderAllSelection(true);
    updateArtifacts();
    renderChallenges();
    renderCurrentEvent();
    renderGemOffers();
    renderPlayerProfile();
    if (currentSettingSection != 3) renderSettings();
    renderShbook(true);
    renderBananaTrees();
}

///////////////////////////////////
// WGGJ setup   #6D61696E736563
///////////////////////////////////

function startupWGGJ(targetCanvas = "wggjCanvas") {
    wggjCanvas = document.getElementById(targetCanvas);
    wggjCTX = wggjCanvas.getContext("2d");

    wggjCanvas.style.display = "";

    wggjCanvas.addEventListener("pointerdown", wggjEventsOnClick);
    wggjCanvas.addEventListener("pointerup", wggjEventsOnPointerUp);
    wggjCanvas.addEventListener("pointerleave", wggjEventsOnPointerUp);
    wggjCanvas.addEventListener("pointermove", wggjEventsOnPointerMove);

    //resizeWGGJ();

    //if (wggj.canvas.currentScene != name) loadScene(name);
    // uh huh
    setTimeout(() => {
        if (objects["startTheGame"] != undefined) objects["startTheGame"].power = false;
    }, 200);
}

function toggleFullscreen() {
    if (wggj.canvas.pcWidthMulti < 1) {
        // go fullscreen
        wggjCanvas.style.display = "none";
        startupWGGJ("wggjCanvasFS");
        wggj.canvas.pcWidthMulti = 1;
        wggj.canvas.pcHeightMulti = 1;
        wggj.canvas.mobileWidthMulti = 1;
        wggj.canvas.mobileHeightMulti = 1;
        wggj.canvas.quadratic = false;

        screen.orientation.lock("landscape");

        if (objects["fullscreenButton"] != undefined) objects["fullscreenButton"].image = "fullscreen-close";
    }
    else {
        // leave fullscreen
        wggjCanvas.style.display = "none";
        startupWGGJ("wggjCanvas");

        let ww = settings.sidebar ? 0.95 : 1;
        wggj.canvas.mobileWidthMulti = 0.96 * ww;
        wggj.canvas.mobileHeightMulti = 0.96 * ww / 1.7777777777777777777777777777778;
        wggj.canvas.pcWidthMulti = 0.8 * ww;
        wggj.canvas.pcHeightMulti = 0.8 * ww / 1.7777777777777777777777777777778;
        wggj.canvas.quadratic = true;

        screen.orientation.lock("any");

        if (objects["fullscreenButton"] != undefined) objects["fullscreenButton"].image = "fullscreen";
    }
}

function getOrigin() {
    if (document.URL.includes("balnoom")) {
        return "balnoom";
    }
    if (document.URL.includes("github")) {
        return "web";
    }
    else if (document.URL.includes("galaxy")) {
        return "galaxy";
    }
    return "private";
}

// minigames setup WGGJ
images = {
    button: "textures/rough.png",
    rough2: "textures/rough2.png",
    empty: "empty.png",
    black: "minigames/black.png",

    minigames: "minigames/selection/minigames.png",
    minigames2: "minigames/selection/minigames2.png",
    cd1: "minigames/selection/cd1.png",
    cd2: "minigames/selection/cd2.png",
    cd3: "minigames/selection/cd3.png",
    fullscreen: "minigames/fullscreen.png",
    "fullscreen-close": "minigames/fullscreen-close.png",

    sssx: "minigames/shgic/sss-x.png",
    ssso: "minigames/shgic/sss-o.png",
    sssn: "minigames/shgic/sss-n.png",

    waves: "minigames/fishgang/waves.png",
    waves2: "minigames/fishgang/waves2.png",
    water: "minigames/fishgang/water.png",
    water2: "minigames/fishgang/water2.png",
    fishlvl: "minigames/fishgang/fishlvl.png",
    bobby: "minigames/fishgang/bobby.png",

    anchovy: "minigames/fishgang/fish/anchovy.png",
    batfish: "minigames/fishgang/fish/batfish.png",
    buffalo: "minigames/fishgang/fish/buffalo.png",
    butterfish: "minigames/fishgang/fish/butterfish.png",
    carp: "minigames/fishgang/fish/carp.png",
    catfish: "minigames/fishgang/fish/catfish.png",
    cod: "minigames/fishgang/fish/cod.png",
    koi: "minigames/fishgang/fish/koi.png",
    leaoo: "minigames/fishgang/fish/leaoo.png",
    oscar: "minigames/fishgang/fish/oscar.png",
    pike: "minigames/fishgang/fish/pike.png",
    piranha: "minigames/fishgang/fish/piranha.png",
    salmon: "minigames/fishgang/fish/salmon.png",
    shark: "minigames/fishgang/fish/shark.png",
    skate: "minigames/fishgang/fish/skate.png",
    swordfish: "minigames/fishgang/fish/swordfish.png",
    tuna: "minigames/fishgang/fish/tuna.png",
    zander: "minigames/fishgang/fish/zander.png",
    blahaj: "minigames/fishgang/fish/blahaj.png",
    trash: "currencies/artifactscrap.png",

    floor: "minigames/mine/floor.png",
    floorgs: "minigames/mine/floor_gs.png",
    floorsi: "minigames/mine/floor_si.png",
    floorcop: "minigames/mine/floor_cop.png",
    flooriron: "minigames/mine/floor_iron.png",
    floorweb: "minigames/mine/floorweb.png",
    wall: "minigames/mine/wall.png",
    transwall: "minigames/mine/transwall.png",
    wwall: "minigames/mine/water.png",

    shgabb: "currencies/shgabb.png",
    up: "minigames/mine/up.png",
    down: "minigames/mine/down.png",
    left: "minigames/mine/left.png",
    right: "minigames/mine/right.png",
};

audio = {
    // music
    "Shgame (Remix)": "music/Shgame_(Remix).mp3",
    "Silicone Business": "music/Silicone_Business.mp3",
    "0.2s": "music/0.2s.mp3",
    "Kate Blen": "music/Kate_Blen.mp3",
    "Servant of the Clouds": "music/Servant_of_the_Clouds.mp3",

    // sounds
    "fart": "sounds/fart.mp3",
    "click": "sounds/448086__breviceps__normal-click.wav",
    "upgrade": "sounds/538146__fupicat__plingy-coin.wav",
    "evil_upgrade": "sounds/evil_upgrade.wav",
    "voice": "sounds/female_talking.wav",
};

var songs = [
    "Shgame (Remix)",
    "Silicone Business",
    "0.2s",
    "Kate Blen",
    "Servant of the Clouds"
];

wggjAudio.ondurationchange = () => {
    wggjAudio.loop = !settings.autoplaySongs;
}

wggjAudio.onended = () => {
    if (settings.autoplaySongs == true) {
        changeSong();
        if (currentSettingSection == 2) renderSettings();
    }
}

document.addEventListener("mousedown", (e) => {
    // modal handler - if clicking the gray area, close the current modal
    if (e.target.id == "modals") {
        toggleModal("", "close");
    }

    // start music
    if (firstClick) {
        firstClick = false;
    }
});

/*
var hoveredElement = "";
document.addEventListener("mousemove", (e) => {
    hoveredElement = e.target;
    //console.log(hoveredElement);
});
*/

function startMusic(forcemute = false) {
    //wggjAudioInit();

    wggj.audio.musicMuted = forcemute ? true : !settings.music;
    wggj.audio.soundMuted = forcemute ? true : !settings.sounds;

    audioChangeVolume("music", settings.musicVolume);
    audioChangeVolume("sound", settings.soundVolume);

    if (!forcemute) audioPlayMusic(songs[settings.song]);
    wggjAudio.loop = !settings.autoplaySongs;
}

///////////////////////////////////
// CORE   #6D61696E736563
///////////////////////////////////

var GAMELOADED = false;
var gameLoadingProgress = 0;
var gameLoadingPhaseName = "Loading files";

function shgabbClickerLoop(tick) {
    // Main Game Loop
    let time = (tick - oldTime) / 1000;
    oldTime = tick;

    //doubleClick -= time;
    game.clickCooldown -= time;
    autoSaveTime -= time;
    quoteTime += time;
    sandwichTime -= time;
    sandwichFreezeTime -= time;
    if (sandwichFreezeTime > getFreezeTime()) sandwichFreezeTime = getFreezeTime();
    cakeDuration -= time;
    if (game.idleMode == true && sandwichFreezeTime > 0) game.idleModeTime += time;

    statIncrease("playTime", time);
    if (isEvent("any") != false) statIncrease("playTimeEvent", time);
    if (game.clickCooldown > 0) statIncrease("playTimeClicking", time);
    if (sandwichFreezeTime > 0) statIncrease("playTimeFridge", time);
    if (selections[1] == "minigames" && wggj.canvas.currentScene == "shgic") statIncrease("playTimeShgic", time);
    if (selections[1] == "minigames" && wggj.canvas.currentScene == "fishgang") statIncrease("playTimeFishgang", time);
    if (selections[1] == "minigames" && wggj.canvas.currentScene == "mine") statIncrease("playTimeMine", time);
    renderScrapyardFloatingNumber();

    for (let aqq in game.aeqi) {
        if (getArtifact(game.aeqi[aqq]) == undefined) continue;
        if (getArtifact(game.aeqi[aqq]).timer != undefined) getArtifact(game.aeqi[aqq]).tickTimer(time);
    }

    if (unlockedSandwiches() && settings.threeBars) {
        if (settings.sidebar) {
            ui.threeBars.style.display = "none";
            ui.threeBars2.style.display = "flex";
        }
        else {
            ui.threeBars.style.display = "flex";
            ui.threeBars2.style.display = "none";
        }

        ui.autoBar.value = sandwichTime;
        ui.autoBar2.value = sandwichTime;
        ui.autoBarText.innerHTML = "<sup>(Auto)</sup> " + ui.autoBar.value.toFixed(1) + "s/" + ui.autoBar.max + "s";
        ui.autoBarText2.innerHTML = ui.autoBar.value.toFixed(1) + "s/" + ui.autoBar.max + "s";

        ui.prestigeBar.value = game.stats_prestige.playTime;
        ui.prestigeBar2.value = game.stats_prestige.playTime;
        ui.prestigeBar.max = ui.prestigeBar2.max = game.stats_prestige.playTime > 5 * 60 ? 15 * 60 : (game.stats_prestige.playTime > 3 * 60 ? 5 * 60 : (game.stats_prestige.playTime > 15 ? 3 * 60 : 15));
        ui.prestigeBarText.innerHTML = "<sup>(Prestige)</sup> " + ui.prestigeBar.value.toFixed(0) + "s/" + ui.prestigeBar.max + "s";
        ui.prestigeBarText2.innerHTML = ui.prestigeBar.value.toFixed(0) + "s/" + ui.prestigeBar.max + "s";
    }
    else {
        ui.threeBars.style.display = "none";
        ui.threeBars2.style.display = "none";
    }

    // Egg Hunt
    if (isEvent("egg")) {
        eggTime -= time;
        if (eggTime <= 0) {
            refreshEgg();
        }
    }

    if (adStatus != "loading" && unlockedAds()) adTime -= time;

    tickPopup(time);
    if (autoSaveTime <= 0) {
        autoSaveTime = 10;
        autoSave(false);
    }

    // quote
    if (settings.quotes) {
        if (quoteTime >= 18) {
            quoteTime = 0;
            updateQuote();
            //crashiedashie;
        }

        // horizontally scroll if it's a long quote
        if (ui.quote.offsetWidth > Math.min(640, window.innerWidth)) {
            ui.quote.style["margin-left"] = "-" + (quoteTime % 6 < 1 ? 0 : (ui.quote.offsetWidth - Math.min(640, window.innerWidth) + 20) * Math.min(1, (quoteTime % 6 - 1) * 0.25)) + "px";
        }
        else ui.quote.style["margin-left"] = "-0%";

        // fade in
        ui.quote.style["opacity"] = Math.min(quoteTime * 50, 100) + "%";
        ui.quote.style.display = "";
    }
    else ui.quote.style.display = "none";

    // modals
    if (currentModal != "") {
        if (parseInt(modalContainer.style.opacity) != "100%") modalContainer.style.opacity = "" + Math.min(100, parseFloat(modalContainer.style.opacity * 100) + time * 120) + "%";
        modals[currentModal].tickFunction(modals[currentModal], time);
    }

    if (sandwichTime <= 0) {
        if (isChallenge(4)) {
            for (let u in shgabbUpgrades) {
                game.upgradeLevels[shgabbUpgrades[u].ID] = Math.max(0, game.upgradeLevels[shgabbUpgrades[u].ID] - (getChallenge(4).getTier() + 1));
            }
            game.upgradeLevels.moreShgabb = Math.max(0, game.upgradeLevels.moreShgabb - (4 * (getChallenge(4).getTier() + 1)));
            if (sandwichFreezeTime < 0) {
                sandwichTime = 1;
                updateUpgrades();
            }
        }
    }
    if (sandwichTime <= 0 && sandwichFreezeTime > 0) {
        sandwichTime = 1;

        if (game.idleMode) renderIdleMode();
        produceAutoShgabb();
        silicone();
        artifactEvent("onAuto", {});

        updateGenerators(time);

        if (isEvent("shgabbthewitch")) {
            for (let witchArtis = 0; witchArtis <= 5; witchArtis++) {
                let witchesEarned = 0;
                if (game.aeqi.includes(cursedArtifacts[witchArtis]) && Math.random() <= 0.03) {
                    witchesEarned += 1;
                }

                if (witchesEarned > 0) {
                    game.witchshgabb += witchesEarned;
                    statIncrease("witchshgabb", witchesEarned);

                    createNotification("+AMOUNT Witch Shgabb", [["AMOUNT", witchesEarned]]);
                    renderCurrentEvent();
                }

                if (Math.random() <= 0.003 || cursedArtifacts[witchArtis] == 0) {
                    cursedArtifacts[witchArtis] = artifacts[Math.floor(Math.random() * (artifacts.length - 1))].ID;
                    createNotification("NAME has been cursed!", [["NAME", getArtifact(cursedArtifacts[witchArtis]).name]]);
                }
            }

            updateArtifacts();
        }
    }

    ui.server_isConnected.innerHTML = isConnectedToServer() ? "Connected" : ("Disconnected<br />" + renderServerReconnectText(time));

    checkMissionProgress();
    adSwitcher();

    updateUI();
    window.requestAnimationFrame(shgabbClickerLoop);
}

function shgabbClickerSetup() {
    gameLoadingProgress++;

    // 1. Generate Patch Notes
    gameLoadingPhaseName = "Generating patch notes";
    updateGameLoadingText();

    if (location.href.includes('#shbookArea')) location.href = '';
    generatePatchNotes();

    gameLoadingProgress++;

    // 2. pls dont hax kthx
    gameLoadingPhaseName = "Fairness measures";
    updateGameLoadingText();

    if (!BETA.isIndev) console.log("%cA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nA\nAAAAAAAAAAAAAAAAAAAAAAA ", 'background: red; color: red');
    console.log("%cYou shouldn't be here.\nExcept if you're Schrottii. ", 'background: #000000; color: red');
    gameLoadingProgress++;

    // 3. Init. WGGJ - also see images dict
    gameLoadingPhaseName = "WGGJ loading";
    updateGameLoadingText();
    
    wggj.config.gameName = "Minigames";
    wggj.config.font = "Rw";
    wggj.time.running = false;

    wggjLoadImages();
    wggjLoadAudio();
    wggjLoop();

    gameLoadingProgress++;

    // 4. Load your savefile
    gameLoadingPhaseName = "Loading save from cache";
    updateGameLoadingText();

    importGame(localStorage.getItem("shgabbClicker"));
    if (localStorage.getItem("shgabbSettings") != undefined) {
        settings = Object.assign({}, settings, JSON.parse(localStorage.getItem("shgabbSettings")));

        //if (!game.ach.includes(211)) startTutorial();

        // music n audio
        wggj.audio.musicMuted = !settings.music;
        adHandler.muted = !(settings.music && settings.adMusic);
    }

    gameLoadingProgress++;

    // 5. Some UI preparations
    gameLoadingPhaseName = "UI preparations";
    updateGameLoadingText();
    
    ui.topSquare.style.display = ["", "none", ""][settings.topSquare];

    ui.frWeb.style.display = getOrigin() != "galaxy" ? "" : "none";
    ui.frGalaxy.style.display = getOrigin() == "galaxy" ? "" : "none";

    ui.infoSectionLegal.innerHTML = legalOwner + "<br /><sub>" + legalLinks + "</sub>";

    toggleSidebar();
    updateEVERYTHING();
    checkNewDay();
    checkTutorial();

    if (navigator.platform == "Linux x86_64" || navigator.platform == "Linux armv7l" || navigator.platform == "Linux armv8l" || navigator.platform == "Linux aarch64") userLinux = true;

    gameLoadingProgress++;

    // 6. Start game loop (30 FPS)
    gameLoadingPhaseName = "Starting game loop";
    updateGameLoadingText();

    window.requestAnimationFrame(shgabbClickerLoop);

    gameLoadingProgress++;

    // 7. Game is loaded! Yay
    gameLoadingPhaseName = "Finishing loading process";
    updateGameLoadingText();

    connectToServer();

    if (isSaveExisting()) { 
        toggleModal("welcomeback");
    }
    else {
        toggleModal("welcomenew");
    }

    createNotification("Game loaded");
    GAMELOADED = true;
    ui.gameLoadingText.style.display = "none";
    ui.gameLoadingText.innerHTML = "Game loaded!";

    gameLoadingProgress++;
}

function updateGameLoadingText() {
    ui.gameLoadingText.innerHTML = "Loading game. Progress: " + gameLoadingProgress + "/8 (" + gameLoadingPhaseName + ")<br />";
}

function loadShgabbClicker() {
    try {
        shgabbClickerSetup();
    }
    catch (e) {
        ui.gameLoadingText.innerHTML = "Looks like the game crashed while loading!<br />Maybe report it to the dev.<br />P: " + gameLoadingProgress + "/7 (" + gameLoadingPhaseName + ")";
        console.log(e);

        let bob = "" + e;
        ui.gameLoadingText.innerHTML += "<br /><button class='grayButton' onclick='client_report_crash(`loading`, `" + bob + "`, `" + e.stack + "`)'>Report to dev?</button><br /><br />";
    }
}

window.addEventListener("error", (e) => {
    let errorMessage = e.message + " ";
    let errorDetails = e.filename + ":" + e.lineno;
    let hasItStopped = oldTime;

    setTimeout(() => {
        if (oldTime == hasItStopped) {
            // time has stopped, yup that's a crash
            ui.gameLoadingText.innerHTML = "Looks like the game crashed!<br />Maybe report it to the dev.";
            ui.gameLoadingText.innerHTML += "<br /><button class='grayButton' onclick='client_report_crash(`freeze`, `" + errorMessage + "`, `" + errorDetails + "`)'>Report to dev?</button><br /><br />";
            ui.gameLoadingText.style.display = "";
        }
    }, 500);
});

window.addEventListener("load",  () => loadShgabbClicker());