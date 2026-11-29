// Game made by Schrottii - editing or stealing is prohibited!

///////////////////////////////////
// EVENT CLASS & LIST   #6576656E7473
///////////////////////////////////

class LimitedEvent {
    constructor(ID, name, displayName, description, startDate, endDate, renderFunction, cosmetics) {
        this.ID = ID;
        this.name = name;
        this.displayName = displayName;
        this.description = description;
        this.startDate = startDate;
        this.endDate = endDate;
        this.renderFunction = renderFunction;
        this.cosmetics = cosmetics;
    }

    render() {
        eval(this.renderFunction + "()");
    }

    isActive(currentDate) {
        return parseInt(currentDate) >= this.startDate && parseInt(currentDate) <= this.endDate && game.stats.hms >= 2000;
    }
}

// Anniversary Event | Jan 6 - Jan 19
// Lunar New Year Event | Feb 4 - Feb 17
// Egg Hunt | April 2 - April 15
// Pride Event | Jun 1 - Jun 14
// Hot Hot Summer Event | Jul 28 - Aug 10
// Shgabb The Witch Event | Oct 24 - Nov 16
// Christmas Event | Dec 15 - Dec 28

var forceEvent = "none"; // cheat to test an event, default is "none"

const events = {
    anniversary: new LimitedEvent(1, "anniversary", "Anniversary Event",
        "Celebrate the anniversary of Shgabb Clicker! During the event, all Shgabb production is tripled, and Artifacts are 50% easier to find. Click to bake a Cake - up to 15 000 times - after 10 000 clicks it's done and can be eaten. After eating a Cake, you get x5 click speed, x10 Shgabb production and x3 Gem Chance for three minutes. Get 3 PFPs, 3 Banners and 2 Frames to celebrate!",
        106, 119, "renderAnniversary",
        {
            pfps: [404, 405],
            bans: [421, 422, 423],
            frames: [403, 404]
        }),

    lunar: new LimitedEvent(2, "lunar", "Lunar New Year Event",
        "Celebrate the Chinese New Year, or, Lunar New Year, with us. x8 Shgabb production. Earn Qian by clicking (with a chance every 100th click) and spend them on 8 different offers. You can get 3 PFPs, 3 Banners and 2 Frames, and also find 5 exclusive Lore Pages and unlock them with Red Envelopes.",
        204, 217, "renderLunar",
        {
            pfps: [406, 407, 408],
            bans: [424, 425, 426],
            frames: [405, 406]
        }),
    
    egg: new LimitedEvent(3, "egg", "Egg Hunt", 
        "The green bunnies are on the run and it's time to find their eggs! Celebrate the beginning of Spring and the joy of the hunt with this event. Find eggs that are hiding in the game, click to collect, and buy prizes! They include 6 PFPs, 2 Banners and 2 Frames.",
        402, 415, "renderEggEvent", 
        {
            pfps: [409, 410, 411, 412, 413, 414],
            bans: [427, 428],
            frames: [407, 408]
        }),
    
    pride: new LimitedEvent(4, "pride", "Pride Event", 
        "Happy pride month! Spread love and happiness! x10 Shgabb production during the event.",
        601, 614, "renderPride", 
        {
            pfps: [415, 416, 417],
            bans: [400, 401, 402, 403, 404, 405, 406, 407, 408, 409],
            frames: [409, 410, 411]
        }),
    
    summer: new LimitedEvent(5, "summer", "Hot Hot Summer Event", 
        "It's so hot! Don't forget your suncream! x10 Sandwiches and x10 GS! Shorts, the event currency, can be found by clicking with a low chance. Use Heat Mode for faster clicks and more Shorts. Shorts can be spent on various offers appearing depending on your click speed. At 0.5s or faster, you can also find event lore",
        728, 810, "renderSummer", 
        {
            pfps: [418, 419, 420],
            bans: [410, 411, 412, 413],
            frames: [412, 413]
        }),
    
    shgabbthewitch: new LimitedEvent(6, "shgabbthewitch", "Shgabb The Witch Event", 
        "It's time for the scary, the painful and the evil things! Find event pages and their Candles by clicking, or equip the buffed-up cursed Artifacts to gain Witch Shgabb, which can be used to create spells with over a dozen different effects! x6 lore pages, x6 page progress and x6 Bags during the event!",
        1024, 1106, "renderShgabbTheWitch", 
        {
            pfps: [421, 422, 423, 424, 425],
            bans: [414, 415, 416, 417],
            frames: [414, 415, 416, 417]
        }),
    
    christmas: new LimitedEvent(0, "christmas", "Christmas Event", 
        "The festive season is back! Enjoy the experience of opening Gifts again, and find both old and new rewards. Get 4 PFPs, 3 Banners and 3 Frames - very cold stuff! You can also spend 20 Gifts on an exclusive Artifact. Gifts are earned by clicking, regardless of speed (average 180s per Gift), or 10 can be earned per day from Shgic. Merry christmas and happy holidays everyone!",
        1215, 1228, "renderChristmas", 
        {
            pfps: [400, 401, 402, 426],
            bans: [418, 419, 420],
            frames: [400, 401, 402]
        }),
};

///////////////////////////////////
// ESSENTIAL FUNCTIONS   #6576656E7473
///////////////////////////////////

function isEvent(eventName) {
    // eventName can be "any" to look if there is *any* event active at all
    // or: directly the name of an event (e. g. christmas)

    if (game.stats.hms < 2000) return false; // not unlocked

    let currentDate = today().substr(4);

    // force cheat
    if (forceEvent != "none") {
        report("forceEvent", 3);
        currentDate = events[forceEvent].startDate;
    }

    // etenv active
    if (game.event != "") {
        stopEtenv();
        if (eventName == "any") return true;
        return game.event == eventName;
    }

    if (eventName != "any") {
        // We are looking for one specific event
        return events[eventName].isActive(currentDate);
    }
    else {
        // Look if there is *any* event
        for (let checkEvent in events) {
            if (events[checkEvent].isActive(currentDate)) return true;
        }
    }

    return false; // none
}

function getCurrentEvent(currentDate = today().substr(4)) {
    // what is the current event?
    // force cheat
    if (forceEvent != "none") {
        report("forceEvent", 3);
        return forceEvent;
    }

    // etenv active
    if (game.event != "") {
        stopEtenv();
        return game.event;
    }

    // look through events
    for (let checkEvent in events) {
        if (events[checkEvent].isActive(currentDate)) return checkEvent;
    }
    return "none";
}

function eventValue(eventName, trueValue, falseValue) {
    if (isEvent(eventName)) return trueValue;
    else return falseValue;
}

function renderCurrentEvent() {
    if (getCurrentEvent() == "none") return false;
    events[getCurrentEvent()].render();
}

function unlockedEtenvs() {
    return game.stats.hms >= 10000;
}

function useEtenv(choice) {
    if (unlockedEtenvs() && game.event == "" && game.etenvs > 0 && game.gems >= 10000) {
        game.event = choice;

        game.eventd = today();
        game.eventh = new Date().getUTCHours(); // to make it 24h

        game.etenvs -= 1;
        game.gems -= 10000;

        statIncrease("events", 1);

        updateUI();
        renderShbookEvent();
        renderCurrentEvent();
        updateBG();
    }
}

function stopEtenv() {
    // end etenv fake event
    if (game.event != "" && 
        (parseInt(today()) > parseInt(game.eventd + 1) || // it's been a while
        (parseInt(today()) > parseInt(game.eventd) && new Date().getUTCHours() > parseInt(game.eventh)))) { // same day
        game.event = ""; // you only get to have fun for 24 hours

        updateUI();
        renderShbookEvent();
        updateBG();
    }
}

function getCosmetic(typeID) {
    // v3.7's new, random, consistent system
    // typeID = type and ID, like b409
    if (typeID.substr(0, 1) == "p") return getPFPByID(typeID.substr(1));
    if (typeID.substr(0, 1) == "b") return getBannerByID(typeID.substr(1));
    if (typeID.substr(0, 1) == "f") return getFrameByID(typeID.substr(1));
}

function getEventRewards(event, type = "all") {
    if (event == undefined) return [];
    // v3.7's new, random, consistent system
    // grabs rewards (of a type or all) for an event, does not give
    let eventRewards = [];
    let types = ["pfps", "bans", "frames"];

    for (let t in types) {
        if (type == "all" || type == types[t]) {
            for (let r in events[event].cosmetics[types[t]]) {
                eventRewards.push(["p", "b", "f"][t] + events[event].cosmetics[types[t]][r]);
            }
        }
    }

    return eventRewards;
}

function hasEventRewards(event, type = "all") {
    // v3.7's new, random, consistent system
    // see if you have ALL the possible rewards
    let rew = getEventRewards(event, type);
    for (let t in rew) {
        if (!getCosmetic(rew[t]).isUnlocked()) return false;
    }
    return true;
}

function awardEventReward(event, type = "all", gemCompensation = 0) {
    // v3.7's new, random, consistent system
    // gets you a cosmetic that you don't have yet from an event
    // before they all had their own functions and it was messy and different for every event

    // get the rewards that exist
    let unownedRewards = [];
    let possibleRewards;

    let forcedList = typeof (type) != "string"; // true = we do not take the general event reward list, but a custom one
    if (forcedList) possibleRewards = type;
    else possibleRewards = getEventRewards(event, type);

    for (let r in possibleRewards) {
        if (!getCosmetic(possibleRewards[r]).isUnlocked()) unownedRewards.push(possibleRewards[r]);
    }

    // got all?
    if (unownedRewards.length == 0) {
        createNotification("You already have all possible rewards");

        if (gemCompensation > 0) {
            game.gems += gemCompensation;
            statIncrease("tgems", gemCompensation);
            createNotification("+AMOUNT Gems", [["AMOUNT", gemCompensation]]);
        }
        return false;
    }

    // grab a random reward from the array
    let selectedReward = unownedRewards[Math.floor(Math.random() * unownedRewards.length)];
    
    // award it
    selectedReward = getCosmetic(selectedReward);
    selectedReward.eventAward();
    renderShbookEvent();
    return selectedReward.name;
}

///////////////////////////////////
// ALL THE EVENTS
///////////////////////////////////

////////////////////////////////////////////////////////////// event functions below
// Christmas Event   #6576656E7473
///////////////////////////////////
var previousGiftText = "";

function renderChristmas() {
    let collectedPages = calcCollectedPages(3);

    let render = renderEventHeader("christmas", "rgb(160, 160, 160, 0.5)",
        cImg("gift") + game.gifts + " Gifts"
        + "<br />" + cImg("memorySnowflake") + (getLoreByID(game.loreSel).source == 3 ? game.loreP : 0) + " Memory Snowflakes (" + collectedPages + "/5 Pages)"
    );

    /*
    let render = "<h3>Christmas Event</h3><br /><b>December 15th - December 28th</b>";
    render = render + "<br />" + events.christmas.description;

    render = render + "<br />" + cImg("gift") + game.gifts + " Gifts";
    render = render + "<br />" + cImg("memorySnowflake") + (getLoreByID(game.loreSel).source == 3 ? game.loreP : 0) + " Memory Snowflakes (" + collectedPages + "/5 Pages)";
    */

    render += `<br /><br />
        <button class='christmasButton' style='margin-right: 20px' onclick='openGifts(1)'>Open 1 Gift</button>
        <button class='christmasButton' style='margin-right: 20px' onclick='openGifts(10)'>Open 10 Gifts</button>
        <button class='christmasButton' onclick='openGifts(100)'>Open 100 Gifts</button>`;

    render += "<br /><br />" + previousGiftText;

    render += "<br /><br />";
    if (!game.a.includes(324)) render += "<br /><button class='christmasButton' style='height: 256px;' onclick='buyChristmasArti()'>" + getArtifact(324).render(false) + "20 " + cImg("gift") + "</button>";

    ui.eventRender.innerHTML = render;
}

function buyChristmasArti() {
    if (game.gifts < 20) return false;
    if (game.a.includes(324)) return false;

    game.gifts -= 20;
    awardArtifact(324);

    renderCurrentEvent();
}

function openGifts(amount) {
    if (game.gifts < amount) return false;
    game.gifts -= amount;
    checkAchievement(72);

    // Cosmetic 8% - Gems 18% - SW 40% - Shgabb 40%
    // giftContents: gems / sw / shgabb / cosmetic
    let giftContents = [0, 0, 0, 0];

    for (ogi = 0; ogi < amount; ogi++) {
        let random = Math.random();
        if (random < 0.08) {
            let reward = awardEventReward("christmas", "all");
            if (reward != false) {
                createNotification("Received REWARD", [["REWARD", reward]]);
                giftContents[3] += 1;
            }
        }

        if (giftContents[3] == 0) {
            if (random < 0.2) giftContents[0] += 2;
            else if (random < 0.6) giftContents[1] += 1;
            else giftContents[2] += 1;
        }
    }

    let sandwichAmount = calcSandwiches().mul(50).ceil().mul(giftContents[1]);
    let shgabbAmount = new Decimal(firstGemOfferWorth()).mul(2).ceil().mul(giftContents[2]);

    if (sandwichAmount > 0) {
        game.sw = game.sw.add(sandwichAmount);
        statIncrease("sw", sandwichAmount);
    }
    if (shgabbAmount > 0) {
        game.shgabb = game.shgabb.add(shgabbAmount);
        //statIncrease("shgabb", shgabbAmount); DO NOT!!!
    }
    if (giftContents[0] > 0) {
        game.gems += giftContents[0];
        game.stats.gems += giftContents[0];
    }

    previousGiftText = "Opened " + amount + (amount == 1 ? " Gift" : " Gifts") + "! Content:"
    + (shgabbAmount != 0 ? "<br />" + fn(shgabbAmount) + cImg("shgabb") : "")
    + (sandwichAmount != 0 ? "<br />" + fn(sandwichAmount) + cImg("sandwich") : "")
    + (giftContents[0] != 0 ? "<br />" + giftContents[0] + cImg("gem") : "")
    + (giftContents[3] != 0 ? "<br />" + giftContents[3] + " Cosmetics" : "");
    createNotification("Opened Gift", [["Opened Gift", previousGiftText]]);

    // arti
    if (getArtifact(324).isEquipped()) {
        //let level = getArtifact(324).getLevel();
        //getArtifact(324).amount = 1 + 0.2 * level;
        getArtifact(324).fillTimer();
    }

    //if (giftContents[3] > 0) renderShbookEvent();
    renderCurrentEvent();
}

////////////////////////////////////////////////////////////// event functions below
// Anniversary Event   #6576656E7473
///////////////////////////////////
var cakeDuration = 0;

function renderAnniversary() {
    let collectedPages = calcCollectedPages(4);

    // SAVE EDITING
    //if (!game.evbans.includes(423) && new Date().getYear() + 1900 == 2025 && isEvent("anniversary")) game.evbans.push(423); // free banner for everyone in the second year
    
    if (!game.evpfps.includes(403)) {
        if (game.ach.includes(77)) game.evpfps.push(403);
    }

    // HEADER AND DESCRIPTION
    let render = renderEventHeader("anniversary", "rgb(120, 120, 30, 0.5)",
        cImg("birthdayCandle") + (getLoreByID(game.loreSel).source == 4 ? game.loreP : 0) + " Birthday Candles (" + collectedPages + "/5 Pages)");

    // CAKE
    render = render + "<br /><h3>Cake</h3>";
    render = render + "<img class='cake' id='eventCake' src='images/event/anniversary/cake.png'>";
    render = render + "<progress id='cakeBar' min='0' max='100' value='0'></progress> <br />";

    if (cakeDuration <= 0) render = render + "Cake Progress: " + game.cakeProgress + (game.cakeProgress >= 10000 ? "/15000" : "/10000");
    else render = render + "Cake Duration: " + cakeDuration.toFixed(0) + "s<br />x10 Shgabb! x5 Faster Clicks! x3 Gem Chance!";
    if (game.cakeProgress >= 10000) render = render + "<br /><button class='grayButton' onclick='eatCake();'>Eat Cake</button>";

    // FINISH
    ui.eventRender.innerHTML = render;

    document.getElementById("eventCake").style.filter = "brightness(" + Math.min(100, game.cakeProgress / 100) + "%)";
    document.getElementById("cakeBar").value = Math.min(100, game.cakeProgress / 100);
}

function eatCake() {
    if (game.cakeProgress < 10000) return false;

    game.cakeProgress -= 10000;
    cakeDuration = 180;
    statIncrease("cakes", 1);

    if (game.evpfps.includes(403)) {
        // first cake is guaranteed to give the first PFP (via achievement), after that, this happens:
        if (Math.random() < 0.6) awardEventReward("anniversary", "all");
    }
    
    renderCurrentEvent();
}

function cakeValue(trueValue, falseValue) {
    if (cakeDuration > 0) return trueValue;
    else return falseValue;
}

////////////////////////////////////////////////////////////// event functions below
// Lunar New Year Event   #6576656E7473
///////////////////////////////////
var lunarAntiCooldown = 0;
var luck = 0;

function renderEventHeader(event, rgbcolor, content) {
    // default color is rgb(160, 160, 220, 0.1);
    let ev = events[event];
    return "<div class='sectionBG' style='max-width: 98%; margin-left: auto; margin-right: auto; background-color: " + rgbcolor + "; border: 4px solid " + rgbManipulator(rgbcolor, 0.75) + ";'>"
        + "<h3>" + ev.displayName + "</h3>"
        + "<b>" + formatDate(currentYear + "" + (ev.startDate < 999 ? "0" : "") + ev.startDate) + " - " + formatDate(currentYear + "" + (ev.endDate < 999 ? "0" : "") + ev.endDate) + "<br />" + "</b>"
        + "<span style='display: inline-block; max-width: 900px;'>"
        + ev.description
        + (content != undefined ? "<br />" + content : "")
        + "</span></div><br />";
}

function renderLunar() {
    let collectedPages = calcCollectedPages(5);

    let render = renderEventHeader("lunar", "rgb(160, 70, 70, 0.5)",
        cImg("qian") + game.qian + " Qian"
        + "<br />" + cImg("redEnvelope") + (getLoreByID(game.loreSel).source == 5 ? game.loreP : 0) + " Red Envelopes (" + collectedPages + "/5 Pages)" + "<br /><br />"
    );

    /*
    let render = "<div class='sectionEvent'> <h3>Lunar New Year Event</h3><br /><b>February 4th - February 17th</b>";
    render = render + "<br />" + events.lunar.description;
    render = render + "<br />" + cImg("qian") + game.qian + " Qian";
    render = render + "<br />" + cImg("redEnvelope") + (getLoreByID(game.loreSel).source == 5 ? game.loreP : 0) + " Red Envelopes (" + collectedPages + "/5 Pages)" + "</div><br /><br />";
    */

    if (!hasEventRewards("lunar", "all")) {
        render = render + "<button class='chineseOffer' onclick='useQian(1)'>Buy a Cosmetic!<br/>188 " + cImg("qian") + "</button>";
    }
    else checkAchievement(184);;

    if (!game.ach.includes(92)) render = render + "<button class='chineseOffer' onclick='useQian(2)'>Permanent x2 Qian!<br/>96 " + cImg("qian") + "</button>";

    render = render + "<br /><br /><button class='chineseOffer' onclick='useQian(3)'>Instant Faster Shgabb boost! (1 minute)<br/>26 " + cImg("qian") + "</button>";
    render = render + "<button class='chineseOffer' onclick='useQian(4)'>Instant More Crits boost! (3 minutes)<br/>8 " + cImg("qian") + "</button>";
    render = render + "<button class='chineseOffer' onclick='useQian(5)'>Instant Stronger Auto boost! (5 minutes)<br/>8 " + cImg("qian") + "</button>";

    render = render + "<br /><br /><button class='chineseOffer' onclick='useQian(6)'>Get 3 Gems!<br/>3 " + cImg("qian") + "</buttons>";
    render = render + "<button class='chineseOffer' onclick='useQian(7)'>Reset the click cooldown and the next 8 clicks have no cooldown!<br/>6 " + cImg("qian") + "</button>";
    render = render + "<button class='chineseOffer' onclick='useQian(8)'>Luck!<br/>36 " + cImg("qian") + "</button>";

    ui.eventRender.innerHTML = render;
}

function useQian(offerNR) {
    switch (offerNR) {
        case 1:
            // buy PFP
            if (game.qian < 188) {
                createNotification("Not enough Qian!");
                return false;
            }

            let reward = awardEventReward("lunar", "all");

            if (reward == false) {
                // has all
                createNotification("You already own all of these cosmetics");
                checkAchievement(184);
                return false;
            }

            // bought one of them
            game.qian -= 188;
            createNotification("Bought Cosmetic for 188 Qian");

            break;
        case 2:
            if (game.qian < 96) return false;

            if (game.ach.includes(92)) {
                createNotification("You already bought this!");
                return false;
            }
            else {
                game.qian -= 96;
                checkAchievement(92);

                createNotification("Double Qian!");
            }

            break;
        case 3:
            // instant faster shgabb
            if (game.qian < 26) return false;
            game.qian -= 26;

            currentBoost = "fasterShgabb"
            adTime = 60;
            adMax = 60;

            statIncrease("ads", 1);
            game.stats.wads.fs += 1;

            break;
        case 4:
            // instant more crits
            if (game.qian < 8) return false;
            game.qian -= 8;

            currentBoost = "moreCrits"
            adTime = 180;
            adMax = 180;

            statIncrease("ads", 1);
            game.stats.wads.mc += 1;

            break;
        case 5:
            // instant stronger auto
            if (game.qian < 8) return false;
            game.qian -= 8;

            currentBoost = "strongerAuto"
            adTime = 300;
            adMax = 300;

            statIncrease("ads", 1);
            game.stats.wads.sa += 1;

            break;
        case 6:
            // gems
            if (game.qian < 3) return false;
            game.qian -= 3;

            game.gems += 3;
            game.stats.gems += 3;

            break;
        case 7:
            // click cooldown thing
            if (game.qian < 6 || lunarAntiCooldown == 8) return false;
            game.qian -= 6;

            game.clickCooldown = 0;
            clickCooldown = 0;
            lunarAntiCooldown = 8;

            break;
        case 8:
            if (game.qian < 36 || luck > 0) return false;
            game.qian -= 36;

            checkAchievement(93);

            luck = 300;

            break;
    }

    checkAchievement(94);
    renderCurrentEvent();
}

function clickLunar(clickButtonMulti) {
    if (isEvent("lunar")) {
        if (getClicks() % 100 == 0 && Math.random() < 0.8) {
            // every 100th click an 80% chance, ~120 clicks per qian drop, ~50 clicks per qian (if you bought the upgrade)
            let amount = (game.ach.includes(92) ? 2 : 1) * clickButtonMulti;
            if (Math.random() < (1 / 8)) amount = 8;
            if ((game.qian + amount) % 10 == 4) amount += 1;

            game.qian += amount;
            statIncrease("qian", amount);
        }
    } }

function applyLuck(div) {
    if (luck < 0) return 1;
    return (luck / div) + 1;
}

////////////////////////////////////////////////////////////// event functions below
// Egg Hunt Event   #6576656E7473
///////////////////////////////////

function renderEggEvent() {
    let collectedPages = calcCollectedPages(6);

    let render = renderEventHeader("egg", "rgb(160, 240, 160, 0.5)",
        cImg("egg") + game.eggs + " Eggs"
        + "<br />" + cImg("basket") + (getLoreByID(game.loreSel).source == 6 ? game.loreP : 0) + " Baskets (" + collectedPages + "/5 Pages)<br />"
    );
    /*
    let render = "<h3>Egg Hunt Event</h3><br /><b>April 2nd - April 15th</b>";
    render = render + "<br />" + events.egg.description;
    render = render + "<br />" + cImg("egg") + game.eggs + " Eggs";
    render = render + "<br />" + cImg("basket") + (getLoreByID(game.loreSel).source == 6 ? game.loreP : 0) + " Baskets (" + collectedPages + "/5 Pages)<br /><br />";
    */

    render += "<div class='upgradesContainer'>";
    if (!hasEventRewards("egg", "pfps")) render += "<br /><button class='easterButton' onclick='useEggs(1)'>Buy an Easter PFP<br />50 " + cImg("egg") + "</button>";
    if (!hasEventRewards("egg", "bans")) render += "<button class='easterButton' onclick='useEggs(5)'>Buy an Easter Banner<br />50 " + cImg("egg") + "</button>";
    if (!hasEventRewards("egg", "frames")) render += "<button class='easterButton' onclick='useEggs(6)'>Buy an Easter Frame<br />50 " + cImg("egg") + "</button>";
    render += "<br /><button class='easterButton' onclick='useEggs(2)'>Guaranteed<br />random common Artifact<br />10 " + cImg("egg") + "</button>";
    render += "<button class='easterButton' onclick='useEggs(3)'>Guaranteed<br />random rare Artifact<br />25 " + cImg("egg") + "</button>";
    render += "<button class='easterButton' onclick='useEggs(4)'>Guaranteed<br />random epic Artifact<br />100 " + cImg("egg") + "</button>";
    render += "</div>"
    
    render += "<br /><button class='easterButton' style='height: 256px;' onclick='useEggs(7)'>" + getArtifact(323).render(false) + "20 " + cImg("egg") + "</button>";
    
    ui.eventRender.innerHTML = render;
}

var egg = {
    active: false,
    area: "",
    location: "",
    image: 1,
    timer: 10
}

function renderEgg(area, location) {
    if (egg.active == false) return "";
    if (egg.area == area && egg.location == location) {
        if (egg.active == "clicked") return "<img id='egg' src='images/event/easter/egg_clicked.png' onclick='event.stopPropagation();' width=32 height=32>";
        return "<img id='egg' src='images/event/easter/egg" + egg.image + ".png' onclick='clickEgg(event)' width=32 height=32>";
    }
    return "";
}

var allUpgrades = Object.assign({}, shgabbUpgrades, sandwichUpgrades, goldenShgabbUpgrades, ameliorerUpgrades, bagUpgrades, copperShgabbUpgrades, bananaUpgrades);
var allUpgradesKeys = Object.keys(allUpgrades);
var possibleEggAreas = ["upgrades", "gemoffers", "settings"];

function refreshEgg() {
    let randomNumber = Math.floor(Math.random() * allUpgradesKeys.length - 1);

    egg.timer = [10, 20, 30][Math.floor(Math.random() * 3)];
    egg.image = Math.ceil(Math.random() * 4); // 1 - 4
    egg.active = true;

    let previousArea = egg.area;
    egg.area = possibleEggAreas[Math.floor(Math.random() * possibleEggAreas.length)];

    // update based on previous
    switch (previousArea) {
        case "gemoffers":
            renderGemOffers();
            break;
        case "settings":
            renderSettings();
            break;
    }

    if (getArtifact(323).isEquipped()) {
        let level = getArtifact(323).getLevel();
        switch (egg.area) {
            case "upgrades":
                getArtifact(323).boost = "shgabb";
                getArtifact(323).amount = 1 + level;
                break;
            case "gemoffers":
                getArtifact(323).boost = "gems";
                getArtifact(323).amount = 1 + 0.5 * level;
                break;
            case "settings":
                getArtifact(323).boost = "lorechance";
                getArtifact(323).amount = 1.2 + 0.4 * level;
                break;
        }
        updateArtifacts();
    }

    switch (egg.area) {
        case "upgrades":
            egg.location = "upg_" + allUpgradesKeys[randomNumber];
            break;
        case "gemoffers":
            egg.location = Math.ceil(Math.random() * 7);
            renderGemOffers();
            break;
        case "settings":
            if (allSettingTitles.length == 0) {
                for (let set in settingButtons) {
                    allSettingTitles.push(settingButtons[set].title);
                }
            }
            egg.location = allSettingTitles[Math.floor(Math.random() * (allSettingTitles.length - 1))];
            renderSettings();
            break;
    }
}

function clickEgg(event) {
    if (egg.active != true) return false;

    egg.active = "clicked";
    if (document.getElementById("egg")) document.getElementById("egg").src = "images/event/easter/egg_clicked.png";
    setTimeout(() => {
        if (egg.active == "clicked") {
            egg.active = false;
            egg.location = "";
            if (document.getElementById("egg")) document.getElementById("egg").style.display = "none";
        }
    }, 200);

    if (getArtifact(323).isEquipped()) getArtifact(323).amount *= 2;
    updateArtifacts();

    createNotification("Egg found");
    game.eggs += 1;
    statIncrease("eggs", 1);

    renderCurrentEvent();
    event.stopPropagation();
}

function useEggs(offerNR) {
    let reward;

    switch (offerNR) {
        case 1:
            // buy PFP
            if (game.eggs < 50) {
                createNotification("Not enough Eggs!");
                return false;
            }

            reward = awardEventReward("egg", "pfps");

            if (reward == false) {
                // has all
                createNotification("You already own these PFPs!");
                return false;
            }

            // bought one of them
            game.eggs -= 50;
            createNotification("Bought PFP for 50 Eggs");

            break;
        case 2:
            if (game.eggs < 10) return false;

            game.eggs -= 10;
            if (!allArtifactsOfRarity(1)) gambleArtifact(1);
            else artifactDuplicate(1);

            break;
        case 3:
            if (game.eggs < 25) return false;

            game.eggs -= 25;
            if (!allArtifactsOfRarity(2)) gambleArtifact(2);
            else artifactDuplicate(2);

            break;
        case 4:
            if (game.eggs < 100) return false;

            game.eggs -= 100;
            if (!allArtifactsOfRarity(3)) gambleArtifact(3);
            else artifactDuplicate(3);

            break;
        case 5:
            // buy banner or frame
            if (game.eggs < 50) {
                createNotification("Not enough Eggs!");
                return false;
            }

            reward = awardEventReward("egg", "bans");

            if (reward == false) {
                // has all
                createNotification("You already own these Banners!");
                return false;
            }

            // bought one of them
            game.eggs -= 50;
            createNotification("Bought Banner for 50 Eggs");

            break;
        case 6:
            // buy banner or frame
            if (game.eggs < 50) {
                createNotification("Not enough Eggs!");
                return false;
            }

            reward = awardEventReward("egg", "frames");

            if (reward == false) {
                // has all
                createNotification("You already own these Frames!");
                return false;
            }

            // bought one of them
            game.eggs -= 50;
            createNotification("Bought Frame for 50 Eggs");

            break;
        case 7:
            if (game.eggs < 20) return false;

            game.eggs -= 20;
            awardArtifact(323);

            break;
    }

    checkAchievement(112);
    renderCurrentEvent();
}

////////////////////////////////////////////////////////////// event functions below
// Pride Event   #6576656E7473
///////////////////////////////////
var prideEvent = {
    datingMode: false,

    // format: name, gender, sexuality, age
    currentCharacter: [],
    currentMatch: [],

    sexualitiesList: [
        // format: name, [genders that can be], [compatible] [possible cosmetics]
        ["Asexual", "all", "all", ["b407", "p415", "f409"]],
        ["Bi", "all", ["m", "f"], ["b405", "p415", "f409"]],
        ["Gay", ["m"], ["m"], ["b400", "b404", "p415", "f409"]],
        ["Lesbian", ["f"], ["f"], ["b400", "b403", "p415", "f409"]],
        ["Pan", "all", "all", ["b406", "p415", "f409"]],
        ["Straight", ["m", "f"], "opposite", ["b409"]],
        ["Ally", ["m", "f"], "opposite", ["p417", "f411"]]
    ],
    gendersList: [
        // format: name, identifer [possible bonus cosmetics]
        ["Male", "m", ["b409"]],
        ["Female", "f", ["b409"]],
        ["Non-binary", "n", ["b402"]],
        ["Intersex", "i", ["b408"]],
        ["Transmasc", "m", ["p416", "b401", "f410"]],
        ["Transfem", "f", ["p416", "b401", "f410"]]
    ]
}
// replaces: shgaybbList shgaybbID() shgaybbFound

function renderPride() {
    let render = renderEventHeader("pride", "rgb(160, 40, 180, 0.5)", 
        "Press the button below to activate Dating Mode. Clicking will take at least 2 seconds, and have a chance of finding a possible match. Take your shot and if it works out, you get: 20 Gems and a cosmetic, based on who you matched with."
    );
    /*
    let render = "<h3>Pride Event</h3><br /><b>June 1st - June 14th</b>";
    render = render + "<br />" + events.pride.description;
    */

    render = render + "<button class='grayButton' onclick='toggleDatingMode()'>" + (prideEvent.datingMode ? "Disable Shgaybb Mode" : "Enable Shgaybb Mode") + "</button>";
    render += "<br /><br />";

    render += "<div>" + renderPrideCharacter("own");
    render += renderPrideCharacter("match") + "</div>";

    ui.eventRender.innerHTML = render;
}

function renderPrideCharacter(type) {
    let c;
    if (type == "own") c = prideEvent.currentCharacter;
    if (type == "match") c = prideEvent.currentMatch;
    if (c.length == 0 || c == undefined) return "";

    let ren = "<div class='chineseOffer' style='float: left; display: inline; width: 49%; min-height: 200px;'>"

    ren += type == "own" ? "You" : "Possible match";
    ren += "<br /> " + c[0];
    ren += "<br /> (Age " + c[3] + ")<br />";

    ren += "<br /> Gender: " + c[1][0] + " (" + c[1][1] + ")";
    ren += "<br /> Sexuality: " + c[2][0];

    if (type == "match") {
        ren += "<br /><button onclick='datingModeMatch(); renderPride();'>Attempt match</button>";

        ren += "<br /><br />Possible cosmetics: <br />";
        let cosmetics = Object.assign([], c[1][2], c[2][3]);
        
        for (let i = 0; i < cosmetics.length; i++) {
            ren += getCosmetic(cosmetics[i]).render();
        }
    }

    ren += "</div>";
    return ren;
}

function toggleDatingMode() {
    prideEvent.datingMode = !prideEvent.datingMode;
    shgaybbFound = "";
    renderCurrentEvent();
}

function generatePrideCharacter() {
    // for own character OR potential match
    let gender = prideEvent.gendersList[Math.floor(Math.random() * prideEvent.gendersList.length)];

    let possibleSexualities = [];
    for (let sex of prideEvent.sexualitiesList) {
        //console.log(gender[0], gender[1], sex[0], sex[1], sex[1].includes(gender[1]));
        if (sex[1] == "all" || sex[1].includes(gender[1])) possibleSexualities.push(sex);
    }
    let sexuality = possibleSexualities[Math.floor(Math.random() * possibleSexualities.length)];
    if (sexuality[2] == "opposite" && gender[1] == "m") sexuality[2] = "f";
    if (sexuality[2] == "opposite" && gender[1] == "f") sexuality[2] = "m";

    let name;
    switch (gender[1]) {
        case "m":
            name = ["Bob", "Mark", "Matthew", "Joregon", "Felix"];
            break;
        case "f":
            name = ["Luna", "Emily", "Sophie", "Jane", "Robin"];
            break;
        default:
            name = ["Robin", "Nico", "S.", "H.", "Jidaho", "Pawleigh", "Blade"];
            break;
    }
    name = name[Math.floor(Math.random() * name.length)];

    // age is just a number... here, not irl
    let age = 21 + Math.floor(Math.random() * 49);

    return [name, gender, sexuality, age];
}

function datingModeGain() {
    if (!prideEvent.datingMode) return false;

    // give currency
    // nvm, not all events need currency
    if (prideEvent.currentCharacter.length == 0) prideEvent.currentCharacter = generatePrideCharacter();
    if (Math.random() < 0.2) {
        prideEvent.currentMatch = generatePrideCharacter();
    }
}

function datingModeMatch() {
    if (!prideEvent.datingMode) return false;

    // match gets removed no matter how it ends
    let match = prideEvent.currentMatch;
    prideEvent.currentMatch = [];

    // check validity
    if (prideEvent.currentCharacter.length == 0) return false;
    if (match.length == 0) return false;

    // check gender-sexuality match
    //console.log(match[2][2], prideEvent.currentCharacter[1][1], prideEvent.currentCharacter[2][2], match[1][1]);
    if (!match[2][2].includes(prideEvent.currentCharacter[1][1]) && match[2][2] != "all") return false;
    if (!prideEvent.currentCharacter[2][2].includes(match[1][1]) && prideEvent.currentCharacter[2][2] != "all") return false;

    // extra 33%
    //console.log("attempt 33%");
    if (Math.random() < 1 / 3) {
        // it's a match!
        //console.log("it's a match");
        statIncrease("couples", 1);
        game.gems += 20;
        statIncrease("tgems", 20);

        // cosmetic?!
        let c = match;
        let cosmetics = Object.assign([], c[1][2], c[2][3]);
        awardEventReward("pride", cosmetics, 10);

        prideEvent.currentCharacter = [];

        /*
        createNotification("Couple found! GAY Shgabb", [["GAY", shgaybbFound]]);
        createNotification("Found: GAY Shgabb. Not a couple... forever alone...", [["GAY", shgaybbList[seed]]]);
        */
    }
}

////////////////////////////////////////////////////////////// event functions below
// Hot Hot Summer Event   #6576656E7473
///////////////////////////////////
var summerClicks = 0;
var heatMode = false;

function renderSummer() {
    let render = renderEventHeader("summer", "rgb(180, 30, 30, 0.5)",
        cImg("shorts") + game.shorts + " Shorts"
        + "<br /><br />Press the button below to activate Heat Mode.<br>Every perfectly timed click reduces the cooldown (up to x3 speed), but clicking too slow resets it, and clicking too fast causes you to overheat.<br>At a high speed, you can find Shorts at a 10x higher rate."
        + "<br /><button class='grayButton' onclick='toggleHeatMode()'>" + (heatMode ? "Disable Heat Mode" : "Enable Heat Mode") + "</button>"
        + "<br />" + summerClicks + " clicks<br />" + calcShortsChance().toFixed(2) + "% Shorts chance"
    );

    /*
    let render = "<h3>Hot Hot Summer</h3><br /><b>July 28th - August 10th</b>";
    render = render + "<br />" + events.summer.description;
    render = render + "<br />" + cImg("shorts") + game.shorts + " Shorts";

    render = render + "<br /><br />Press the button below to activate Heat Mode.<br>Every perfectly timed click reduces the cooldown (up to x3 speed), but clicking too slow resets it, and clicking too fast causes you to overheat.<br>At a high speed, you can find Shorts at a 10x higher rate.";
    render = render + "<br /><button class='grayButton' onclick='toggleHeatMode()'>" + (heatMode ? "Disable Heat Mode" : "Enable Heat Mode") + "</button>";
    render = render + "<br />" + summerClicks + " clicks<br />" + calcShortsChance().toFixed(2) + "% Shorts chance";
    */

    if (getCooldown() <= 0.5 && !hasEventRewards("summer", "pfps")) render = render + "<br /><br /><button class='chineseOffer' onclick='useShorts(1)'>#1 Buy a PFP<br/>80 " + cImg("shorts") + "</button>";
    else if (hasEventRewards("summer", "pfps")) render = render + "<br /><br /><button class='chineseOffer'>#1 Buy a PFP<br/>You own all PFPs of this event</button>";
    else render = render + "<br /><br /><button class='chineseOffer'>#1 Buy a PFP<br/>Needs to be 0.5s or faster</button>";

    if (getCooldown() >= 25 && !hasEventRewards("summer", "bans")) render = render + "<br /><br /><button class='chineseOffer' onclick='useShorts(2)'>#2 Buy a Banner<br/>80 " + cImg("shorts") + "</button>";
    else if (hasEventRewards("summer", "bans")) render = render + "<br /><br /><button class='chineseOffer'>#2 Buy a Banner<br/>You own all Banners of this event</button>";
    else render = render + "<br /><br /><button class='chineseOffer'>#2 Buy a Banner<br/>Needs to be 25s or slower</button>";

    if (getCooldown() == 5 && !hasEventRewards("summer", "frames")) render = render + "<br /><br /><button class='chineseOffer' onclick='useShorts(3)'>#3 Buy a Frame<br/>80 " + cImg("shorts") + "</button>";
    else if (hasEventRewards("summer", "frames")) render = render + "<br /><br /><button class='chineseOffer'>#3 Buy a Frame<br/>You own all Frames of this event</button>";
    else render = render + "<br /><br /><button class='chineseOffer'>#3 Buy a Frame<br/>Needs to be exactly 5s</button>";

    if (getCooldown() <= 0.5) render = render + "<br /><br /><button class='chineseOffer' onclick='useShorts(4)'>#4 Instant Faster Shgabb boost! (1 minute)<br/>60 " + cImg("shorts") + "</button>";
    else render = render + "<br /><br /><button class='chineseOffer'>#4 Instant Faster Shgabb boost! (1 minute)<br/>Needs to be 0.5s or faster</button>";

    if (getCooldown() >= 25) render = render + "<br /><br /><button class='chineseOffer' onclick='useShorts(5)'>#5 Reset the click cooldown and the next 10 clicks have no cooldown!<br/>40 " + cImg("shorts") + "</button>";
    else render = render + "<br /><br /><button class='chineseOffer'>#5 Reset the click cooldown and the next 10 clicks have no cooldown!<br/>Needs to be 25s or slower</button>";

    if (getCooldown() <= 1) render = render + "<br /><br /><button onclick='useShorts(6)'>" + getArtifact(313).render(false) + "<div class='chineseOffer'>#6<br/>200 " + cImg("shorts") + "</div></button>";
    else render = render + "<br /><br /><button class='chineseOffer'>Artifact<br />Needs to be 1s or faster</button>";

    if (getCooldown() >= 5) render = render + "<br /><br /><button onclick='useShorts(7)'>" + getArtifact(200).render(false) + "<div class='chineseOffer'>#7<br/>100 " + cImg("shorts") + "</div></button>";
    else render = render + "<br /><br /><button class='chineseOffer'>Artifact<br />Needs to be 5s or slower</button>";

    ui.eventRender.innerHTML = render;
}

function calcShortsChance() {
    return (0.1 + (summerClicks * 0.01)) * (summerClicks >= 200 ? 10 : 1);
}

function toggleHeatMode() {
    heatMode = !heatMode;
    summerClicks = 0;
    renderCurrentEvent();
}

function useShorts(offerNR) {
    switch (offerNR) {
        case 1:
            // PFP offer
            if (game.shorts < 80) {
                createNotification("Not enough Shorts!");
                return false;
            }
            if (hasEventRewards("summer", "pfps")) {
                // has all
                createNotification("You already own these PFPs!");
                return false;
            }
            // buy one
            awardEventReward("summer", "pfps");
            game.shorts -= 80;
            createNotification("Bought PFP for 80 Shorts");
            break;
        case 2:
            // Banner offer
            if (game.shorts < 80) {
                createNotification("Not enough Shorts!");
                return false;
            }
            if (hasEventRewards("summer", "bans")) {
                // has all
                createNotification("You already own these Banners!");
                return false;
            }
            // buy one
            awardEventReward("summer", "bans");
            game.shorts -= 80;
            createNotification("Bought Banner for 80 Shorts");
            break;
        case 3:
            // Frame offer
            if (game.shorts < 80) {
                createNotification("Not enough Shorts!");
                return false;
            }
            if (hasEventRewards("summer", "frames")) {
                // has all
                createNotification("You already own these Frames!");
                return false;
            }
            // buy one
            awardEventReward("summer", "frames");
            game.shorts -= 80;
            createNotification("Bought Frame for 80 Shorts");
            break;
        case 4:
            // instant faster shgabb
            if (game.shorts < 60) return false;
            game.shorts -= 60;

            currentBoost = "fasterShgabb"
            adTime = 60;
            adMax = 60;

            statIncrease("ads", 1);
            game.stats.wads.fs += 1;

            break;
        case 5:
            // click cooldown thing
            if (game.shorts < 40 || lunarAntiCooldown == 10) return false;
            game.shorts -= 40;

            game.clickCooldown = 0;
            clickCooldown = 0;
            lunarAntiCooldown = 10;

            break;
        case 6:
            if (game.shorts < 200) return false;

            awardArtifact(313);
            game.shorts -= 200;
            break;
        case 7:
            if (game.shorts < 100) return false;

            awardArtifact(200);
            game.shorts -= 100;
            break;
    }

    renderCurrentEvent();
}

////////////////////////////////////////////////////////////// event functions below
// Shgabb The Witch Event   #6576656E7473
///////////////////////////////////
var witchesSpent = [0, 0, 0, 0]; // total (up to 10), virtue, herbs, odor
var cursedArtifacts = [0, 0, 0, 0, 0, 0]; // six
var recentSpellText = "";

function calcCollectedPages(type) {
    let collectedPages = 0;
    for (let lored in game.lore) {
        if (getLoreByID(game.lore[lored]).source == type) collectedPages++;
    }
    return collectedPages;
}

function STWButton(id, img, name, desc) {
    return "<br /><button onclick='" + (id != -1 ? "spendWitches(" + id : "castSpell(") + ")' class='witchButton'>"
    + "<b>" + name
    + (id != -1 ? " (" + witchesSpent[id] + "/10)" : "") + "</b><br />"
    + "<div style='float: left; max-width: 20%;'><img src='images/event/shgabbthewitch" + img + ".png' /></div>" 
    + "<div style='float: right; width: 75%;'>" + desc + "</div></button>";
}

function renderShgabbTheWitch() {
    let collectedPages = calcCollectedPages(2);

    let render = renderEventHeader("shgabbthewitch", "rgb(70, 0, 30, 0.5)",
        cImg("witchshgabb") + game.witchshgabb + " Witch Shgabb"
        + "<br />" + cImg("candle") + (getLoreByID(game.loreSel).source == 2 ? game.loreP : 0) + " Candles (" + collectedPages + "/10 Pages)"
    );

    /*
    let render = "<h3>Shgabb The Witch</h3><br /><b>October 24th - November 6th</b>";
    render = render + "<br />" + events.shgabbthewitch.description;

    render = render + "<br />" + cImg("witchshgabb") + game.witchshgabb + " Witch Shgabb";
    render = render + "<br />" + cImg("candle") + (getLoreByID(game.loreSel).source == 2 ? game.loreP : 0) + " Candles (" + collectedPages + "/10 Pages)";
    */

    render = render + "<br /><br /><h3>Witch Spells</h3>";
    render = render + "<br />Every spell needs at least one ingredient, and can have up to 10. Every added ingredient costs 1 Witch Shgabb. Select the ingredient(s) you want, then cast the spell.";
    render = render + "<br />Spell density: " + witchesSpent[0] + "/10";

    render = render + STWButton(1, "virtue", "Push Virtue", "Increases chance of receiving a more positive effect, and slightly increases cosmetic chance and slightly decreases chance for negative effects.");
    render = render + STWButton(2, "herbs", "Defensive Herbs", "Decreases chance of negative effects significantly");
    render = render + STWButton(3, "hair", "Hair Odor", "Increases chance of getting cosmetics");
    render = render + STWButton(-1, "castspell", "Cast Spell", "After using 1-10 Witch Shgabb, cast a spell to get an effect. (holy, cosmetic, negative, positive)");

    render = render + "<br /><br />" + recentSpellText;

    ui.eventRender.innerHTML = render;
}

function spendWitches(id) {
    if (witchesSpent[0] < 10 && game.witchshgabb > witchesSpent[0]) {
        witchesSpent[0] += 1;
        witchesSpent[id] += 1;
    }
    renderCurrentEvent();
}

function castSpell() {
    if (witchesSpent[0] < 1) return false;
    game.witchshgabb -= witchesSpent[0];

    recentSpellText = "";

    // Random effect
    if (Math.random() * 100 < (witchesSpent[3] * 3) + (witchesSpent[1] / 2.5)) {
        // Cosmetics
        // Base chance: 0%, +3% per Odor, +0.4% per Virtue
        recentSpellText = recentSpellText + "The spell contains cosmetic effects:" + "<br />";
        createNotification("The spell contains cosmetic effects:");

        recentSpellText = recentSpellText + awardEventReward("shgabbthewitch", "all", 30);
    }
    else if (Math.random() * 100 < (witchesSpent[1] * 2) + 5 + (witchesSpent[2] / 5)) {
        // Very good stuff (holy)
        // Base chance: 5%, +2% per Virtue, +0.2% per Herbs
        recentSpellText = recentSpellText + "The spell contains holy effects:" + "<br />";
        createNotification("The spell contains holy effects:");
        let effectAmount = 0;

        if (Math.random() <= 0.2) {
            effectAmount++;
            game.gems += 80;
            statIncrease("tgems", 80);

            recentSpellText = recentSpellText + "+80 Gems" + "<br />";
            createNotification("+80 Gems");
        }
        if (Math.random() <= 0.3) {
            effectAmount++;
            let shgabbAmount = new Decimal(firstGemOfferWorth()).mul(32).mul(witchesSpent[0] * witchesSpent[1]).mul(game.upgradeLevels.deepMiner + 1).ceil();

            game.shgabb = game.shgabb.add(shgabbAmount);
            //statIncrease("shgabb", shgabbAmount); DO NOT!!!

            recentSpellText = recentSpellText + "+" + fn(shgabbAmount) + " Shgabb" + "<br />";
            createNotification("+AMOUNT Shgabb", [["AMOUNT", fn(shgabbAmount)]]);
        }
        if (Math.random() <= 0.05) {
            effectAmount++;

            game.chenga += 5;
            statIncrease("chenga", 3);

            recentSpellText = recentSpellText + "+3 Chengas" + "<br />";
            createNotification("+3 Chengas");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;

            cursedArtifacts = [0, 0, 0, 0, 0, 0];

            recentSpellText = recentSpellText + "Curses have been removed from Artifacts." + "<br />";
            createNotification("Curses have been removed from Artifacts.");
        }
        if (Math.random() <= 0.3 && game.loreP < getLoreByID(game.loreSel).amount) {
            effectAmount++;

            game.loreP++;

            recentSpellText = recentSpellText + "+1 lore page progress" + "<br />";
            createNotification("+1 lore page progress");
        }

        if (effectAmount == 0) {
            recentSpellText = recentSpellText + "Your soul has been blessed." + "<br />";
            createNotification("Your soul has been blessed.");
        }
    }
    else if (Math.random() * 100 < 50 - (witchesSpent[2] * 10) - witchesSpent[1] - (witchesSpent[2] > 0 ? 15 : 0)) {
        // Bad stuff
        // Base chance: 50%, -10% per Herbs, -1% per Virtue
        createNotification("The spell contains evil effects:");
        let effectAmount = 0;

        if (Math.random() <= 0.1 && game.gems >= 30) {
            effectAmount++;
            game.gems -= 30;

            recentSpellText = recentSpellText + "30 of your Gems were destroyed!" + "<br />";
            createNotification("30 of your Gems were destroyed!");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;
            game.shgabb = new Decimal(0);

            recentSpellText = recentSpellText + "Your Shgabb is gone!" + "<br />";
            createNotification("Your Shgabb is gone!");
        }
        if (Math.random() <= 0.2 && currentBoost != "none") {
            effectAmount++;
            currentBoost = "none";
            adStatus = "loaded";
            adTime = -1;

            recentSpellText = recentSpellText + "Your ad is gone!" + "<br />";
            createNotification("Your ad is gone!");
        }
        if (Math.random() <= 0.2 && game.a.includes(155)) {
            effectAmount++;
            game.aeqi = [155];

            recentSpellText = recentSpellText + "That's a nice set of equipped Artifacts" + "<br />";
            createNotification("That's a nice set of equipped Artifacts");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;

            recentSpellText = recentSpellText + "Horrible things are approaching..." + "<br />";
            createNotification("Horrible things are approaching...");
        }

        if (effectAmount == 0) {
            recentSpellText = recentSpellText + "Doom is coming closer..." + "<br />";
            createNotification("Doom is coming closer...");
        }
    }
    else {
        // positive stuff
        recentSpellText = recentSpellText + "The spell contains positive effects:" + "<br />";
        createNotification("The spell contains positive effects:");
        let effectAmount = 0;

        if (Math.random() <= 0.2) {
            effectAmount++;
            game.gems += 10;
            statIncrease("tgems", 10);

            recentSpellText = recentSpellText + "+10 Gems" + "<br />";
            createNotification("+10 Gems");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;
            let shgabbAmount = new Decimal(firstGemOfferWorth()).div(32).mul(witchesSpent[0]).ceil();

            game.shgabb = game.shgabb.add(shgabbAmount);
            //statIncrease("shgabb", shgabbAmount); DO NOT!!!

            recentSpellText = recentSpellText + "+" + fn(shgabbAmount) + " Shgabb" + "<br />";
            createNotification("+AMOUNT Shgabb", [["AMOUNT", fn(shgabbAmount)]]);
        }
        if (Math.random() <= 0.05) {
            effectAmount++;

            game.chenga++;
            statIncrease("chenga", 1);

            recentSpellText = recentSpellText + "+1 Chenga" + "<br />";
            createNotification("+1 Chenga");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;

            game.witchshgabb += 1;
            statIncrease("witchshgabb", 1);

            recentSpellText = recentSpellText + "+1 Witch Shgabb" + "<br />";
            createNotification("+1 Witch Shgabb");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;

            game.clickCooldown = 0;
            clickCooldown = 0;
            lunarAntiCooldown = 5;

            recentSpellText = recentSpellText + "The click cooldown has been reset and the next 5 clicks have no cooldown." + "<br />";
            createNotification("The click cooldown has been reset and the next 5 clicks have no cooldown.");
        }
        if (Math.random() <= 0.2) {
            effectAmount++;

            luck += 66;

            recentSpellText = recentSpellText + "+66 Luck" + "<br />";
            createNotification("+66 Luck");
        }


        if (effectAmount == 0) {
            recentSpellText = recentSpellText + "You feel happy." + "<br />";
            createNotification("You feel happy.");
        }
    }

    // Reset it
    witchesSpent = [0, 0, 0, 0];
    renderCurrentEvent();
}

/////////////////////////////////// end of event functions