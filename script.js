(function() {
  "use strict";

  /* =========================
      DOM ELEMENTS
      ========================= */
  const dom = {
    views: {
      home: document.getElementById('home-view'),
      product: document.getElementById('product-page'),
      checkout: document.getElementById('checkout-view')
    },
    search: {
      input: document.getElementById('product-search'),
      container: document.getElementById('search-container'),
      clearBtn: document.getElementById('clear-search-btn')
    },
    cart: {
      bar: document.getElementById('cart-bar'),
      list: document.getElementById('cart-items'),
      total: document.getElementById('cart-total'),
      count: document.getElementById('cart-count'),
      toggleBtn: document.getElementById('cart-toggle-btn'),
    },
    explain: {
      overlay: document.getElementById('explain-overlay'),
      text: document.getElementById('explain-text'),
      okBtn: document.getElementById('explain-ok-btn'),
    },
    whyBuy: {
      overlay: document.getElementById('why-buy-overlay'),
      backBtn: document.getElementById('why-buy-back-btn'),
    },
    checkout: {
      noteStep: document.getElementById('note-step'),
      receiptStep: document.getElementById('receipt-step'),
      noteText: document.getElementById('note-text'),
      noteOkBtn: document.getElementById('note-ok-btn'),
      copyReceiptBtn: document.getElementById('copy-receipt-btn'),
      nextBtn: document.getElementById('next-btn'),
      receiptText: document.getElementById('receipt-text'),
      receipts: {
        single: document.getElementById('receipt-single'),
        multi: document.getElementById('receipt-multi'),
        r1_item: document.getElementById('r1-item'),
        r1_plan: document.getElementById('r1-plan'),
        r1_duration: document.getElementById('r1-duration'),
        r1_price: document.getElementById('r1-price'),
        rm_itemList: document.getElementById('rm-item-list'),
        rm_total: document.getElementById('rm-total'),
      }
    }
  };

(function starfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  let W = 0;
  let H = 0;
  let DPR = 1;

  let stars = [];
  let starfalls = [];

  let lastTime = performance.now();
  let nextStarfallAt = performance.now() + 700;


  /* =========================
     CREATE FLOATING STARS
     ========================= */

  function createStars() {
    const amount = Math.min(
      350,
      Math.max(70, Math.floor((W * H) / 8000))
    );

    stars = Array.from({ length: amount }, () => {
      const bright = Math.random() < 0.18;

      return {
        x: Math.random() * W,
        y: Math.random() * H,

        radius: bright
          ? Math.random() * 1.2 + 0.7
          : Math.random() * 0.75 + 0.25,

        alpha: Math.random() * 0.55 + 0.25,

        phase: Math.random() * Math.PI * 2,

        twinkleSpeed:
          Math.random() * 1.3 + 0.7,

        driftX:
          (Math.random() - 0.5) * 3.2,

        driftY:
          Math.random() * 2.6 + 0.8,

        glow: bright
      };
    });
  }


  /* =========================
     RESIZE
     ========================= */

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);

    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    ctx.setTransform(
      DPR,
      0,
      0,
      DPR,
      0,
      0
    );

    createStars();
  }


  /* =========================
     SPAWN REALISTIC STARFALL
     ========================= */

  function spawnStarfall(now) {

    /*
      Starts near top of screen.

      Direction:
      mostly DOWN
      slightly RIGHT

      This creates the movement
      from the reference video.
    */

    const startX =
      W * (0.05 + Math.random() * 0.72);

    const startY =
      H * (0.02 + Math.random() * 0.23);


    /*
      Around 43° - 52° downward.

      NOT sideways.
    */

    const angle =
      (43 + Math.random() * 9) *
      Math.PI / 180;


    const speed =
      390 + Math.random() * 150;


    starfalls.push({
      x: startX,
      y: startY,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      tailLength:
        42 + Math.random() * 34,

      age: 0,

      lifetime:
        0.55 + Math.random() * 0.25,

      alpha: 0
    });


    /*
      Random delay until next starfall.

      Keeps it calm instead of
      constantly raining.
    */

    nextStarfallAt =
      now +
      1100 +
      Math.random() * 2700;
  }


  /* =========================
     DRAW FLOATING STAR
     ========================= */

  function drawStar(star, time, dt) {

    star.x += star.driftX * dt;
    star.y += star.driftY * dt;


    if (star.y > H + 3) {
      star.y = -3;
    }

    if (star.x < -3) {
      star.x = W + 3;
    }

    if (star.x > W + 3) {
      star.x = -3;
    }


    const twinkle =
      Math.sin(
        time *
        0.001 *
        star.twinkleSpeed +
        star.phase
      );


    const alpha =
      Math.max(
        0.12,
        Math.min(
          1,
          star.alpha +
          twinkle * 0.18
        )
      );


    /* star */

    ctx.beginPath();

    ctx.arc(
      star.x,
      star.y,
      star.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle =
      `rgba(220, 240, 255, ${alpha})`;

    ctx.fill();


    /* tiny glow for brighter stars */

    if (star.glow) {

      ctx.beginPath();

      ctx.arc(
        star.x,
        star.y,
        star.radius * 3,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(
          125,
          211,
          252,
          ${alpha * 0.12}
        )`;

      ctx.fill();
    }
  }


  /* =========================
     DRAW STARFALL
     ========================= */

  function drawStarfall(starfall, dt) {

    starfall.age += dt;

    starfall.x +=
      starfall.vx * dt;

    starfall.y +=
      starfall.vy * dt;


    const progress =
      starfall.age /
      starfall.lifetime;


    /*
      Quick fade-in,
      then smooth fade-out.
    */

    if (progress < 0.16) {

      starfall.alpha =
        progress / 0.16;

    } else if (progress > 0.68) {

      starfall.alpha =
        Math.max(
          0,
          (1 - progress) / 0.32
        );

    } else {

      starfall.alpha = 1;
    }


    const magnitude =
      Math.hypot(
        starfall.vx,
        starfall.vy
      );


    const unitX =
      starfall.vx /
      magnitude;

    const unitY =
      starfall.vy /
      magnitude;


    /*
      Tail stays behind the star.
    */

    const tailX =
      starfall.x -
      unitX *
      starfall.tailLength;

    const tailY =
      starfall.y -
      unitY *
      starfall.tailLength;


    const gradient =
      ctx.createLinearGradient(
        tailX,
        tailY,
        starfall.x,
        starfall.y
      );


    gradient.addColorStop(
      0,
      'rgba(255,255,255,0)'
    );

    gradient.addColorStop(
      0.45,
      `rgba(
        180,
        215,
        245,
        ${starfall.alpha * 0.18}
      )`
    );

    gradient.addColorStop(
      0.84,
      `rgba(
        220,
        240,
        255,
        ${starfall.alpha * 0.78}
      )`
    );

    gradient.addColorStop(
      1,
      `rgba(
        255,
        255,
        255,
        ${starfall.alpha}
      )`
    );


    ctx.save();

    ctx.lineCap = 'round';

    ctx.lineWidth = 1.15;

    ctx.strokeStyle =
      gradient;

    ctx.shadowBlur = 5;

    ctx.shadowColor =
      `rgba(
        125,
        211,
        252,
        ${starfall.alpha * 0.5}
      )`;


    ctx.beginPath();

    ctx.moveTo(
      tailX,
      tailY
    );

    ctx.lineTo(
      starfall.x,
      starfall.y
    );

    ctx.stroke();


    /*
      Small bright star head.
    */

    ctx.shadowBlur = 7;

    ctx.fillStyle =
      `rgba(
        255,
        255,
        255,
        ${starfall.alpha}
      )`;


    ctx.beginPath();

    ctx.arc(
      starfall.x,
      starfall.y,
      1.3,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  }


  /* =========================
     MAIN ANIMATION
     ========================= */

  function draw(now) {

    const dt =
      Math.min(
        (now - lastTime) / 1000,
        0.033
      );

    lastTime = now;


    ctx.clearRect(
      0,
      0,
      W,
      H
    );


    /* floating stars */

    for (const star of stars) {
      drawStar(
        star,
        now,
        dt
      );
    }


    /* spawn starfall */

    if (now >= nextStarfallAt) {
      spawnStarfall(now);
    }


    /* draw active starfalls */

    for (
      let i = starfalls.length - 1;
      i >= 0;
      i--
    ) {

      const starfall =
        starfalls[i];


      drawStarfall(
        starfall,
        dt
      );


      /*
        Remove finished starfalls.
      */

      if (
        starfall.age >
          starfall.lifetime ||

        starfall.x >
          W + 100 ||

        starfall.y >
          H + 100
      ) {

        starfalls.splice(
          i,
          1
        );
      }
    }


    requestAnimationFrame(draw);
  }


  /* =========================
     START
     ========================= */

  window.addEventListener(
    'resize',
    resize
  );

  resize();

  requestAnimationFrame(draw);

})();

  /* =========================
      PRODUCT DATA & ASSETS
      ========================= */
  const imageFor = {
    "CapCut": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-C695-D25-1.png",
    "AlightMotion": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-9675-E38-1.png",
    "Wink": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-6373-C12.png",
    "Meitu": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-9460-A69.png",
    "PicsArt": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-C2-C2-B1-B.png",
    "Canva": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-B7-E9-D62.png",
    "VSCO": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-A7-EE340.png",
    "PhotoRoom": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-9-A11032.png",
    "Remini": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-CBAFAF8.png",
    "NordVpn": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-1-FBC099.png",
    "Express Vpn": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-7-D8-AC42-1.png",
    "Surfshark Vpn": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-B51-A628.png",
    "Windows License": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-041-CB23.png",
    "Microsoft 365": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-A872-E8-C.png",
    "Netflix": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-0-F69823.png",
    "Roblox": "https://ik.imagekit.io/dkdlgynlu/ICON%20_435C210_.png?updatedAt=1797572270717",
    "Disney+": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-FEB8336.png",
    "HBO Max": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-E7812-FA.png",
    "Prime Video": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-8750-DEF.png",
    "Spotify": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-D73314-D.png",
    "Apple Music": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-53-CD4-A0.png?updatedAt=1764609026124",
    "Qobuz": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-953E931.png",
    "Google Drive": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-1-A43-DD6.png",
    "Google One": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-009-BD4-E.png",
    "iCloud": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-30-EDAEA.png",
    "ChatGPT": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-6-CB3-A91-1.png",
    "Grok": "https://ik.imagekit.io/dkdlgynlu/ICON%20_1B59F27_.png",
    "Gemini Pro": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-906-D5-F0.png",
    "Muse Ai": "https://ik.imagekit.io/dkdlgynlu/ICON%20_E52B746_.png?updatedAt=1797572270819",
    "Flow AI": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_A4B3FC6_.png?updatedAt=1768837724112",
    "NotebookLM": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_363313A_.png?updatedAt=1768837724010",
    "Zoom": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-5270010.png",
    "YouTube Premium": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-2-DCD6-D5.png",
    "YouTube Music": "https://ik.imagekit.io/dkdlgynlu/ICON%20_646108C_.png?updatedAt=1784222599196",
    "Tidal Music": "https://ik.imagekit.io/dkdlgynlu/ICON%20_FF5CFDB_.png?updatedAt=1779179229139",
    "Telegram Premium": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-A162-FC1.png",
    "Discord": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-D060367.png",
    "Perplexity Ai": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-F59-EE5-A.png",
    "DouWan": "./douwan.png",
    "Grammarly": "./grammarly.png",
    "QuillBot": "./quillbot.png",
    "Flow AI": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_A4B3FC6_.png?updatedAt=1768837724112",
    "NotebookLM": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_363313A_.png?updatedAt=1768837724010",
    "Claude": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-087-AC47.png?updatedAt=1764609026634",
    "ChatGPT API": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-6-CB3-A91-1.png?updatedAt=1764609028617",
    "Qwen": "https://ik.imagekit.io/dkdlgynlu/ICON%20_C2FF1C4_.png?updatedAt=1784197274777",
    "DeepSeek": "https://ik.imagekit.io/dkdlgynlu/ICON%20_E12731D_.png?updatedAt=1784197015433",
    "BSTATION": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-631-CC84.png",
    "INSHOT": "https://ik.imagekit.io/dkdlgynlu/Picsart-25-10-16-13-54-58-884.png",
    "Duolingo Super": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-E560-B70.png",
    "SCRIBD": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-2-FA4502.png",
    "WPS Office": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-49DAE75.png",
    "TradingView": "https://ik.imagekit.io/dkdlgynlu/Picsart-25-11-10-18-02-36-751.png",
    "Smule": "https://ik.imagekit.io/dkdlgynlu/Smulee?updatedAt=1788515244797",
    "Minecraft": "https://ik.imagekit.io/dkdlgynlu/Minecraftt?updatedAt=1788515324511",
    "TeraBox": "https://ik.imagekit.io/dkdlgynlu/Picsart-25-11-10-18-01-52-861.png",
    "PaySafeCard": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-478-B983.png",
    "TikTok Official": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-B93-FC6-C.png",
    "TikTok Non Official": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-B93-FC6-C.png",
    "Telegram Boosting": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-ED17968.png",
    "YouTube Boosting": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-87-A43-F1.png",
    "Facebook Boosting": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-10387-D3.png",
    "Instagram Boosting": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-01-CA830.png",
    "Custom Website Service": "https://ik.imagekit.io/dkdlgynlu/Picsart-25-10-26-17-49-23-686.png",
    "Domain": "https://ik.imagekit.io/dkdlgynlu/ICON%20_6176291_.png?updatedAt=1770475710430",
    "LightRoom": "https://ik.imagekit.io/dkdlgynlu/New-Project-52-75A8C0F.png",
    "Wattpad": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_DF63C42_.png",
    "Photoshop": "https://ik.imagekit.io/dkdlgynlu/Photoshop%20_83C7623_.png",
    "Adobe Creative Cloud": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_3DECB4E_.png?updatedAt=1766482936190",
    "HMA VPN": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_A5A675F_.png?updatedAt=1766482936062",
    "Crunchyroll": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_A70E5F8_.png",
    "Telegram Star": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_AEF396E_.png",
    "Google Play Gift Card": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_E847DAF_.png?updatedAt=1767023159606",
    "Adobe Premiere Pro": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_C6AC5BD_.png?updatedAt=1768837723586",
    "Adobe Illustrator": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_C1803E2_.png?updatedAt=1768837723546",
    "Adobe After Effects": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_EDDA3E8_.png?updatedAt=1768837723640",
    "Adobe Acrobat Pro": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_2F8B05A_.png?updatedAt=1768837722226",
    "Adobe InDesign": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_B177A1B_.png?updatedAt=1768837723406",
    "Adobe Audition": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_C04DA03_.png?updatedAt=1768837723617",
    "Adobe Animate": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_DE488C6_.png?updatedAt=1768837723581",
    "Adobe Dreamweaver": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_A940617_.png?updatedAt=1768837723688",
    "Adobe Fresco": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_551D86A_.png?updatedAt=1768837723327",
    "Adobe Media Encoder": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_64C8CFC_.png?updatedAt=1768837723673",
    "Adobe Character Animator": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_0A8896F_.png?updatedAt=1768837723721",
    "Adobe Firefly": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_88B2A40_.png?updatedAt=1768837723447",
    "Adobe Bridge": "https://ik.imagekit.io/dkdlgynlu/ICON%20_A903907_.png?updatedAt=1768903201168",
"Adobe Express": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_F486975_.png?updatedAt=1768837723481",
"Adobe Capture": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_2256076_.png?updatedAt=1768837723698",
"Adobe Aero": "https://ik.imagekit.io/dkdlgynlu/ICON%20_499A5C1_.png?updatedAt=1768903451221",
"Adobe Fonts": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_7EAC5B9_.png?updatedAt=1768837723659",
    // GOOGLE PLAY REGIONS
    "Google Play Turkey": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_C5A9149_.png",
    "Google Play Indonesia": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_9D4756B_.png",
    "Google Play Brazil": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_294445A_.png",
    "Google Play South Korea": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_3A8F735_.png",
    "Google Play India": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_1A15120_.png",
    "Google Play Australia": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_9B033CA_.png",
    "Google Play Germany": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_1AEDA1C_.png",
    "Google Play France": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_8426624_.png",
    "Google Play Italy": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_21CBE50_.png",
    "Google Play Switzerland": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_9A39E21_.png",
    "Google Play Canada": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_E5C533F_.png",
    "Google Play UAE": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_3833C90_.png",
    "Google Play Poland": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_CAAF62D_.png?updatedAt=1767116441268",
    "Google Play Japan": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_42752FB_.png",
    "Google Play US": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_3BDD96E_.png",
    "Google Play UK": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_BD37C1B_.png",
    
"Apple Gift Card": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple United States": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple Japan": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple DenMark": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_3B4A554_.png",
"Apple Norway": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_31456AD_.png",
"Apple Sweden": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_611B85F_.png",
"Apple Poland": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_6F74269_.png",
"Apple UAE": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple Brazil": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple China": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_49F45E3_.png",
"Apple Australia": "https://ik.imagekit.io/dkdlgynlu/New%20Project%203%20_4BBF4AA_.png",
"Apple Switzerland": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple UK": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple Canada": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
"Apple India": "https://ik.imagekit.io/dkdlgynlu/quality_restoration_20260704143415179.png",
    // STEAM IMAGES
    "Steam Gift Card": "https://ik.imagekit.io/dkdlgynlu/Wattpad%20_48A1713_.png?updatedAt=1767864363832",
    "Steam Argentina": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_67858F0_.png?updatedAt=1767864363692",
    "Steam Hong Kong": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_FA03D13_.png?updatedAt=1767864363581",
    "Steam Thailand": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_CC0AB44_.png?updatedAt=1767864363831",
    "Steam Philippines": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_BA9D06B_.png?updatedAt=1767864363754",
    "Steam Malaysia": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_DB2E914_.png?updatedAt=1767864363745",
    "Steam Singapore": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_EE0C5A0_.png?updatedAt=1767864363682",
    "Steam Taiwan": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_1095A5F_.png?updatedAt=1767864363591",
    "Steam Vietnam": "https://ik.imagekit.io/dkdlgynlu/New%20Project%207%20_ACECCF0_.png?updatedAt=1767864363623"
  };

  const regionalProducts = {
    "Google Play Gift Card": [{
      name: "Google Play Turkey",
      img: imageFor["Google Play Turkey"]
    }, {
      name: "Google Play Indonesia",
      img: imageFor["Google Play Indonesia"]
    }, {
      name: "Google Play Brazil",
      img: imageFor["Google Play Brazil"]
    }, {
      name: "Google Play South Korea",
      img: imageFor["Google Play South Korea"]
    }, {
      name: "Google Play India",
      img: imageFor["Google Play India"]
    }, {
      name: "Google Play Australia",
      img: imageFor["Google Play Australia"]
    }, {
      name: "Google Play Germany",
      img: imageFor["Google Play Germany"]
    }, {
      name: "Google Play France",
      img: imageFor["Google Play France"]
    }, {
      name: "Google Play Italy",
      img: imageFor["Google Play Italy"]
    }, {
      name: "Google Play Switzerland",
      img: imageFor["Google Play Switzerland"]
    }, {
      name: "Google Play UK",
      img: imageFor["Google Play UK"]
    }, {
      name: "Google Play Canada",
      img: imageFor["Google Play Canada"]
    }, {
      name: "Google Play UAE",
      img: imageFor["Google Play UAE"]
    }, {
      name: "Google Play Poland",
      img: imageFor["Google Play Poland"]
    }, {
      name: "Google Play US",
      img: imageFor["Google Play US"]
    }, {
      name: "Google Play Japan",
      img: imageFor["Google Play Japan"]
    }],
    "Steam Gift Card": [{
        name: "Steam United States",
        img: imageFor["Google Play US"]
      }, {
        name: "Steam Turkey",
        img: imageFor["Google Play Turkey"]
      }, {
        name: "Steam Argentina",
        img: imageFor["Steam Argentina"]
      },
      {
        name: "Steam Thailand",
        img: imageFor["Steam Thailand"]
      }, {
        name: "Steam India",
        img: imageFor["Google Play India"]
      }, {
        name: "Steam Brazil",
        img: imageFor["Google Play Brazil"]
      },
      {
        name: "Steam Europe",
        img: imageFor["Google Play Germany"]
      }, {
        name: "Steam Philippines",
        img: imageFor["Steam Philippines"]
      }, {
        name: "Steam Indonesia",
        img: imageFor["Google Play Indonesia"]
      },
      {
        name: "Steam Singapore",
        img: imageFor["Steam Singapore"]
      }, {
        name: "Steam Malaysia",
        img: imageFor["Steam Malaysia"]
      }, {
        name: "Steam Vietnam",
        img: imageFor["Steam Vietnam"]
      },
      {
        name: "Steam United Kingdom",
        img: imageFor["Google Play UK"]
      }, {
        name: "Steam Hong Kong",
        img: imageFor["Steam Hong Kong"]
      }, {
        name: "Steam Taiwan",
        img: imageFor["Steam Taiwan"]
      }
      ],
    "Apple Gift Card": [{
        name: "Apple United States",
        img: imageFor["Google Play US"]
      }, {
        name: "Apple Japan",
        img: imageFor["Google Play Japan"]
      }, {
        name: "Apple DenMark",
        img: imageFor["Apple DenMark"]
      }, {
        name: "Apple Norway",
        img: imageFor["Apple Norway"]
      }, {
        name: "Apple Sweden",
        img: imageFor["Apple Sweden"]
      }, {
        name: "Apple Poland",
        img: imageFor["Apple Poland"]
     }, {
        name: "Apple UAE",
        img: imageFor["Google Play UAE"]
      }, {
        name: "Apple Brazil",
        img: imageFor["Google Play Brazil"]
      }, {
        name: "Apple China",
        img: imageFor["Apple China"]
      }, {
        name: "Apple Australia",
        img: imageFor["Apple Australia"]
      }, {
      name: "Apple Switzerland",
      img: imageFor["Google Play Switzerland"]
    }, {
      name: "Apple UK",
      img: imageFor["Google Play UK"]
    }, {
      name: "Apple Canada",
      img: imageFor["Google Play Canada"]
    }, {
        name: "Apple India",
        img: imageFor["Google Play India"]
     }
    ]
  };

  const customConfigs = {
    "Google Play US": {
      min: 5,
      max: 200,
      rate: 5000,
      curr: "$"
    },
    "Google Play UK": {
      min: 1,
      max: 500,
      rate: 6500,
      curr: "£"
    },
    "Google Play Australia": {
      min: 1,
      max: 500,
      rate: 6000,
      curr: "A$"
    },
    "Google Play Germany": {
      min: 1,
      max: 500,
      rate: 6000,
      curr: "€"
    },
    "Google Play France": {
      min: 1,
      max: 500,
      rate: 6000,
      curr: "€"
    },
    "Google Play Italy": {
      min: 1,
      max: 500,
      rate: 6000,
      curr: "€"
    },
    "Google Play Switzerland": {
      min: 1,
      max: 1000,
      rate: 6500,
      curr: "CHF"
    },
    "Google Play UAE": {
      min: 5,
      max: 1000,
      rate: 1380,
      curr: "AED"
    },
"Apple UAE": {
  min: 50,
  max: 500,
  rate: 1432,
  curr: "AED"
},
"Apple Canada": {
  min: 5,
  max: 500,
  rate: 3700,
  curr: "CAD"
},
"Apple UK": {
  min: 2,
  max: 200,
  rate: 7000,
  curr: "GBP"
},
"Apple Switzerland": {
  min: 2,
  max: 250,
  rate: 6500,
  curr: "CHF"
},
"Apple Australia": {
  min: 2,
  max: 2000,
  rate: 3550,
  curr: "AUD"
}
  };

  const productData = {
    "CapCut": {
      "Share": [{
        "duration": "1 Month",
        "price": "6,500 Kyats"
      }],
      "Private Individual": [{
        "duration": "1 Week",
        "price": "4,000 Kyats"
      }, {
        "duration": "1 Month",
        "price": "14,500 Kyats"
      }],
      "Private Team": [{
        "duration": "1 Month",
        "price": "16,500 Kyats"
      }, {
        "duration": "12 Months",
        "price": "180,000 Kyats"
      }],
      "Private Own Mail": [{
        "duration": "1 Month",
        "price": "18,000 Kyats"
      }, {
        "duration": "1 Year",
        "price": "198,000 Kyats"
      }]
    },
    "AlightMotion": {
      "Share": [{
        "duration": "9 Months",
        "price": "2,500 Kyats"
      }, {
        "duration": "1 Year",
        "price": "3,000 Kyats"
      }],
      "Private": [{
        "duration": "9 Months",
        "price": "3,500 Kyats"
      }, {
        "duration": "1 Year",
        "price": "4,000 Kyats"
      }],
      "Private (Own Mail)": [{
        "duration": "9 Months",
        "price": "5,500 Kyats"
      }, {
        "duration": "1 Year",
        "price": "6,000 Kyats"
      }]
    },
    "Wink": {
      "Share": [{
        "duration": "1 Month",
        "price": "Out Of Stock"
      }],
      "Private VIP": [{
        "duration": "1 Month",
        "price": "22,600 Kyats"
      }],
      "Private (Own Mail)": [{
        "duration": "1 Month",
        "price": "23,600 Kyats"
      }]
    },
    "Meitu": {
     "Private SVIP": [{
       "duration": "1 Week",
        "price": "4,500 Kyats"
      }, {
        "duration": "2 Weeks",
        "price": "9,000 Kyats"
      }],
      "Private VIP": [{
        "duration": "1 Month",
        "price": "22,600 Kyats"
      }],
      "OwnMail VIP": [{
        "duration": "1 Month",
        "price": "23,600 Kyats"
      }]
    },
    "PicsArt": {
      "Private": [{
        "duration": "3 Days",
        "price": "Out Of Stock"
      }, {
        "duration": "1 Week",
        "price": "4,500 Kyats"
      }, {
        "duration": "1 Month",
        "price": "Out Of Stock"
      }]
    },
"Canva": {
     "Share": [{
       "duration": "1 Month",
        "price": "1,500 Kyats"
      }],
    "Own Mail": [{
       "duration": "Lifetime",
       "price": "5,000 Kyats"
     }],
     "OwnMail Private Business": [{
        "duration": "1 Month",
        "price": "6,000 Kyats"
      }],
     "Private Pro": [{
        "duration": "3 Months",
        "price": "18,000 Kyats"
      }]
   },
    "PhotoRoom": {
      "Private": [{
        "duration": "1 Week",
        "price": "3,000 Kyats"
      }]
    },
    "VSCO": {
      "Share": [{
        "duration": "1 Year",
        "price": "Out Of Stock"
      }],
      "Private": []
    },
    "Remini": {
      "Private": [{
        "duration": "1 Week",
        "price": "3,000 Kyats"
      }]
    },
    "Express Vpn": {
      "Private": [{
        "duration": "1 Month",
        "price": "15,000 Kyats"
      }]
    },
    "NordVpn": {
      "Private": [{
        "duration": "3 Days",
        "price": "3,000 Ks"
      }, {
        "duration": "1 Month",
        "price": "12,000 Kyats"
      }, {
        "duration": "3 Months",
        "price": "Out Of Stock"
      }]
    },
    "Surfshark Vpn": {
      "Share Mobile": [{
        "duration": "3 Months",
        "price": "7,500 Kyats"
      }, {
        "duration": "6 Months",
        "price": "14,900 Kyats"
      }, {
        "duration": "12 Months",
        "price": "29,000 Kyats"
      }, {
        "duration": "24 Months",
        "price": "50,000 Kyats"
      }],
      "Share MacBook": [{
        "duration": "3 Months",
        "price": "9,000 Kyats"
      }, {
        "duration": "6 Months",
        "price": "17,900 Kyats"
      }, {
        "duration": "12 Months",
        "price": "35,000 Kyats"
      }, {
        "duration": "24 Months",
        "price": "60,000 Kyats"
      }],
      "Share Linux": [{
        "duration": "3 Months",
        "price": "9,000 Kyats"
      }, {
        "duration": "6 Months",
        "price": "17,900 Kyats"
      }, {
        "duration": "12 Months",
        "price": "35,000 Kyats"
      }, {
        "duration": "24 Months",
        "price": "60,000 Kyats"
      }]
    },
    "Windows License": {
      "Share": [],
      "Redeem Key": [{
        "duration": "Windows 10 Pro",
        "price": "Out Of Stock"
      }, {
        "duration": "Windows 11 Pro",
        "price": "Out Of Stock"
      }]
    },
    "Microsoft 365": {
      "Private": [{
        "duration": "1 Month",
        "price": "Out Of Stock"
      }],
      "Own Mail Invite": [{
        "duration": "1 Month",
        "price": "5,000 Kyats"
      }, {
        "duration": "12 Months",
        "price": "50,000 Kyats"
      }],
      "Private Head": [{
        "duration": "1 Month",
        "price": "12,000 Kyats"
      }]
    },
   "Netflix": {
     "SemiPrivate Premium": [{
       "duration": "(1 Profile 1 Month)",
       "price": "16,500 Kyats"
     }, {
       "duration": "(1 Profile 2 Months)",
       "price": "32,000 Kyats"
     }, {
       "duration": "(1 Profile 3 Months)",
       "price": "47,400 Kyats"
     }]
   },
   "Roblox": {
     "Robux": [{
       "duration": "50 Robux",
       "price": "2,900 Kyats"
     }, {
       "duration": "100 Robux",
       "price": "5,800 Kyats"
     }, {
       "duration": "500 Robux",
       "price": "29,000 Kyats"
     }]
   },
    "Disney+": {
      "Plan Basic": [{
        "duration": "Sharing 6U (Limited Screen)",
        "price": "Out of stock"
      }],
      "Plan Premium": [{
        "duration": "Sharing 6U (Limited Screen)",
        "price": "Out of stock"
      }, {
        "duration": "Sharing 3U (No Limit)",
        "price": "Out of stock"
      }]
    },
    "HBO Max": {
      "1 Month": [{
        "duration": "1P 2U",
        "price": "12,000 Kyats"
      }, {
        "duration": "Semiprivate",
        "price": "15,000 Kyats"
      }],
      "Whole Account Standard": [{
        "duration": "1 Month",
        "price": "25,000 Kyats"
      }],
      "Whole Account Premium": [{
        "duration": "1 Month",
        "price": "40,000 Kyats"
      }]
    },
    "Prime Video": {
      "Share": [{
        "duration": "1 Month",
        "price": "Out Of Stock"
      }],
      "Private": [{
        "duration": "1 Month",
        "price": "9,500 Kyats"
      }, {
        "duration": "6 Months",
        "price": "50,000 Kyats"
      }]
    },
    "Spotify": {
      "OwnMail Student Subscription": [{
        "duration": "1 Months",
        "price": "19,500 Kyats"
      }, {
        "duration": "2 Months",
        "price": "36,000 Kyats"
      }, {
        "duration": "3 Months",
        "price": "57,000 Kyats"
      }],
      "Private Family Subscription": [{
        "duration": "1 Month",
        "price": "10,000 Kyats"
      }, {
        "duration": "2 Months",
        "price": "17,000 Kyats"
      }, {
        "duration": "3 Months",
        "price": "23,000 Kyats"
      }, {
        "duration": "6 Months",
        "price": "49,000 Kyats"
      }]
    },
    "Apple Music": {
      "Private": [{
        "duration": "1 Month(Android)",
        "price": "7,500 Kyats"
      }, {
        "duration": "3 Months(Android)",
        "price": "22,500 Kyats"
      }]
    },
    "Qobuz": {
      "Private": [{
        "duration": "1 Month",
        "price": "9,000 Kyats"
      }]
    },
    "Google Drive": {
      "OwnMail Invite Pro": [{
        "duration": "3 Months (+ Gemini Pro)",
        "price": "25,000 Kyats"
      }],
      "OwnMail Invite Plus": [{
        "duration": "3 Months (+ Gemini Plus)",
        "price": "Out Of Stock"
      },{
        "duration": "6 Months (+ Gemini Plus)",
        "price": "Out Of Stock"
      }],
      "Private Head": [{
        "duration": "3 Months (+ Gemini Pro)",
        "price": "Out Of Stock"
      }]
    },

    "iCloud": {
      "Share": [{
        "duration": "Gift Card — 1 Month (50GB)",
        "price": "Out of stock"
      }, {
        "duration": "Invite Email — 1 Month (100GB)",
        "price": "Out of stock"
      }],
      "Private": []
    },
    "Google One": {
      "OwnMail Invite Pro": [{
        "duration": "3 Months (+ Gemini Pro)",
        "price": "Out Of Stock"
      }],
      "OwnMail Invite Plus": [{
        "duration": "3 Months (+ Gemini Plus)",
        "price": "Out Of Stock"
      },{
        "duration": "6 Months (+ Gemini Plus)",
        "price": "Out Of Stock"
      }],
      "Private Head": [{
        "duration": "3 Months (+ Gemini Pro)",
        "price": "Out Of Stock"
      }]
    },
    "TeraBox": {
      "Sharing": [{
        "duration": "1 Year (2TB)",
        "price": "Out Of Stock"
      }]
    },
    "ChatGPT": {
      "Private OwnMail Go Subscription": [{
        "duration": "1 Months",
        "price": "35,000 Kyats"
      }],
      "Share Go Subscription": [{
        "duration": "1 Month",
        "price": "10,000 Kyats"
      }],
      "Private OwnMail Plus Subscription": [{
        "duration": "1 Month",
        "price": "122,000 Kyats"
      }]
    },
    "Gemini Pro": {
      "OwnMail Invite Pro": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      }],
      "OwnMail Invite Plus": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      },{
        "duration": "6 Months",
        "price": "Out Of Stock"
      }],
      "Head(Can Invite 5 Email)": [{
        "duration": "3 Months (+5 TB Storage)",
        "price": "Out Of Stock"
      }]
    },
    "Muse Ai": {
      "Private": [{
        "duration": "1 Billion Token",
        "price": "5,000 Kyats"
      },{
        "duration": "5 Billion Token",
        "price": "10,000 Kyats"
      },{
        "duration": "31 Billion Token",
        "price": "33,000 Kyats"
      }],
      "OwnMail": [{
        "duration": "Refill 1 Billion",
        "price": "5,000 Kyats"
      }]
    },
    "Grok": {
      "OwnMail Plus": [{
        "duration": " 1 Month",
        "price": "69,000 Kyats"
      }],
      "OwnMail Premium": [{
        "duration": " 1 Month",
        "price": "175,000 Kyats"
      }]
    },
  "Flow AI": {
      "OwnMail Invite Pro": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      }],
      "OwnMail Invite Plus": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      },{
        "duration": "6 Months",
        "price": "Out Of Stock"
      }],
      "Private Head": [{
        "duration": "4 Months",
       "price": "Out Of Stock"
      }]
},"NotebookLM": {
      "OwnMail Invite Pro": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      }],
      "OwnMail Invite Plus": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      },{
        "duration": "6 Months",
        "price": "Out Of Stock"
      }]
},
    "Claude": {
      "Global API 30Days": [{
        "duration": "10K Credits",
        "price": "6,000 Kyats"
      }, {
        "duration": "20K Credits",
        "price": "12,000 Kyats"
      }, {
        "duration": "30K Credits",
        "price": "18,000 Kyats"
      }]
    },
    "ChatGPT API": {
      "Global API 30Days": [{
        "duration": "10K Credits",
        "price": "6,000 Kyats"
      }, {
        "duration": "20K Credits",
        "price": "12,000 Kyats"
      }, {
        "duration": "30K Credits",
        "price": "18,000 Kyats"
      }]
    },
"Qwen": {
      "Global API 30Days": [{
        "duration": "10K Credits",
        "price": "6,000 Kyats"
      }, {
        "duration": "20K Credits",
        "price": "12,000 Kyats"
      }, {
        "duration": "30K Credits",
        "price": "18,000 Kyats"
      }]
    },
"DeepSeek": {
      "Global API 30Days": [{
        "duration": "10K Credits",
        "price": "6,000 Kyats"
      }, {
        "duration": "20K Credits",
        "price": "12,000 Kyats"
      }, {
        "duration": "30K Credits",
        "price": "18,000 Kyats"
      }]
    },
    "Zoom": {
      "Private": [{
        "duration": "1 Week",
        "price": "3,000 Kyats"
      }, {
        "duration": "2 Weeks",
        "price": "6,000 Kyats"
      }, {
        "duration": "25~28 Days",
        "price": "10,000 Kyats"
      }]
    },
    "YouTube Premium": {
      "Private": [{
        "duration": "3 Months",
        "price": "25,000 Kyats"
      }]
    },
     "YouTube Music": {
      "Private": [{
        "duration": "3 Months",
        "price": "25,000 Kyats"
      }]
    },
     "Tidal Music": {
      "Private": [{
        "duration": "1 Month",
        "price": "9,000 Kyats"
      }] 
    },
    "Tinder": {
      "Tinder Plus Share": [{
        "duration": "6 Months",
        "price": "Out of stock"
      }]
    },
    "Telegram Premium": {
      "SmS Fee": [{
        "duration": "1 Week",
        "price": "8,000 Kyats"
      }],
      "Login": [{
        "duration": "1 Month",
        "price": "25,000 Kyats"
      }, {
        "duration": "1 Year",
        "price": "Out Of Stock"
      }],
      "Gift Plan": [{
        "duration": "3 Months",
        "price": "69,900 Kyats"
      }, {
        "duration": "6 Months",
        "price": "91,400 Kyats"
      }, {
        "duration": "12 Months",
        "price": "161,700 Kyats"
      }],
      "Link Plan": [{
        "duration": "3 Months",
        "price": "Out Of Stock"
      }, {
        "duration": "6 Months",
        "price": "Out Of Stock"
      }, {
        "duration": "12 Months",
        "price": "Out Of Stock"
      }]
    },
"Discord": {
  "Private Trial": [{
    "duration": "3 Months",
    "price": "29,500 Kyats"
  }],

  "Private Nitro": [{
    "duration": "1 Month",
    "price": "35,500 Kyats"
  }, {
    "duration": "12 Months",
    "price": "355,000 Kyats"
  }],

  "Private Basic": [{
    "duration": "1 Month",
    "price": "19,500 Kyats"
  }],

  "Sever Boost": [{
    "duration": "1 Month 14 Boost",
    "price": "36,000 Kyats"
  }, {
    "duration": "3 Months 14 Boost",
    "price": "78,000 Kyats"
  }]
},
    "Perplexity Ai": {
      "OwnMail Private": [{
        "duration": "1 Month",
        "price": "115,000 Kyats"
      }]
    },
    "BSTATION": {
      "Private": [{
        "duration": "1 Month",
        "price": "13,000 Kyats"
      }],
      "Share": [{
        "duration": "1 Month",
        "price": "5,000 Kyats"
      }, {
        "duration": "3 Months",
        "price": "14,500 Kyats"
      }, {
        "duration": "12 Months",
        "price": "30,000 Kyats"
      }],
    },
    "INSHOT": {
      "Share": [{
        "duration": "Lifetime",
        "price": "Out Of Stock"
      }]
    },
    "Duolingo Super": {
      "Individual Private": [{
        "duration": "1 Month",
        "price": "5,000 Kyats"
      }]
    },
    "SCRIBD": {
      "Private": [{
        "duration": "1 Months",
        "price": "6,000 Kyats"
      }]
    },
    "WPS Office": {
      "Share": [{
        "duration": "1 Month",
        "price": "6,000 Kyats"
      }, {
        "duration": "1 Year",
        "price": "Out Of Stock"
      }]
    },
"DouWan": {
  "Private": [{
    "duration": "1 Year",
    "price": "59,000 Kyats"
  }]
},

"Grammarly": {
  "Share": [{
    "duration": "1 Month",
    "price": "10,000 Kyats"
  }],
  "Private": [{
    "duration": "1 Month",
    "price": "20,000 Kyats"
  }]
},

"QuillBot": {
  "Share": [{
    "duration": "1 Month",
    "price": "10,000 Kyats"
  }],
  "Private": [{
    "duration": "1 Month",
    "price": "23,000 Kyats"
  }]
},
    "TradingView": {
      "Private Plus": [{
         "duration": "1 Month",
         "price": "Out Of Stock"
      }],
        "Private Premium": [{
        "duration": "1 Month",
        "price": "Out Of Stock"
      }]
    },
    "Smule": {
      "Private": [{
         "duration": "1 Week",
         "price": "4,000 Kyats"
      }]
    },
    "Minecraft": {
      "Java & Bedrock Standard Edition": [{
         "duration": "Windows",
         "price": "160,000 Kyats"
      }],
      "Java & Bedrock Deluxe Collection": [{
         "duration": "Windows",
         "price": "210,000 Kyats"
      }],
      "Java & Bedrock Ultimate Collection": [{
         "duration": "Windows",
         "price": "260,000 Kyats"
      }],
      "Java Standard Edition": [{
         "duration": "Mac & Linux",
         "price": "160,000 Kyats"
      }],
      "Java Deluxe Collection": [{
         "duration": "Mac & Linux",
         "price": "210,000 Kyats"
      }],
      "Java Ultimate Collection": [{
         "duration": "Mac & Linux",
         "price": "260,000 Kyats"
      }],
      "Minecraft Standard Edition": [{
         "duration": "X-Box",
         "price": "110,000 Kyats"
      }, {
        "duration": "PlayStation",
        "price": "110,000 Kyats"
      }],
      "Minecraft Deluxe Collection": [{
         "duration": "X-Box",
         "price": "160,000 Kyats"
      }, {
        "duration": "PlayStation",
        "price": "160,000 Kyats"
      }],
      "Minecraft Ultimate Collection": [{
         "duration": "X-Box",
         "price": "210,000 Kyats"
      }, {
        "duration": "PlayStation",
        "price": "210,000 Kyats"
      }]
    },
    "PaySafeCard": {
      "Account": [{
        "duration": "1 Account",
        "price": "3,000 Kyats"
      }]
    },
    "TikTok Official": {
      "Login method": [{
        "duration": "100 Coin",
        "price": "5,800 Kyats"
      }],
    "NoLoginBoost": [{
      "duration": "100 Coin",
      "price": "5,800 Kyats"
      }]
    },
    "TikTok Non Official": {
      "Views (NoDrop)": [{
        "duration": "10,000 Views",
        "price": "Out Of Stock"
      }, {
        "duration": "100,000 Views",
        "price": "Out Of Stock"
      }, {
        "duration": "1,000,000 Views",
        "price": "Out Of Stock"
      }],
      "Likes (NoDrop)": [{
        "duration": "1,000 Likes",
        "price": "Out Of Stock"
      }, {
        "duration": "10,000 Likes",
        "price": "Out Of Stock"
      }, {
        "duration": "100,000 Likes",
        "price": "Out Of Stock"
      }],
      "Package Plan": [{
        "duration": "100k Views + 10k Likes",
        "price": "Out Of Stock"
      }, {
        "duration": "1M Views + 100k Likes",
        "price": "Out Of Stock"
      }],
      "Livestream Views": [{
        "duration": "1,000 Views (15 min)",
        "price": "Out Of Stock"
      }, {
        "duration": "1,000 Views (30 min)",
        "price": "Out Of Stock"
      }, {
        "duration": "1,000 Views (60 min)",
        "price": "Out Of Stock"
      }, {
        "duration": "10,000 Views (15 min)",
        "price": "Out Of Stock"
      }],
      "Livestream Likes": [{
        "duration": "1,000 Likes",
        "price": "Out Of Stock"
      }, {
        "duration": "10,000 Likes",
        "price": "Out Of Stock"
      }, {
        "duration": "100,000 Likes",
        "price": "Out Of Stock"
      }],
      "Livestream Share": [{
        "duration": "1,000 Shares",
        "price": "Out Of Stock"
      }, {
        "duration": "10,000 Shares",
        "price": "Out Of Stock"
      }]
    },
    "Telegram Boosting": {
      "Post Views Cheapest": [{
        "duration": "100,000 Views",
        "price": "5,000 Kyats"
      }, {
        "duration": "1,000,000 Views",
        "price": "40,000 Kyats"
      }],
      "Post Views Normal": [{
        "duration": "1,000 Views",
        "price": "500 Kyats"
      }, {
        "duration": "10,000 Views",
        "price": "5,000 Kyats"
      }],
      "Positive Reactions": [{
        "duration": "1,000 Reactions",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 Reactions",
        "price": "9,000 Kyats"
      }],
      "Negative Reactions": [{
        "duration": "1,000 Reactions",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 Reactions",
        "price": "9,000 Kyats"
      }],
      "Custom Reactions": [{
        "duration": "1,000 Reactions",
        "price": "1,000 Kyats"
      }],
      "Members Normal": [{
        "duration": "1,000 Members",
        "price": "5,000 Kyats"
      }],
      "Members Premium": [{
        "duration": "1,000 Members",
        "price": "15,000 Kyats"
      }]
    },
    "YouTube Boosting": {
      "Livestream Views": [{
        "duration": "10,000 Views (15 min)",
        "price": "5,000 Kyats"
      }, {
        "duration": "10,000 Views (30 min)",
        "price": "10,000 Kyats"
      }],
      "Comment - Impression Type": [{
        "duration": "1,000 Comment (15 min)",
        "price": "13,500 Kyats"
      }],
      "Comment - Custom Type": [{
        "duration": "1 Comment",
        "price": "90 Kyats"
      }]
    },
    "Facebook Boosting": {
      "Video Views(Lifetime Refill)": [{
        "duration": "1,000 Views",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 Views",
        "price": "4,500 Kyats"
      }, {
        "duration": "100,000 Views",
        "price": "40,000 Kyats"
      }, {
        "duration": "1,000,000 Views",
        "price": "390,000 Kyats"
      }],
      "Post Like(30Days Refill)": [{
        "duration": "1,000 Likes",
        "price": "4,500 Kyats"
      }, {
        "duration": "10,000 Likes",
        "price": "45,000 Kyats"
      }, {
        "duration": "100,000 Likes",
        "price": "430,000 Kyats"
      }],
      "Post Like(1Year Refill)": [{
        "duration": "1,000 Likes",
        "price": "5,500 Kyats"
      }, {
        "duration": "10,000 Likes",
        "price": "55,000 Kyats"
      }, {
        "duration": "100,000 Likes",
        "price": "530,000 Kyats"
      }],
      "Post Like(Lifetime Refill)": [{
        "duration": "1,000 Likes",
        "price": "6,500 Kyats"
      }, {
        "duration": "10,000 Likes",
        "price": "65,000 Kyats"
      }, {
        "duration": "100,000 Likes",
        "price": "630,000 Kyats"
      }],
      "Profile Followers(Lifetime Refill)": [{
        "duration": "1,000 Followers",
        "price": "10,000 Kyats"
      }, {
        "duration": "10,000 Followers",
        "price": "100,000 Kyats"
      }],
      "Page follower(No Drop 2Year Warranty)": [{
        "duration": "1,000 Followers",
        "price": "15,000 Kyats"
      }, {
        "duration": "10,000 Followers",
        "price": "150,000 Kyats"
      }],
      "Follower(Page&Profile)(30Days Refill)": [{
        "duration": "1,000 followers",
        "price": "3,000 Kyats"
      }, {
        "duration": "10,000 followers",
        "price": "30,000 Kyats"
      }],
      "Live Stream Views": [{
        "duration": "1,000 Views",
        "price": "10,000 Kyats"
      }]
    },
    "Instagram Boosting": {
      "Video Views & Reels(SLOW)": [{
        "duration": "1,000 Views",
        "price": "400 Kyats"
      }, {
        "duration": "10,000 Views",
        "price": "900 Kyats"
      }, {
        "duration": "100,000 Views",
        "price": "1,800 Kyats"
      }, {
        "duration": "1,000,000 Views",
        "price": "13,000 Kyats"
      }],
      "Video Views & Reels(FAST)": [{
        "duration": "1,000 Views",
        "price": "500 Kyats"
      }, {
        "duration": "10,000 Views",
        "price": "1,000 Kyats"
      }, {
        "duration": "100,000 Views",
        "price": "2,700 Kyats"
      }, {
        "duration": "1,000,000 Views",
        "price": "20,000 Kyats"
      }],
      "Likes(FAST & 30DAYS REFILL)": [{
        "duration": "1,000 Likes",
        "price": "1,500 Kyats"
      }, {
        "duration": "10,000 Likes",
        "price": "15,000 Kyats"
      }, {
        "duration": "100,000 Likes",
        "price": "140,000 Kyats"
      }],
      "Likes(SUPER FAST & LIFETIME)": [{
        "duration": "1,000 Likes",
        "price": "2,200 Kyats"
      }, {
        "duration": "10,000 Likes",
        "price": "22,000 Kyats"
      }, {
        "duration": "100,000 Likes",
        "price": "210,000 Kyats"
      }],
      "Share(Slow but Cheapest)": [{
        "duration": "1,000 Shares",
        "price": "500 Kyats"
      }, {
        "duration": "10,000 Shares",
        "price": "1,500 Kyats"
      }, {
        "duration": "100,000 Shares",
        "price": "12,000 Kyats"
      }],
      "Share(FAST)": [{
        "duration": "1,000 Shares",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 Shares",
        "price": "2,000 Kyats"
      }, {
        "duration": "100,000 Shares",
        "price": "8,000 Kyats"
      }],
      "Save(FAST)": [{
        "duration": "1,000 Saves",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 Saves",
        "price": "7,500 Kyats"
      }, {
        "duration": "100,000 Saves",
        "price": "72,000 Kyats"
      }],
      "Reach+Impression(Normal Speed)": [{
        "duration": "1,000 RI",
        "price": "1,000 Kyats"
      }, {
        "duration": "10,000 RI",
        "price": "8,000 Kyats"
      }, {
        "duration": "100,000 RI",
        "price": "78,000Kyats"
      }],
      "Followers(SLOW)": [{
        "duration": "1,000(30Days Refill)",
        "price": "8,000 Kyats"
      }, {
        "duration": "1,000(1Year Refill)",
        "price": "11,000 Kyats"
      }, {
        "duration": "1,000(Lifetime Refill)",
        "price": "13,500 Kyats"
      }],
      "Followers(FAST)": [{
        "duration": "1,000(30Days Refill)",
        "price": "11,000 Kyats"
      }, {
        "duration": "1,000(1Year Refill)",
        "price": "13,000 Kyats"
      }]
    },
    "Custom Website Service": {
      "Base Service": [{
        "duration": "Fully functional website",
        "price": "100,000 Kyats"
      }],
      "Normal Plan": [{
        "duration": "Custom Design & Fully Functional",
        "price": "150,000 Kyats"
      }]
    },
"Domain": {
  "My.ID/my.id": [{
    "duration": "1 Year",
    "price": "30,000 Kyats"
  }],

  "Global Domain": [{
    "duration": "1 Year (.com)",
    "price": "Out Of Stock"
  }, {
    "duration": "1 Year (.xyz)",
    "price": "Out Of Stock"
  }, {
    "duration": "1 Year (.net)",
    "price": "Out Of Stock"
  }, {
    "duration": "1 Year (.org)",
    "price": "Out Of Stock"
  }, {
    "duration": "1 Year (.link)",
    "price": "Out Of Stock"
  }]
},
    "LightRoom": {
      "Share": [{
        "duration": "6 Months",
        "price": "30,000 Kyats"
      }],
      "App&Web Private": [{
        "duration": "4 Months",
        "price": "Out Of Stock"
      }]
    },
    "Photoshop": {
      "Web Private": [{
        "duration": "12 Months",
        "price": "Out Of Stock"
      }],
      "App&Web Private": [{
        "duration": "4 Months",
        "price": "40,000 Kyats"
      }]
    },
    "Adobe Creative Cloud": {
      "Private": [{
        "duration": "4 Months",
        "price": "40,000 Kyats"
      }]
    },
    "Adobe Premiere Pro": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Illustrator": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe After Effects": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Acrobat Pro": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe InDesign": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Audition": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Animate": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Dreamweaver": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Fresco": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Media Encoder": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Character Animator": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
    "Adobe Firefly": { "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }] },
   "Adobe Bridge": {
  "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }]
},
"Adobe Express": {
  "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }]
},
"Adobe Capture": {
  "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }]
},
"Adobe Aero": {
  "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }]
},
"Adobe Fonts": {
  "Private": [{ "duration": "4 Months", "price": "40,000 Kyats" }]
},

    "HMA VPN": {
      "Private": [{
        "duration": "1 Month",
        "price": "8,000 Kyats"
      }],
      "Share": [{
        "duration": "Phone (1 Month)",
        "price": "1,000 Kyats"
      }, {
        "duration": "WindowsPC / Laptop(1 Month)",
        "price": "2,000 Kyats"
      }]
    },
    "Crunchyroll": {
      "Share": [{
        "duration": "2 Months",
        "price": "10,000 Kyats"
      }, {
        "duration": "4 Months",
        "price": "20,000 Kyats"
      }, {
        "duration": "6 Months",
        "price": "28,000 Kyats"
      }, {
        "duration": "12 Months",
        "price": "55,000 Kyats"
      }]
    },
    "Telegram Star": {
      "Stars": [{
        "duration": "50 Stars",
        "price": "4,400 Kyats"
      }, {
        "duration": "100 Stars",
        "price": "8,800 Kyats"
      }]
    },
    "Google Play Gift Card": {
      "Select Region": []
    },
    "Apple Gift Card": {
      "Select Region": []
    },
    // STEAM REGIONS
    "Steam Gift Card": {
      "Select Region": []
    },
    "Steam United States": {
      "United States (USD)": [{
        "duration": "$5",
        "price": "28,950 Kyats"
      }, {
        "duration": "$10",
        "price": "57,500 Kyats"
      }, {
        "duration": "$20",
        "price": "107,500 Kyats"
      }, {
        "duration": "$30",
        "price": "155,000 Kyats"
      }, {
        "duration": "$50",
        "price": "260,000 Kyats"
      }, {
        "duration": "$75",
        "price": "387,500 Kyats"
      }, {
        "duration": "$100",
        "price": "520,000 Kyats"
      }]
    },
    "Steam Turkey": {
      "Turkey (TRY)": [{
        "duration": "50 TL",
        "price": "30,300 Kyats"
      }, {
        "duration": "500 TL",
        "price": "250,000 Kyats"
      }, {
        "duration": "1000 TL",
        "price": "499,950 Kyats"
      }]
    },
    "Steam Argentina": {
      "Argentina (USD)": [{
        "duration": "10 USD",
        "price": "54,700 Kyats"
      }, {
        "duration": "20 USD",
        "price": "105,000 Kyats"
      }, {
        "duration": "30 USD",
        "price": "157,500 Kyats"
      }, {
        "duration": "50 USD",
        "price": "262,600 Kyats"
      }, {
        "duration": "75 USD",
        "price": "375,000 Kyats"
      }]
    },
    "Steam Thailand": {
      "Thailand (THB)": [{
        "duration": "50 THB",
        "price": "13,500 Kyats"
      }, {
        "duration": "75 THB",
        "price": "18,000 Kyats"
      }, {
        "duration": "200 THB",
        "price": "32,000 Kyats"
      }, {
        "duration": "250 THB",
        "price": "40,000 Kyats"
      }]
    },
    "Steam India": {
      "India (INR)": [{
        "duration": "99 INR",
        "price": "6,650 Kyats"
      }, {
        "duration": "150 INR",
        "price": "8,850 Kyats"
      }, {
        "duration": "175 INR",
        "price": "10,150 Kyats"
      }, {
        "duration": "250 INR",
        "price": "14,700 Kyats"
      }, {
        "duration": "500 INR",
        "price": "29,450 Kyats"
      }, {
        "duration": "750 INR",
        "price": "48,900 Kyats"
      }, {
        "duration": "1000 INR",
        "price": "59,200 Kyats"
      }, {
        "duration": "2000 INR",
        "price": "127,550 Kyats"
      }]
    },
    "Steam Brazil": {
      "Brazil (BRL)": [{
        "duration": "27 BRL",
        "price": "25,650 Kyats"
      }, {
        "duration": "55 BRL",
        "price": "52,100 Kyats"
      }, {
        "duration": "110 BRL",
        "price": "103,700 Kyats"
      }, {
        "duration": "165 BRL",
        "price": "156,350 Kyats"
      }, {
        "duration": "275 BRL",
        "price": "260,600 Kyats"
      }]
    },
    "Steam Europe": {
      "Europe (EUR)": [{
        "duration": "5 EUR",
        "price": "30,500 Kyats"
      }, {
        "duration": "10 EUR",
        "price": "57,550 Kyats"
      }, {
        "duration": "20 EUR",
        "price": "112,850 Kyats"
      }, {
        "duration": "25 EUR",
        "price": "148,900 Kyats"
      }, {
        "duration": "30 EUR",
        "price": "168,700 Kyats"
      }, {
        "duration": "35 EUR",
        "price": "208,550 Kyats"
      }]
    },
    "Steam Philippines": {
      "Philippines (PHP)": [{
        "duration": "800 PHP",
        "price": "69,500 Kyats"
      }, {
        "duration": "1,000 PHP",
        "price": "86,875 Kyats"
      }, {
        "duration": "2,200 PHP",
        "price": "199,950 Kyats"
      }]
    },
    "Steam Indonesia": {
      "Indonesia (IDR)": [{
        "duration": "250,000 IDR",
        "price": "78,200 Kyats"
      }, {
        "duration": "400,000 IDR",
        "price": "124,350 Kyats"
      }, {
        "duration": "600,000 IDR",
        "price": "185,700 Kyats"
      }]
    },
    "Steam Singapore": {
      "Singapore (SGD)": [{
        "duration": "5 SGD",
        "price": "19,800 Kyats"
      }, {
        "duration": "10 SGD",
        "price": "39,500 Kyats"
      }, {
        "duration": "20 SGD",
        "price": "79,000 Kyats"
      }, {
        "duration": "30 SGD",
        "price": "138,800 Kyats"
      }, {
        "duration": "50 SGD",
        "price": "198,000 Kyats"
      }]
    },
    "Steam Malaysia": {
      "Malaysia (MYR)": [{
        "duration": "50 MYR",
        "price": "63,500 Kyats"
      }, {
        "duration": "100 MYR",
        "price": "126,800 Kyats"
      }, {
        "duration": "200 MYR",
        "price": "252,500 Kyats"
      }]
    },
    "Steam Vietnam": {
      "Vietnam (VND)": [{
        "duration": "75,000 VND",
        "price": "14,600 Kyats"
      }, {
        "duration": "100,000 VND",
        "price": "19,400 Kyats"
      }, {
        "duration": "120,000 VND",
        "price": "23,300 Kyats"
      }, {
        "duration": "200,000 VND",
        "price": "40,250 Kyats"
      }, {
        "duration": "500,000 VND",
        "price": "97,200 Kyats"
      }]
    },
    "Steam United Kingdom": {
      "United Kingdom (GBP)": [{
        "duration": "5 GBP",
        "price": "37,850 Kyats"
      }, {
        "duration": "10 GBP",
        "price": "75,350 Kyats"
      }, {
        "duration": "20 GBP",
        "price": "150,150 Kyats"
      }, {
        "duration": "25 GBP",
        "price": "187,850 Kyats"
      }]
    },
    "Steam Hong Kong": {
      "Hong Kong (HKD)": [{
        "duration": "40 HKD",
        "price": "26,200 Kyats"
      }, {
        "duration": "50 HKD",
        "price": "32,750 Kyats"
      }, {
        "duration": "80 HKD",
        "price": "52,400 Kyats"
      }, {
        "duration": "100 HKD",
        "price": "65,500 Kyats"
      }, {
        "duration": "200 HKD",
        "price": "130,950 Kyats"
      }, {
        "duration": "300 HKD",
        "price": "196,450 Kyats"
      }]
    },
    "Steam Taiwan": {
      "Taiwan (TWD)": [{
        "duration": "100 TWD",
        "price": "16,150 Kyats"
      }, {
        "duration": "150 TWD",
        "price": "24,450 Kyats"
      }, {
        "duration": "200 TWD",
        "price": "32,200 Kyats"
      }, {
        "duration": "300 TWD",
        "price": "49,000 Kyats"
      }, {
        "duration": "400 TWD",
        "price": "65,250 Kyats"
      }, {
        "duration": "800 TWD",
        "price": "129,700 Kyats"
      }, {
        "duration": "1000 TWD",
        "price": "161,000 Kyats"
      }]
    },
"Apple United States": {
  "United States (USD)": [{
        "duration": "$2",
        "price": "12,000 Kyats"
      }, {
        "duration": "$5",
        "price": "30,000 Kyats"
      }, {
        "duration": "$10",
        "price": "60,000 Kyats"
      }]
},
"Apple Japan": {
  "Japan Region (JPY)": [
    {
      "duration": "500 JPY",
      "price": "17,500 Kyats"
    },
    {
      "duration": "1,000 JPY",
      "price": "34,500 Kyats"
    },
    {
      "duration": "5,000 JPY",
      "price": "173,000 Kyats"
    }
  ]
},
"Apple DenMark": {
  "DenMark Region (DKK)": [{
    "duration": "20 DKK",
    "price": "16,150 Kyats"
  }, {
    "duration": "50 DKK",
    "price": "40,400 Kyats"
  }, {
    "duration": "500 DKK",
    "price": "404,000 Kyats"
  }]
},
"Apple Norway": {
  "Norway Region (NOK)": [{
    "duration": "20 NOK",
    "price": "11,150 Kyats"
  }, {
    "duration": "50 NOK",
    "price": "27,950 Kyats"
  }, {
    "duration": "500 NOK",
    "price": "279,500 Kyats"
  }]
},
"Apple Sweden": {
  "Sweden Region (SEK)": [{
    "duration": "20 SEK",
    "price": "10,900 Kyats"
  }, {
    "duration": "25 SEK",
    "price": "13,600 Kyats"
  }, {
    "duration": "30 SEK",
    "price": "16,300 Kyats"
  }, {
    "duration": "40 SEK",
    "price": "21,700 Kyats"
  }, {
    "duration": "50 SEK",
    "price": "27,200 Kyats"
  }, {
    "duration": "100 SEK",
    "price": "54,400 Kyats"
  }, {
    "duration": "150 SEK",
    "price": "81,600 Kyats"
  }, {
    "duration": "200 SEK",
    "price": "108,800 Kyats"
  }, {
    "duration": "250 SEK",
    "price": "136,000 Kyats"
  }, {
    "duration": "300 SEK",
    "price": "162,900 Kyats"
  }, {
    "duration": "400 SEK",
    "price": "217,200 Kyats"
  }, {
    "duration": "500 SEK",
    "price": "272,000 Kyats"
  }, {
    "duration": "750 SEK",
    "price": "406,900 Kyats"
  }, {
    "duration": "1000 SEK",
    "price": "544,000 Kyats"
  }]
},

"Apple Poland": {
  "Poland Region (PLN)": [{
    "duration": "20 PLN",
    "price": "29,400 Kyats"
  }, {
    "duration": "25 PLN",
    "price": "36,900 Kyats"
  }, {
    "duration": "50 PLN",
    "price": "73,900 Kyats"
  }, {
    "duration": "100 PLN",
    "price": "147,400 Kyats"
  }, {
    "duration": "150 PLN",
    "price": "221,500 Kyats"
  }, {
    "duration": "200 PLN",
    "price": "295,300 Kyats"
  }]
},

"Apple China": {
  "China Region (CNY)": [{
    "duration": "20 CNY",
    "price": "15,700 Kyats"
  }, {
    "duration": "30 CNY",
    "price": "23,500 Kyats"
  }, {
    "duration": "50 CNY",
    "price": "39,200 Kyats"
  }, {
    "duration": "68 CNY",
    "price": "53,300 Kyats"
  }, {
    "duration": "100 CNY",
    "price": "78,500 Kyats"
  }, {
    "duration": "200 CNY",
    "price": "156,900 Kyats"
  }, {
    "duration": "300 CNY",
    "price": "226,300 Kyats"
  }, {
    "duration": "500 CNY",
    "price": "392,200 Kyats"
  }, {
    "duration": "1000 CNY",
    "price": "782,700 Kyats"
  }]
},

"Apple Brazil": {
  "Brazil Region (BRL)": [{
    "duration": "20 BRL",
    "price": "21,000 Kyats"
  }, {
    "duration": "30 BRL",
    "price": "31,500 Kyats"
  }, {
    "duration": "40 BRL",
    "price": "42,000 Kyats"
  }, {
    "duration": "50 BRL",
    "price": "52,400 Kyats"
  }, {
    "duration": "75 BRL",
    "price": "78,600 Kyats"
  }, {
    "duration": "100 BRL",
    "price": "104,800 Kyats"
  }, {
    "duration": "150 BRL",
    "price": "155,800 Kyats"
  }, {
    "duration": "200 BRL",
    "price": "207,700 Kyats"
  }]
},

"Apple India": {
  "India Region (INR)": [{
    "duration": "100 INR",
    "price": "6,400 Kyats"
  }, {
    "duration": "200 INR",
    "price": "12,800 Kyats"
  }, {
    "duration": "250 INR",
    "price": "15,900 Kyats"
  }, {
    "duration": "500 INR",
    "price": "31,700 Kyats"
  }, {
    "duration": "1000 INR",
    "price": "63,400 Kyats"
  }, {
    "duration": "1500 INR",
    "price": "95,700 Kyats"
  }, {
    "duration": "2000 INR",
    "price": "126,800 Kyats"
  }, {
    "duration": "2500 INR",
    "price": "158,400 Kyats"
  }, {
    "duration": "3000 INR",
    "price": "191,500 Kyats"
  }, {
    "duration": "4000 INR",
    "price": "255,300 Kyats"
  }, {
    "duration": "5000 INR",
    "price": "316,900 Kyats"
  }, {
    "duration": "7500 INR",
    "price": "419,000 Kyats"
  }, {
    "duration": "10000 INR",
    "price": "633,700 Kyats"
  }]
},
"Apple UAE": {
  "Custom Amount": []
},

"Apple Canada": {
  "Custom Amount": []
},

"Apple UK": {
  "Custom Amount": []
},

"Apple Switzerland": {
  "Custom Amount": []
},

"Apple Australia": {
  "Custom Amount": []
},
    // GOOGLE PLAY
    "Google Play Japan": {
      "Japan Region (¥)": [{
        "duration": "¥500",
        "price": "17,500 Kyats"
      }, {
        "duration": "¥1,000",
        "price": "35,000 Kyats"
      }, {
        "duration": "¥1,500",
        "price": "52,500 Kyats"
      }]
    },
    "Google Play US": {
      "US Region ($)": [{
        "duration": "$5",
        "price": "25,000 Kyats"
      }, {
        "duration": "$10",
        "price": "50,000 Kyats"
      }, {
        "duration": "$50",
        "price": "250,000 Kyats"
      }, {
        "duration": "$100",
        "price": "500,000 Kyats"
      }]
    },
    "Google Play UK": {
      "UK Region (£)": [{
        "duration": "£5",
        "price": "32,500 Kyats"
      }, {
        "duration": "£10",
        "price": "65,000 Kyats"
      }, {
        "duration": "£50",
        "price": "325,000 Kyats"
      }, {
        "duration": "£100",
        "price": "650,000 Kyats"
      }, {
        "duration": "£500",
        "price": "3,250,000 Kyats"
      }]
    },
    "Google Play Turkey": {
      "Turkey Region (TL)": [{
        "duration": "25 TL",
        "price": "3,150 Kyats"
      }, {
        "duration": "50 TL",
        "price": "6,300 Kyats"
      }, {
        "duration": "75 TL",
        "price": "9,450 Kyats"
      }, {
        "duration": "100 TL",
        "price": "12,600 Kyats"
      }]
    },
    "Google Play Indonesia": {
      "Indonesia Region (IDR)": [{
        "duration": "5,000 IDR",
        "price": "1,450 Kyats"
      }, {
        "duration": "10,000 IDR",
        "price": "2,900 Kyats"
      }, {
        "duration": "100,000 IDR",
        "price": "29,000 Kyats"
      }]
    },
    "Google Play Brazil": {
      "Brazil Region (BRL)": [{
        "duration": "15 BRL",
        "price": "14,500 Kyats"
      }, {
        "duration": "20 BRL",
        "price": "19,333 Kyats"
      }, {
        "duration": "25 BRL",
        "price": "24,167 Kyats"
      }, {
        "duration": "30 BRL",
        "price": "29,000 Kyats"
      }, {
        "duration": "40 BRL",
        "price": "38,667 Kyats"
      }, {
        "duration": "50 BRL",
        "price": "48,333 Kyats"
      }, {
        "duration": "75 BRL",
        "price": "72,500 Kyats"
      }, {
        "duration": "150 BRL",
        "price": "145,000 Kyats"
      }, {
        "duration": "250 BRL",
        "price": "241,667 Kyats"
      }, {
        "duration": "300 BRL",
        "price": "290,000 Kyats"
      }]
    },
    "Google Play South Korea": {
      "Korea Region (₩)": [{
        "duration": "5,000 ₩",
        "price": "18,500 Kyats"
      }, {
        "duration": "10,000 ₩",
        "price": "37,000 Kyats"
      }, {
        "duration": "30,000 ₩",
        "price": "111,000 Kyats"
      }]
    },
    "Google Play India": {
      "India Region (₹)": [{
        "duration": "10 ₹",
        "price": "800 Kyats"
      }, {
        "duration": "25 ₹",
        "price": "1,725 Kyats"
      }, {
        "duration": "30 ₹",
        "price": "2,010 Kyats"
      }, {
        "duration": "50 ₹",
        "price": "2,935 Kyats"
      }, {
        "duration": "100 ₹",
        "price": "5,875 Kyats"
      }, {
        "duration": "300 ₹",
        "price": "17,625 Kyats"
      }, {
        "duration": "500 ₹",
        "price": "29,375 Kyats"
      }, {
        "duration": "1000 ₹",
        "price": "58,750 Kyats"
      }]
    },
    "Google Play Australia": {
      "Australia Region (A$)": [{
        "duration": "$5",
        "price": "30,000 Kyats"
      }, {
        "duration": "$10",
        "price": "60,000 Kyats"
      }, {
        "duration": "$50",
        "price": "300,000 Kyats"
      }, {
        "duration": "$100",
        "price": "600,000 Kyats"
      }]
    },
    "Google Play Germany": {
      "Germany Region (€)": [{
        "duration": "€5",
        "price": "30,000 Kyats"
      }, {
        "duration": "€10",
        "price": "60,000 Kyats"
      }, {
        "duration": "€50",
        "price": "300,000 Kyats"
      }, {
        "duration": "€100",
        "price": "600,000 Kyats"
      }]
    },
    "Google Play France": {
      "France Region (€)": [{
        "duration": "€5",
        "price": "30,000 Kyats"
      }, {
        "duration": "€10",
        "price": "60,000 Kyats"
      }, {
        "duration": "€50",
        "price": "300,000 Kyats"
      }, {
        "duration": "€100",
        "price": "600,000 Kyats"
      }]
    },
    "Google Play Italy": {
      "Italy Region (€)": [{
        "duration": "€5",
        "price": "30,000 Kyats"
      }, {
        "duration": "€10",
        "price": "60,000 Kyats"
      }, {
        "duration": "€50",
        "price": "300,000 Kyats"
      }, {
        "duration": "€100",
        "price": "600,000 Kyats"
      }]
    },
    "Google Play Switzerland": {
      "Switzerland Region (CHF)": [{
        "duration": "5 CHF",
        "price": "32,500 Kyats"
      }, {
        "duration": "10 CHF",
        "price": "65,000 Kyats"
      }, {
        "duration": "50 CHF",
        "price": "325,000 Kyats"
      }, {
        "duration": "100 CHF",
        "price": "650,000 Kyats"
      }]
    },
    "Google Play Canada": {
      "Canada Region (C$)": [{
        "duration": "$10",
        "price": "49,300 Kyats"
      }, {
        "duration": "$20",
        "price": "80,000 Kyats"
      }, {
        "duration": "$30",
        "price": "118,850 Kyats"
      }, {
        "duration": "$75",
        "price": "297,150 Kyats"
      }, {
        "duration": "$100",
        "price": "396,200 Kyats"
      }]
    },
    "Google Play Poland": {
      "Poland Region (PLN)": [{
        "duration": "20 PLN",
        "price": "29,500 Kyats"
      }, {
        "duration": "30 PLN",
        "price": "36,650 Kyats"
      }, {
        "duration": "50 PLN",
        "price": "73,400 Kyats"
      }, {
        "duration": "75 PLN",
        "price": "100,400 Kyats"
      }, {
        "duration": "150 PLN",
        "price": "220,000 Kyats"
      }]
    },
    "Google Play UAE": {
      "UAE Region (AED)": []
    }
  };
  const deviceSupport = {
    "CapCut": ["android", "ios", "pc"],
    "AlightMotion": ["android", "ios"],
    "Wink": ["android", "ios"],
    "Meitu": ["android", "ios"],
    "PicsArt": ["android", "ios", "pc"],
    "Canva": ["android", "ios", "pc"],
    "VSCO": ["android", "ios"],
    "PhotoRoom": ["android", "ios"],
    "Remini": ["android", "ios"],
    "NordVpn": ["android", "ios", "pc"],
    "Express Vpn": ["android", "ios", "pc"],
    "Surfshark Vpn": ["android", "ios", "pc"],
    "Windows License": ["pc"],
    "Microsoft 365": ["pc", "android", "ios"],
    "Netflix": ["android", "ios", "pc", "tv"],
    "Roblox": ["android", "ios", "pc", "tv"],
    "Disney+": ["android", "ios", "pc", "tv"],
    "HBO Max": ["android", "ios", "pc", "tv"],
    "Prime Video": ["android", "ios", "pc", "tv"],
    "Spotify": ["android", "ios", "pc"],
    "Apple Music": ["android", "pc"],
    "Qobuz": ["android", "ios", "pc"],
    "Google Drive": ["android", "ios", "pc"],
    "iCloud": ["ios", "pc"],
    "Google One": ["android", "ios", "pc"],
    "TeraBox": ["android", "ios", "pc"],
    "ChatGPT": ["android", "ios", "pc"],
    "Grok": ["android", "ios", "pc"],
    "Gemini Pro": ["android", "ios", "pc"],
    "Muse Ai": ["android", "ios", "pc"],
    "Claude": ["pc"],
    "DeepSeek": ["pc"],
    "Qwen": ["pc"],
    "ChatGPT API": ["pc"],
    "Flow AI": ["android", "ios", "pc"],
    "NotebookLM": ["android", "ios", "pc"],
    "Zoom": ["pc", "android", "ios"],
    "YouTube Premium": ["pc", "android", "ios", "tv"],
    "YouTube Music": ["pc", "android", "ios", "tv"],
    "Tidal Music": ["pc", "android", "ios"],
    "Tinder": ["android", "ios"],
    "Telegram Premium": ["android", "ios", "pc"],
    "Discord": ["android", "ios", "pc"],
    "Perplexity Ai": ["android", "ios", "pc"],
    "BSTATION": ["android", "ios", "pc", "tv"],
    "INSHOT": ["android"],
    "Duolingo Super": ["android", "ios", "pc"],
    "SCRIBD": ["android", "ios", "pc"],
    "WPS Office": ["android", "ios", "pc"],
    "DouWan": ["android", "ios", "pc"],
    "Grammarly": ["android", "ios", "pc"],
    "QuillBot": ["android", "ios", "pc"],
    "TradingView": ["android", "ios", "pc"],
    "Smule": ["android", "ios", "pc"],
    "PaySafeCard": [],
    "TikTok Official": ["android", "ios", "pc"],
    "TikTok Non Official": ["android", "ios", "pc"],
    "Telegram Boosting": ["android", "ios", "pc"],
    "YouTube Boosting": ["android", "ios", "pc"],
    "Facebook Boosting": ["android", "ios", "pc"],
    "Instagram Boosting": ["android", "ios", "pc"],
    "Custom Website Service": ["pc"],
    "LightRoom": ["android", "ios", "pc"],
    "Photoshop": ["pc"],
    "Adobe Creative Cloud": ["pc", "android", "ios"],
    "Adobe Premiere Pro": ["pc"],
    "Adobe Illustrator": ["pc", "ios"],
    "Adobe After Effects": ["pc"],
    "Adobe Acrobat Pro": ["pc", "android", "ios"],
    "Adobe InDesign": ["pc"],
    "Adobe Audition": ["pc"],
    "Adobe Animate": ["pc"],
    "Adobe Dreamweaver": ["pc"],
    "Adobe Fresco": ["ios", "pc"],
    "Adobe Media Encoder": ["pc"],
    "Adobe Character Animator": ["pc"],
    "Adobe Firefly": ["pc", "android", "ios"],
    "Adobe Bridge": ["pc"],
"Adobe Express": ["android", "ios", "pc"],
"Adobe Capture": ["android", "ios"],
"Adobe Aero": ["ios", "pc"],
"Adobe Fonts": ["pc", "android", "ios"],
    "HMA VPN": ["pc", "android"],
    "Crunchyroll": ["android", "ios", "pc"],
    "Telegram Star": ["android", "ios", "pc"],
    "Google Play Gift Card": [],
    // GOOGLE PLAY REGIONS (EMPTY = NO ICONS)
    "Google Play Turkey": [],
    "Google Play Indonesia": [],
    "Google Play Brazil": [],
    "Google Play South Korea": [],
    "Google Play India": [],
    "Google Play Australia": [],
    "Google Play Germany": [],
    "Google Play France": [],
    "Google Play Italy": [],
    "Google Play Switzerland": [],
    "Google Play Canada": [],
    "Google Play UAE": [],
    "Google Play Poland": [],
    "Google Play Japan": [],
    "Google Play US": [],
    "Google Play UK": [],
    // STEAM REGIONS (EMPTY = NO ICONS)
    "Steam Gift Card": [],
    "Steam United States": [],
    "Steam Turkey": [],
    "Steam Argentina": [],
    "Steam Hong Kong": [],
    "Steam India": [],
    "Steam Brazil": [],
    "Steam Europe": [],
    "Steam Thailand": [],
    "Steam Indonesia": [],
    "Steam Philippines": [],
    "Steam Malaysia": [],
    "Steam Singapore": [],
    "Steam United Kingdom": [],
    "Steam Taiwan": [],
    "Steam Vietnam": []
  };

  const deviceIconMap = {
    "android": '<i class="fa-brands fa-android"></i>',
    "ios": '<i class="fa-brands fa-apple"></i>',
    "pc": '<i class="fa-solid fa-desktop"></i>',
    "tv": '<i class="fa-solid fa-tv"></i>'
  };

  /* =========================
    ADOBE GROUP (shared notes)
    ========================= */
const adobeGroup = [
  "Photoshop",
  "LightRoom",
  "Adobe Creative Cloud",
  "Adobe Premiere Pro",
  "Adobe Illustrator",
  "Adobe After Effects",
  "Adobe Acrobat Pro",
  "Adobe InDesign",
  "Adobe Audition",
  "Adobe Animate",
  "Adobe Dreamweaver",
  "Adobe Fresco",
  "Adobe Media Encoder",
  "Adobe Character Animator",
  "Adobe Firefly"
];
  
  /* =========================
      STATE
      ========================= */
  let cart = [];
  let lastScroll = 0;
  let lastRegionalScroll = 0;
  let lastViewBeforeCheckout = 'home';
  let productCards = [];

  /* =========================
      UTILITY FUNCTIONS
      ========================= */
  const escapeHTML = s => String(s).replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[m]);

  const parseKyats = t => {
    const m = (t || "").replace(/,/g, "").replace(/Ks/g, "").replace(/≈/g, "").trim().match(/(\d+(\.\d+)?)/);
    return m ? Number(m[1]) : null;
  };
// =========================
// DOMAIN CHECK (.my.id)
// =========================
async function checkMyIdAvailability(name) {
  const clean = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "");

  if (!clean) return { status: "invalid" };

  const domain = clean + ".my.id";

  try {
    const res = await fetch("https://rdap.org/domain/" + domain);

    if (res.status === 404) return { status: "available", domain };
    if (res.ok) return { status: "taken", domain };

    return { status: "unknown", domain };
  } catch (e) {
    return { status: "error", domain };
  }
}
// =========================
// GLOBAL DOMAIN CHECK
// =========================
async function checkGlobalDomainAvailability(name, extension) {
  const clean = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "");

  const allowedExtensions = [
    ".com",
    ".xyz",
    ".net",
    ".org",
    ".link"
  ];

  if (!clean || !allowedExtensions.includes(extension)) {
    return {
      status: "invalid"
    };
  }

  const domain = clean + extension;

  try {
    const res = await fetch(
      "https://rdap.org/domain/" + domain
    );

    if (res.status === 404) {
      return {
        status: "available",
        domain
      };
    }

    if (res.ok) {
      return {
        status: "taken",
        domain
      };
    }

    return {
      status: "unknown",
      domain
    };
  } catch (e) {
    return {
      status: "error",
      domain
    };
  }
}
  const formatKyats = n => (n || 0).toLocaleString("en-US") + " Kyats";
  // ===============================
  // TOTAL UNITS HELPER (100 Coin x5 → 500 Coins)
  // ===============================
  function computeTotalUnits(duration, qty) {
  if (!duration || !qty || qty <= 1) return null;

  // grab first "<number> <word>" found (e.g. "100 Coin", "10,000 Views", "3 Months")
  const m = String(duration)
    .replace(/,/g, "")
    .match(/\b(\d+(?:\.\d+)?)\s*([A-Za-z]+)\b/);

  if (!m) return null;

  const baseNum = Number(m[1]);
  let unit = m[2];

  // only allow units we actually want to show totals for
  const allowedUnits = new Set([
    "Coin","Coins",
    "Star","Stars",
    "View","Views",
    "Like","Likes",
    "Follower","Followers",
    "Member","Members"
  ]);

  if (!allowedUnits.has(unit)) return null;

  const total = baseNum * qty;

  // normalize plural (Coin -> Coins, Month -> Months, etc.)
  const pluralMap = {
    Coin:"Coins",
    Star:"Stars",
    View:"Views",
    Like:"Likes",
    Follower:"Followers",
    Member:"Members",
    Month:"Months",
    Year:"Years",
    Day:"Days",
    Week:"Weeks"
  };

  if (total !== 1 && pluralMap[unit]) unit = pluralMap[unit];

  return `Total • ${total.toLocaleString("en-US")} ${unit}`;
}
  /* =========================
   PRODUCT HELPER POPUP SYSTEM (ALL PRODUCTS)
   ========================= */
// Products listed here will NOT show the floating helper buttons
const helperDisabledProducts = [
  "Telegram Star",
  "TeraBox",
  "iCloud",
  "DouWan",
  "Photoshop",
  "LightRoom",
  "Premiere Pro",
  "Illustrator",
  "After Effects",
  "Acrobat Pro",
  "InDesign",
  "Audition",
  "Animate",
  "Dreamweaver",
  "Adobe Bridge",
  "Adobe Express",
  "Adobe Capture",
  "Adobe Aero",
  "Adobe Fonts",
  "Fresco",
  "Media Encoder",
  "Character Animator",
  "Firefly (AI)"
];  

let _helperTimer = null;

const REGIONAL_PARENT_PRODUCTS = [
  "Google Play Gift Card",
  "Steam Gift Card",
  "Apple Gift Card"
];

const HELPER_ONCE_REGIONAL_PARENTS = [
  "Steam Gift Card",
  "Apple Gift Card"
];

let activeRegionalHelperParent = null;
const regionalHelperSeen = new Set();

function getRegionalParent(productName) {
  for (const parentName of REGIONAL_PARENT_PRODUCTS) {
    if (productName === parentName) return parentName;

    const regions = regionalProducts[parentName] || [];
    if (regions.some(region => region.name === productName)) {
      return parentName;
    }
  }

  return null;
}

function isHelperOnceRegionalParent(parentName) {
  return HELPER_ONCE_REGIONAL_PARENTS.includes(parentName);
}

function resetActiveRegionalHelper() {
  if (activeRegionalHelperParent) {
    regionalHelperSeen.delete(activeRegionalHelperParent);
  }

  activeRegionalHelperParent = null;
}

function removeProductHelper() {
  if (_helperTimer) {
    clearTimeout(_helperTimer);
    _helperTimer = null;
  }
  const old = document.getElementById("product-helper-wrap");
  if (old) old.remove();
}
/* =========================
   POPUP TEXT CONFIG (ALL PRODUCTS)
   ========================= */

const popupTextByProduct = {
  "CapCut": {
    title: "CapCut Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်းCapCut မာရ္စေးချယ်စရာPlanသုံးခုရှိပါတယ်။ Share,Private,OwnMail",
    "ဘာကွာလဲဆိုရင် Pro Subscription ချင်းတူတူပါပဲ။ အရင်ဆုံး SharePlan ကဝယ်ရင်တခြားလူ 2ယောက် 2 Devices ဝင်ပီးသားအကောင့်ကိုရမာပါ။ Riskတေရှိပါတယ်။ ဥပမာ ကိုယ်က 1 device ပဲဝင်လို့ရမယ်။ ကိုယ်ကဖြစ်ဖြစ်တခြားနှစ်ယောက်ကဖြစ်ဖြစ် device limit ကျော်ဝင်ခဲ့ရင်အကောင့်ကပျက်သွားမာပါ။",
    "ကျနော့်အနေနဲ့ Pro subscription မရတော့တာကို 25 Days ထိ Warranty ပေးပေမဲ့ Share Plan ကြောင့် Dev တေခိုးသုံးပီး Account Lock/Limit ဖြစ်တာကိုတော့ 1× Replacement တစ်ခါပဲပြန်လဲပေးမာပါ။ ဒါကိုလဲနားလည်ပေးစေချင်ပါတယ်။ Private Plan မာ Individual နဲ့ Team ကလဲ Pro Subscription ချင်းတူတူပါပဲ။",
    "ဘာကွာလဲဆိုရင် Plan 2 ခုလုံးကိုကျနော်က Pro Subscription Warranty 30 Days အပြည့်ပေးပါတယ်။ Team Pro ကိုတော့ Account Lock/Limit ဖြစ်တာတို့အတွက်ပါ Full warranty ပေးပီး Individual မာတော့ကိုယ်က Devices ပိုဝင်မိတာဖြစ်ဖြစ်ဘာအကြောင်းနဲ့ဖြစ်ဖြစ် CapCut ဘက်ကပိတ်သွားခဲ့ရင် ပြန်မလဲပေးပါဘူး။",
    "ဘာလို့ပြန်မလဲပေးလဲဆိုရင်ကျနော်ကအကောင့်လာဝယ်ရင်အကောင့်သစ်တခုဖွင့်ပီးရောင်းပေးလိုက်တယ် Share Plan လိုတခြားသူတေကခိုးသုံးစရာအကြောင်းလဲမရှိလို့တခုခု Device limit ကျော်သုံးတယ်ဆိုရင်လဲဝယ်သူကိုယ်တိုင်ကပဲတာဝန်ရှိပါတယ်။ ဒါကြောင့်ပြန်မလဲပေးတာပါ။",
    "OwnMail Plan အနေနဲ့ကတော့ကိုယ့် Gmail နဲ့ဖွင့်ပီးသား CapCut အကောင့်ထဲကိုကျနော်က Pro Subscription ဝင်ထည့်ပေးတာမလို့ကြာချိန် 1 Minutes လောက်နဲ့အလုပ်မရှုပ်ဆုံး Plan ပါ။ ပီးတော့ Full warranty ပေးထားပါတယ်။ Device Limit တေအနေနဲ့ Share Plan ကတော့ Phone တခုပဲသုံးလို့ရမာပါ။",
    "Laptop,Pc စတဲ့ Desktop Device တေလုံးဝသုံးလို့မရပါဘူး။ Private Plan တေဖြစ်တဲ့ Individual,Team, OwnMail တေက 2~3 Devices လောက်သူံးလို့ရပေမဲ့ Safe ဖြစ်တာကတော့ 1 Phone 1 Pc ဒါမမဟုတ် Phone only 3 Phones လောက်ထိပဲသုံးတာကောင်းပါတယ်။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်",
    "ဆက်ရန်",
    "ဘာလို့ပြန်မလဲပေးတာ?",
    "OwnMailကရော?",
    "All Devices<br>ရလား?"
  ]
  },
"AlightMotion": {
    title: "AlightMotion Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်း AlightMotion မာရ္စေးချယ်စရာPlanသုံးခုရှိပါတယ်။ Share,Private,OwnMail",
    "ဘာကွာလဲဆိုရင်....သိထားရမာကProချင်းတူတူပါပဲ။ အရင်ဆုံးSharePlanကဘယ်လိုလဲဆိုရင်။ သူကဝယ်ရင်တခြားလူ 7ယောက်နဲ့တူတူသုံးရမာပါ။ ဒါမဲ့စိတ်မပူပါနဲ့ Project တေကတော့မရောပါဘူး Private ပဲသုံးရမာပါ။",
    "6လအတွင်းတခုခုဖြစ်ခဲ့ရင်တခါပြန်လဲပေးပါတယ်။ Shareမို့လို့တခါပါပဲ။ Device changeလို့လဲမရပါ။ (ဆိုလိုတာကကိုယ်ကဖုန်းတခုနဲ့ဝင်ပီး‌၊နောက်ပိုင်းမဖုန်းလဲတာတေဘာတေမရဘူးပြောတာပါ။)",
    "သူက အကောင့်ကိုအပိုင်ရတာပါ။ ဖုန်းထဲထည့်ထားရတဲ့Gmailမဟုတ်ပါဘူး။ Alight Motion appထဲမာထည့်သုံးရတဲ့TempEmailပါ။ ကျနော်တို့ဘက်ကအကောင့်ပေးမာပါ။ ပေးတဲ့အကောင့်ကို Alight Motion appရဲ့ Email sign inမာဝင်သုံးရုံပါပဲ။ Full Warranty က 1Yearအတွင်းတခုခုဖြစ်ရင်တခါပြန်လဲပေးပါတယ်။ Riskကင်းတဲ့ OwnMail ယူလဲရပါတယ်။",
    "သူကဝယ်သူရဲ့ email ကိုလုပ်ပေးတာပါ။ Gmail/Email and password ပေးရပါတယ်။ အကောင့်ရဲ့ Password ပါ။ Alight Motionမာထားမဲ့ Password မဟုတ်ပါဘူး။ Google အကောင့်ကိုဝင်ပီးလုပ်ပေးမာပါ။ ပီးရင်ပြန်ထွက်မာပါ။ အကောင့်ရှိပီးသားဆိုလဲရပါတယ်။ သက်တန်းတိုးလို့လဲရပါတယ်။ ကိုယ့်Mailနဲ့ကိုယ်မလို့Errorလဲကင်းပါတယ်။ အဲ့တာကြောင့် OwnMail ကပိုပီးရွေးချယ်သင့်ပါတယ်။",
    "Android ရော iOS ရောနှစ်ခုလုံးရပါတယ်။ Playstore & AppStore က official appတေမာပဲသုံးရမာပါ။ နောက်ဆုံးအနေနဲ့ပြောချင်တာက Official Alight Motion PRO ရဲ့ဈေးက 1 Week ကိုဘယ်လောက်ရှိလဲဝင်ကြည့်ရင်သိရပါတယ်။ ခုကျနော်ရောင်းပေးတာတေကအဲ့ဈေးထက်အများရီးသက်သာပါတယ်။ ဒါကြောင့်ရက်လလျော့တာတာတေရှိရင်နားလည်ပေးကြပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်",
    "Privateကရော?",
    "OwnMailကရော?",
    "All Devices<br>ရလား?"
  ]
  },
  "Wink": {
    title: "Wink Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "Winkမာကရ္စေးချယ်စရာPlan 3ခုပဲရှိတာပါ။ Share,Private,OwnMail",
    "ဘာကွာလဲဆိုရင်....သိထားရမာက VIP ချင်းတူတူပါပဲ။ Shareဆိုတာကတော့သိတဲ့အတိုင်း 1Device ပဲဝင်လို့ရမယ်။ တခြားသူတေနဲ့တူတူသုံးရမယ်။ ဒါပေမဲ့ Private ပါ Project တေလုံးဝမရောပါဘူး။<br>(Stockကတော့ရှားတာမလို့အမြဲမရနိုင်ပါ။)",
    "Privateကအကောင့်အပိုင်ရတာပါ။ ပီးတော့ ဘယ်ချိန်ဝယ်ဝယ် ဝယ်လို့ရပါတယ်။ 3 Devices ထိဝင်သုံးလို့ရပါတယ်။",
    "OwnMail ဆိုတာကတော့ Private နဲ့အကုန်တူတူပါပဲ။ ဒါပေမဲ့ကျနော်ပေးတဲ့ Mail password မဟုတ်ပဲဝယ်သူရဲ့ account ကို VIP ဝယ်ပေးတာပါ။",
    "Android ရော iOS ရောနှစ်ခုလုံးရပါတယ်။ Appကတော့ Android ဆိုရင်တော့ကျနော် China version official app ပေးမာပါ။<br>Playstore က App နဲ့က Vip သုံးလိူ့မရလို့ပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "Privateကရော?",
    "OwnMailကရော?",
    "All Devices<br>ရလား?"
  ]
  },
  "Meitu": {
    title: "Meitu Info",
    button: "ဒီနှစ်ခုကရောဘယ်လိုလဲ?",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "ဒါက Meitu VIP Subscription နဲ့ SVIP Subscription ပါ။ VIP က Android ရော iOS ရောသုံးလို့ရတဲ့ Official Subscription ဖြစ်လို့သက်တန်းတိုးတာတေလဲလုပ်လို့ရပါတယ်။ VIP ကိုမ Private နဲ့ OwnMail ဆိုပီး 2 ခုရှိပါတယ်။",
    "Private ကကျနော်က Meitu Account တခုပေးမာဖြစ်ပီးအဲ့အကောင့်ကို Meitu App မာထည့်သုံးရမာပါ။ OwnMail ကတော့ဝယ်သူရဲ့အကောင့်ထဲကို Vip Subscription ထည့်ပေးတာမျိုးပါ။ Account Password ပေးဖို့လိုပါတယ်။ Account ဖွင့်ပီးသားမရှိရင်တော့ Password ပေးစရာမလိုပါဘူး။",
    "SVIP ဆိုတာက VIP Subscription ထက်မြင့်တဲ့ Subscription ပါ။ ပီးတော့ 1 Week က Official Paid မဟုတ်လို့ Renew လုပ်လို့မရပါဘူး။ တချို့ iOS Device တေမာလဲသုံးလို့မရတာမျိုးရှိတတ်ပါတယ် ဒါကကြိုပြောပေးပီးသားမလို့ကိုယ်တိုင်စဉ်းစားပီးဝယ်ပါ။ Android တေမာတော့အကုန်သုံးလို့ရပါတယ်။",
    "Android ရော iOS ရောသုံးချင်တာဆို VIP Subscription ပဲဝယ်လိုက်တာကပိုကောင်းပါတယ်။ SVIP ကို Official monthly plan ဝယ်ချင်ရင်လဲလာဝယ်လို့ရပါတယ်။ VIP Subscription ကို Full Warranty SVIP Subscription ကို 5 Days Warranty ပေးပါတယ်။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်",
    "ဆက်ရန်"
  ]
  },
  "PicsArt": {
    title: "PicsArt Info",
    button: "ရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "ဒါက PicsArt ရဲ့ Pro Subscription ပါ။ Private Account ဖြစ်လို့ Total 5 Devices ထိဝင်သုံးလို့ရပါတယ်။ With Private History. ပီးတော့ Full warranty. ကျနော်ပေးတဲ့အကောင့်ကို PicsArt App မာဝင်သုံးရုံပါပဲ။",
    "Android ရော iOS ရောနှစ်ခုလုံးရပါတယ်။ Playstore & AppStore က official appတေမာပဲသုံးရမာပါ။"
  ],
    stepButtons: [
    "All Devices<br>ရလား?"
  ]
  },
  "Canva": {
    title: "Canva Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်း Canva မာရ္စေးချယ်စရာPlan 4 ခုရှိပါတယ်။<br>Share,OwnMail Private Business, Private Pro<br>And Educational",
    "ဘာကွာလဲဆိုရင်တော်တော်ကွာပါတယ်။ ဒီထဲက Share Invite ဆိုတာကဝယ်သူရဲ့ Email ကို invite လုပ်ပေးလိုက်မာပါ။ Pro features တေရတယ်ဆိုပေမဲ့ Members အနေနဲ့မို့လို့ Limited access သဘောပါပဲ။ (ဥပမာ Font တေကိုထည့်ချင်တာထည့်မရတာမျိုးလိုပေါ့။)",
    "Total 20~30Daysကြားပဲရမာပါ။ ဒါကဘာကိုပြောတာလဲဆိုရင်ဥပမာကိုယ်က1ရက်နေ့ကဝယ်လိုက်တယ်ဆိုရင် 20 ရက့်နေ့မလဲကုန်နိုင်တယ်အဲ့ကနေ 30 ထိလဲအများဆုံးရနိုင်တယ်။ အနဲဆုံးကတော့ 20 ရက်ပေါ့။",
    "Private Business နဲ့ Private Pro ကအကုန်တူတူနီးပါးပါပဲ။ ဘာကွာသွားလဲဆိုရင်အသိသာဆုံးက Business က Pro ထက် Ai usage 2ဆလောက်များပါတယ်။ ပီးတော့သူက Canva ထဲမာရှိတဲ့အမြင့်ဆုံး Subscription ပါ။",
    "အဲ့တာကွာတာကလွဲရင်ကျန်တာတေကတူတူပါပဲ။ Pro features ကိုမ full access ရနေမယ်။ ကျနော်ပေးတဲ့အကောင့်ကို Canva app မာဝင်သုံးရုံပါပဲ။ Email အခု 100 ကို Pro ပြန်ပေးလို့ရတယ်။ ဒါကဘာကိုဆိုလဲလဲဆိုရင် Share 1500 တန်အခု 100 ပေါ့။ ကိုယ့်ရဲ့ Email ကိုလဲ Admin အနေနဲ့ပြန် Invite လို့ရတယ်။ ချွင်းချက်ကတော့ Pro 1 Week မာက Invite features မပါပါဘူး။",
    "Educational ဆိုတာကကျောင်းသားတေအတွက်ပါ။ Lifetime ဆိုတော့ Features တေကလဲကျောင်းမာလိုသလောက်ပဲပါတာပါ။ ပြောရရင် Limited Features ပေါ့။ သူကဝယ်သူရဲ့ Email ကို Invite ပေးတာပါ။ Warranty 5 လပေးထားပါတယ်။",
    "Android ရော iOS ရော PC,laptop အကုန်ရပါတယ်။ Playstore & AppStore က official appတေမာပဲသုံးရမာပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်",
    "Privateကရော?",
    "ဆက်ရန်",
    "Educational<br>ကရော?",
    "All Devices<br>ရလား?"
  ]
  },
  "VSCO": {
  title: "VSCO Info",
  button: "ဒါကဘာလဲရှင်းပြပါ",
  doneText: "Aww okok",
  steps: [
    "တကယ်တမ်းပြောရရင်ကျနော်လဲသေချာမသိပါဘူး။ Slow motion videoတေလုပ်လို့‌ရတဲ့ App ပါ။ Instock လဲမရှိလို့ CapCut က Slow motion ပဲသုံးလိုက်တာပိုကောင်းပါတယ်။"
  ]
},
  "PhotoRoom": {
  title: "PhotoRoom Info",
  button: "ဒါကဘာလဲရှင်းပြပါ",
  doneText: "Aww okok",
  steps: [
    "ဒါက Photo editing appပါပဲ Ai ကိုသုံးပီး Background removeတာတေ Generate တာတေလုပ်လို့ရပါတယ်။ Stock ရှားပါတယ်။ သူ့လိုဟာမျိုးထဲကဆို PicsArt ရှိပါမယ်။"
  ]
},
  "Remini": {
  title: "Remini Info",
  button: "ဒါကဘာလဲရှင်းပြပါ",
  doneText: "Aww okok",
  steps: [
    "Remini ဆိုတာက ပုံတေကအကြည်လုပ်တာအရမ်းကောင်းပါတယ်။ သုံးဖူးတဲ့သူတေပိုသိပါတယ်။ ဒါပေမဲ့ Stock ရှားတာမလို့ PicsArt ကလဲသူ့လောက်တော့မကောင်းပေမဲ့သူ့နီးနီးတော့အကြည်လုပ်နိုင်ပါတယ်။"
  ]
},
  "INSHOT": {
  title: "INSHOT Info",
  button: "ဒါကဘာလဲရှင်းပြပါ",
  doneText: "Aww okok",
  steps: [
    "ဘာမရှင်းပြစရာမရှိပါဘူး။ Android ပဲသူံးလိူ့ရပါမယ်။ Playstore က official app ထဲမာပဲသုံးရမာပါ။ Share Planမို့လို့ 1 Device ပဲသုံးလိူ့ရပါမယ် Warranty 3လပေးပါတယ်။"
  ]
},
  "NordVpn": {
  title: "NordVpn Info",
  button: "Planအကြောင်းရှင်းပြရန်နှိပ်ပါ",
  doneText: "ရပါပီ။",
  steps: [
    "NordVPN က Express VPN လိုပါပဲ။ SurfShark လို Windows တေမာသူံးမကောင်းတာမျိုးလဲမရှိဘူး။ HMA VPN လို iOS မရတာမျိုးလဲမရှိဘူး။ အကုန်ကောင်းပါတယ်။ အထူးသဖြင့် Windows User တေအတွက်ပိုပီးအဆင်ပြေပါတယ်။ Private Account တေက 5~6 Devices လောက်ထိဝင်သုံးလို့ရပါတယ်။"
  ]
},
  "Surfshark Vpn": {
  title: "Surfshark Vpn Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက SurfShark VPN ရဲ့ Official Starter Subscription ကိုကျနော်ကပြန် Share ရောင်းပေးတာမလို့ Full Warranty နဲ့ရောင်းပေးပါတယ်။"
  ]
},
  
  "Express Vpn": {
  title: "Express Vpn Info",
  button: "အရင်လို1လတေမရတော့ဘူးလား?",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Express Vpn တေက 1Month Official Trial တေလုပ်လို့မရတော့ပါဘူး။ အရင်လို Share Plan ပဲဖြစ်ဖြစ် လများများနဲ့သုံးချင်ရင် SurfShark Vpn ကျန်ပါမယ်။ အဲ့တာအပြင် HMA လဲရှိပါအုန်းမယ်။ VPN 2 ခုအကြောင်းကသူတို့ ထဲဝင်ကြည့်ရင်ပိုရှင်းပြထားပေးပါတယ်။"
  ]
},
  "gojo": {
    title: "Express Vpn Info",
    button: "Shareနဲ့Privateဘာကွာလဲ?",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "ဘာကွာလဲဆိုရင်အများကြီးကွာပါတယ်။ Shareဆိုတာကအကျန်အကောင့်ပါ ရှေ့မာ လူတေဝင်ပီးသားအကောင့်မာ 1 Device စာဝယ်ရင်တခုလွတ်တာပေးမာပါ။ အဲ့ထဲမာဝင်သုံးရမာ။ တခါတလေအကောင့်ကထွက်ထွက်သွားဝာာမျိုးဖြစ်တတ်ပေမဲ့ပြန်ဝင်လို့ရပါတယ်။",
    "အများနဲ့တူတူသုံးရတာမို့လို့တစ်ခုစာဝယ်ပီးတစ်ခုထက်ပိုဝင်တဲ့အခါမျိုးတေမာကိုယ်ကဝင်ဝင်တခြား 7 ယောက်ထဲကတယောက်ယောက်ကခိုးသုံးရင်ဖြစ်ဖြစ်အကောင့်ကပျက်သွားမာပါ။ Share ကို warranty 15ရက်ပေးပါတယ်။",
    "1000ထဲနဲ့ရောင်းပေးထားတာက။ လူတိုင်း Vpn သုံးနိုင်အောင် Budget Plan အနေနဲ့ထားပေးထားမလို့ဘာမလဲမမြတ်ပါဘူးဗျ။ အဲ့တာကြောင့်ဖြစ်တိုင်းပြန်လဲမပေးနိုင်တာနားလည်ပေးကြပါ။",
    "Private ဆိုတာကတော့အကောင့်တခုလုံးကိုအပိုင်ရတာမျိုးပါ။ Share လိုမျိုး 8 ‌Devices ပဲသုံးလိူ့ရဝာာမဟုတ်တော့ပဲ ဖုန်းကြီးပဲဆို 9 Devices ထိရပါတယ်။ PC ကြီးပဲဆို 5 PC(Laptop လဲတူတူပဲ)PC 5ခုသုံးရင်တော့ ဖုန်းတော့သုံးလိူ့မရဘူးပေါ့။ ပီးတော့ကိုယ့် အကောင့်အပိုင်ဖြစ်တာမလို့ Password လဲကိုယ်ကြိုက်တာထားလို့ရပါတယ်။",
    "ဘာဝယ်သင့်လဲဆိုတာထက်ကိုယ်က Budget ဘက်မာရှိတယ်သုံးစရာကလဲကိုယ့်ဖုန်းတခုပဲရှိတာဆိုရင် Share Plan ပဲယူပါ။ တခြားသူတေနဲ့လဲ တူတူမသုံးချင်ဘူး တယောက်ထဲ သက်သက်သုံးချင်တယ် ဖုန်းတစ်ခု၊ Laptop တခု၊ PC တခုဆိုရင်တော့ Private ယူချင်ရင်ယူလို့ရပါတယ်။",
    "အိမ်မာလူများတဲ့သူတေ အလုပ်မာလူများတဲ့သူတေကလဲ Private နဲ့ဆိုအဆင်ပြေပါတယ်။ Private account တေကိုတော့ Full warranty ပေးထားပါတယ်။ Share နဲ့ Private မာလိုင်းကသိသိသာသာကြီးကွာသွားတာမရှိပါဘူး။ Warranty နဲ့ device limit ပဲကွာတာပါ။",
    "Combo for Private account<br>9 Phones<br>8 Phones + 1 PCဒါမမဟုတ်Laptop<br>5 Phones + 2 PCဒါမမဟုတ်Laptop<br>5 PCဒါမမဟုတ်Laptop",
    "သူ့ Plan အလိုက်ရွေးဝယ်ပါ။ Android,iOS,PC,Laptopအကုန်ရပါတယ်။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "ဆက်ရန်",
    "Privateကရော?",
    "ဘာဝယ်သင့်လဲ?",
    "ဆက်ရန်",
    "ဆက်ရန်",
    "All Devices<br>ရလား?"
  ]
  },
  "HMA VPN": {
    title: "HMA VPN Info",
    button: "ဒါကဘာလဲရှင်းပြပါ",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "HMA က Express တို့ SurfShark တို့လိုမဟုတ်ဘူး။ iOS တေမာသုံးလိူ့မရဘူး။ Android devices တေနဲ့ Windows Devices တေမာပဲသုံးလို့ရပါတယ်။ Private Plan နဲ့ Share Plan နှစ်ခုကသုံးရတာလဲကွာပါတယ်။",
    "Share Plan ဝယ်ရင် HMA က တချိန်ထဲသုံးနေတဲ့သူတေများရင်ချိတ်မရတာတေဖြစ်တတ်ပါတယ်။ အဲ့တော့ အဲ့လိုဖြစ်တာတေမကြိုက်ရင်တော့ Share မဝယ်သင့်ပါဘူး။ Private Plan ကတော့ကိုယ်တယောက်ထဲသုံးရတာမလို့ သုံးတဲ့သူအရေအတွက်ကိုလဲကိုယ်ထိန်းထားလို့ရလို့ Limit ပြတာမျိုးတေမရှိအောင်သုံးလို့ရပါတယ်။",
    "ကိုယ်က VPN အရမ်းမသုံးဖြစ်ဘူး ၁ လ 1000 လောက်နဲ့သုံးချင်တာဆိုရင်တော့ HMA Share ကအဆင်ပြေမာပါ။ VPN လဲအရမ်းသုံးဖြစ်တယ် iOS လဲဖြစ်နေတယ်ဆိုရင်တော့ SurfShark Vpn ကပိုရွေးချယ်သင့်ပါတယ်။ SurfShark က Android ရော iOS မာရောသုံးလို့ကောင်းပါတယ်။",
    "HMA Private ကတော့ Windows device တေအဓိကသုံးတဲ့သူတေအတွက်အဆင်ပြေပါလိမ့်မယ်။ HMA Share Plan ကို Warranty 20 Days နဲ့ Private Plan ကို Full warranty ပေးထားပါတယ်။"
  ],
    stepButtons: [
    "ဘယ်လိုကွာတာလဲ?",
    "ဘာဝယ်သင့်လဲ?",
    "ဆက်ရန်"
  ]
  },
   "ChatGPT": {
    title: "ChatGPT Info",
    button: "Plan အကြောင်းရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "ဒါက ChatGpt ရဲ့ Official Plan တေပါ။ Private OwnMail ကဝယ်သူရဲ့အကောင့်ထဲကို Subscription ထည့်ပေးတာပါ။ Account Mail And Password ပေးရပါတယ်။ Official Plan မို့လို့ Full Warranty လဲပေးထားပါတယ်။ Up to 5 Devices ထိလဲသုံးလို့ရပါတယ်။",
    "Share Plan ကတော့ Warranty 25 Days ပေးထားပါတယ်။ Same Official Plan ပါပဲ။ Private နဲ့မတူတာက Share Plan မာ 1 Device ပဲဝင်သုံးလို့ရပါတယ်။ ဒီကပေးတဲ့အကောင့်ထဲမာဝင်သုံးရမာပါ။ ဝယ်သူရဲ့အကောင့်လုံးဝမဟုတ်ပါဘူး။ ကိုယ်ကတခြားသူတေနဲ့တူတူ Share သုံးရမာပါ။ That include Chat History & Subscription Limit."
  ]
  },
  "cegie": {
    title: "ChatGPT Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်း ChatGpt မာရ္စေးချယ်စရာ Plan 4 ခုရှိပါတယ်။<br>Personal Plus, Business Plus Invite, Business Plus Own and Go",
    "ဘာတေကွာလဲဆိုရင်သိထားရမာက Go ကလွဲရင်ကျန်တာတေက Plus ချင်းတူတူပါပဲ။ အရင်ဆုံး Personal Plus ကိုပြောပါမယ်။ သူကဒီကအကောင့်ပေးတာကို ChatGpt app or Website မာထည့်သုံးရတာပါ။ ဖုန်းထဲထည့်ထားစရာမလိူပါဘူး။ Device limit အနေနဲ့ 3 Devices လောက်ထိသုံးလို့ရပါတယ်။",
    "Business Plus invite ဆိုတာက Personal Plus လိုမျိုး ကျနော်ပေးတဲ့အကောင့်ကိုသုံးရတာမဟုတ်ပဲ ဝယ်သူရဲ့ Email ကို Gpt plus ပြောင်းပေးတာပါ။ Email ကနေ Invite ပေးတာမလို့ Password ပေးစရာမလိုပါဘူး။ ဒါမဲ့ Device ကတော့ 1~2 Devices လောက်ပဲသုံးလို့ရပါမယ်။",
    "Business Plus Own ဆိုတာကအလွယ်ပြောရင် 12K invite plan 4ခုရတာကိုပြောတာပါ။ ကျနော်ဒီကပေးတဲ့အကောင့်ကိုဝင်ပီးအဲ့အကောင့်ကနေ ဝယ်သူ ChatGpt Plus လုပ်ချင်တဲ့ email 4ခုကို Plus လုပ်လို့ရသွားမာပါ။",
    "Device အနေနဲ့က ကျနော်ပေးတဲ့ Head account အပါအဝင်နောက် Email 4 ခုမာတခုကို 2 devices သုံးလို့ရတာဆိုတော့ Total 10 Devices ထိရနေမာပါ။",
    "ကျနော်ခုဏပြောသွားတာတေအကုန်လုံးက $20≈$30 နဲ့ဝယ်တဲ့ဟာတေမဟုတ်လို့ Deactivate error ဖြစ်နိုင်ပါတယ်။ Deactivate ဆိုတာကဘာလဲဆိုရင် သုံးနေရင်း Plus features မရတော့တာမျိုး ကိုပြောတာပါ။",
    "Full warranty လို့မရေးထားတဲ့ Personal Plus,Business Plus Invite and Business Plus Own တေက warranty အနေနဲ့တခုခုဖြစ်ခဲ့ရင် 1 ခုအသစ်ပြန်လဲပေးမာပါ။ တခါပဲလဲပေးမာမလို့အဆင်ပြေမယူပေးပါ။ Full Warranty လို့ရေးထားတဲ့ 25,900Ks Plan ကတော့ Warranty အပြည့်ပါပါတယ်။",
    "Go Subscription ကဈေးလဲပိုသက်သာသလို Plus subscription လောက်လဲ Features တေများမာမဟုတ်ပါဘူး။ ဒါပေမဲ့ OwnMail ကိုမ Chat History မပျက်ပဲသူံးချင်တဲ့သူတေ စကားပြောပုံထုတ်အမေးအဖြေစတဲ့ပေါ့ပေါ့ပါးပါးပဲသုံးမယ်ဆိုတဲ့သူတေအတွက်အဆင်ပြေပါမာ။ အသေးစိတ်ကို Checkout Page ရောက်ရင် Extra Information မာထက်ကြည့်လို့ရပါတယ်။",
    "ဒါကသုံးတဲ့သူပေါ်မာမူတည်ပါတယ်။ ဥပမာကိုယ်က Device 2ခု 3ခုလောက်ရှိတယ် OwnMail မဟုတ်လဲရတယ်ဆိုရင် Personal Plus က Deactivate %လဲနဲတာမလို့အဲ့တာယူသင့်ပါတယ်။",
    "တကယ်လို့ကိုယ်က ကိုယ့် Email နဲ့ပဲသုံးချင်တယ် Device ကလဲ ဖုန်း or laptop တခုနှစ်ခုလောက်ပဲရှိတယ်ဆိုရင်တော့ Business Plus Invite ကရွေးချင်သင့်ပါတယ်။ ကျနော်ထည့်မရေးထားပေမဲ့ Business Plus invite မာ Normal Warranty 12K or Full Warranty 15K ဆိုပီးရွေးလို့ရပါတယ်။",
    "အဲ့လိုမမဟုတ်ပဲ ကိုယ်ကပြန်ရောင်းချင်တာဖြစ်ဖြစ်သူငယ်ချင်းတေ အလုပ်ကလူတေကိုပေးချင်တာပဲဖြစ်ဖြစ်ဆိုရင်တော့ Business Plus Own နှစ်ခုက Device limit လဲများသလို Private history တေနဲ့သုံးရတာမလို့ အဲ့တာအတန်ဆုံးပါပဲ။",
    "ရှင်းပြတာတေလဲအကုန်ကြည့်ပီးပီဆိုတော့ကိုယ့်ရဲ့ Budget နဲ့သုံးမဲ့အပေါ်လိုက်ပီးအဆင်ပြေတာရွေးဝယ်ကြပါ။<br>Official App and Official Webတေမာသူံးရမာပါ။ Android, iOS, PC, Laptop အကုန် Support ပါတယ်။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "Business Plus invite<br>ကရော?",
    "Business Plus Own<br>ဆိုတာကရော?",
    "ဆက်ရန်",
    "Full Warranty<br>ကရော?",
    "ဆက်ရန်",
    "Goကရော?",
    "ဘာဝယ်သင့်လဲ?",
    "ဆက်ရန်",
    "ဆက်ရန်",
    "ဆက်ရန်"
  ]
  },
  "Gemini Pro": {
    title: "Gemini Pro Info",
    button: "Plan 2 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "Gemini Pro မာကရ္စေးချယ်စရာ Plan 2 ခုပဲရှိတာပါ။<br>OwnMail Invite Private & Private Head",
    "ဘာကွာလဲဆိုရင် Invite OwnMail ဆိုတာကဝယ်သူရဲ့ Email ကို Pro လုပ်ပေးတာပါ။ Region မတူတေတေဘာတေဖြစ်ပီးဝင်မရရင်ကျနော်ဝင်လုပ်ပေးဖို့လိုပါတယ်။ Password ပေးရမာပါ။ Account ကိုဝင်လုပ်ရင် 3 to 5 minutes လောက်ပဲကြာတာပါ Hack လဲမ Hack ပါဘူး။ ဘာမလဲဝင်မကြည့်ပါဘူး။",
    "Invite Plan က Share Plan မျိုးမဟုတ်ပါဘူး။ ကိုယ့် Email နဲ့ကိုယ် သုံးရတာမလို့ Private ပါပဲ။ Monthly Credit 1,000 နဲ့ Storage ကပဲ Share အနေနဲ့သုံးရမာပါ။ Storage က Share ဆိုပေမဲ့ကိုယ်တိုင်ထားတာတေက ကိုယ်ပဲမြင်ရမာပါ။ 5TB မာ 1ယောက် 1TB လိုပုံစံ Share ရလို့ Share လို့ခေါ်တာပါ။",
    "Private Head ကတော့ကျန်တာအကုန်တူတူပါပဲ Invite ထက်ပိုကောင်းသွားတာက Credit 1,000 နဲ့ Storage 5 TB ကိုကိုယ်တယောက်ထဲသုံးရတာမျိုးဖြစ်သွားတာပဲရှိတာပါ။ User တေအတွက်က OwnMail Plan နဲ့တင်အဆင်ပြေပါတယ်။",
    "Android, iOS, PC, Laptop အကုန်ရပါတယ်။ Official App တေ Website တေမာပဲသုံးရမာပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်",
    "Private Head<br>ဆိုတာက?",
    "All Devices<br>ရလား?"
  ]
  },
  "Claude": {
    title: "Claude Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "ဒီ API က Global API Type ပါ။ ဒီ Category ထဲမာပါတဲ့ ChatGpt, Claude, DeepSeek, Qwen အကုန်လုံးကတူတူပါပဲ။ အဲ့တာကြောင့်ဈေးတေတူနေတာပါ။ Global API တေက ကိုယ်ဝယ်ထားတဲ့ Credit ကို Time Limit 30 Days အတွင်းသုံးရတာပါ။ For example ခု ကိုယ်က Credits 10,000 ဝယ်လိုက်ပီဆိုရင် အဲ့တာကကိုယ်မသုံးမချင်း မကုန်ပါဘူး 30 ရက်မြောက်နေ့ထိမသုံးပဲထားရင်တော့သူ့ဘသူကုန်သွားမာမျိုးကိုပြောတာပါ။",
    "ဒီ Global API ထဲမာ Claude ရဲ့ Fable 5.1 & Fable 5, Opus (5, 4.8, 4.7, 4.6,), Sonnet (5, 4.6,), Haiku (4.5) အပြင် GPT ရဲ့  Astra, 5.6 luna,sol,terra, 5.4, 5.5, DeepSeek ရဲ့ V4 Pro, V4.1~V4 Flash, Qwen ရဲ့ Max, Plus, Flash, Coder Plus, Kimi ရဲ့ K3, K2.7 Code နဲ့ GLM ရဲ့ 5.1, 5.2, 5.3, 5Turbo တေလဲအကုန်ပါပါတယ်။",
    "Credit Cost တေသိချင်ရင် Admin ကိုမေးကြည့်လို့ရပါတယ်။ Desktop Device တေမာပဲ VS Code နဲ့တွဲသုံးရမာပါ။ Laptop or PC တခုထဲကသုံးရတာမျိုးမဟုတ်ဘူး Multiple Laptop and PC API setup ပီးသုံးလိုရပါတယ်။ 10 Devices ထိသုံးလို့ရပေမဲ့ တချိန်ထဲတူတူသုံးတာကတော့ 5 Devices ပဲသုံးလို့ရပါတယ်။ ဟိုလို Claude Website မာသုံးရတဲ့အကောင့်လဲမဟုတ်ပါဘူး။ ကိုယ့် VS Code account ထဲမာ API ထည့်ပီးသုံးရတာမျိုးပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "Credit Cost ကရော?"
  ]
  },
  "ChatGPT API": {
    title: "ChatGPT API Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "ဒီ API က Global API Type ပါ။ ဒီ Category ထဲမာပါတဲ့ ChatGpt, Claude, DeepSeek, Qwen အကုန်လုံးကတူတူပါပဲ။ အဲ့တာကြောင့်ဈေးတေတူနေတာပါ။ Global API တေက ကိုယ်ဝယ်ထားတဲ့ Credit ကို Time Limit 30 Days အတွင်းသုံးရတာပါ။ For example ခု ကိုယ်က Credits 10,000 ဝယ်လိုက်ပီဆိုရင် အဲ့တာကကိုယ်မသုံးမချင်း မကုန်ပါဘူး 30 ရက်မြောက်နေ့ထိမသုံးပဲထားရင်တော့သူ့ဘသူကုန်သွားမာမျိုးကိုပြောတာပါ။",
    "ဒီ Global API ထဲမာ ChatGpt ရဲ့ GPT 6 Astra, 5.6 Luna,Sol,Terra, 5.4, 5.5 အပြင် Claude Fable 5.1 & 5, Opus (5, 4.8, 4.7, 4.6,), Sonnet (5, 4.6,), Haiku (4.5), DeepSeek ရဲ့ V4 Pro, V4.1~V4 Flash, Qwen ရဲ့ Max, Plus, Flash, Coder Plus, Kimi ရဲ့ K3, K2.7 Code နဲ့ GLM ရဲ့ 5.1, 5.2, 5.3, 5 Turbo တေလဲအကုန်ပါပါတယ်။",
    "Credit Cost တေသိချင်ရင် Admin ကိုမေးကြည့်လို့ရပါတယ်။ Desktop Device တေမာပဲ VS Code နဲ့တွဲသုံးရမာပါ။ Laptop or PC တခုထဲကသုံးရတာမျိုးမဟုတ်ဘူး Multiple Laptop and PC API setup ပီးသုံးလိုရပါတယ်။ 10 Devices ထိသုံးလို့ရပေမဲ့ တချိန်ထဲတူတူသုံးတာကတော့ 5 Devices ပဲသုံးလို့ရပါတယ်။ ဟိုလို ChatGPT Website မာသုံးရတဲ့အကောင့်လဲမဟုတ်ပါဘူး။ ကိုယ့် VS Code account ထဲမာ API ထည့်ပီးသုံးရတာမျိုးပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "Credit Cost ကရော?"
  ]
  },
  "Qwen": {
    title: "Qwen Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "ဒီ API က Global API Type ပါ။ ဒီ Category ထဲမာပါတဲ့ ChatGpt, Claude, DeepSeek, Qwen အကုန်လုံးကတူတူပါပဲ။ အဲ့တာကြောင့်ဈေးတေတူနေတာပါ။ Global API တေက ကိုယ်ဝယ်ထားတဲ့ Credit ကို Time Limit 30 Days အတွင်းသုံးရတာပါ။ For example ခု ကိုယ်က Credits 10,000 ဝယ်လိုက်ပီဆိုရင် အဲ့တာကကိုယ်မသုံးမချင်း မကုန်ပါဘူး 30 ရက်မြောက်နေ့ထိမသုံးပဲထားရင်တော့သူ့ဘသူကုန်သွားမာမျိုးကိုပြောတာပါ။",
    "ဒီ Global API ထဲမာ Qwen ရဲ့ Max, Plus, Flash, Coder Plus, OpenAi ရဲ့ GPT 6 Astra, 5.6 Luna,Sol,Terra, 5.4, 5.5 အပြင် Claude Fable 5.1 & 5, Opus (5, 4.8, 4.7, 4.6,), Sonnet (5, 4.6,), Haiku (4.5), DeepSeek ရဲ့ V4 Pro, V4.1~V4 Flash, Kimi ရဲ့ K3, K2.7 Code နဲ့ GLM ရဲ့ 5.1, 5.2, 5.3, 5 Turbo တေလဲအကုန်ပါပါတယ်။",
    "Credit Cost တေသိချင်ရင် Admin ကိုမေးကြည့်လို့ရပါတယ်။ Desktop Device တေမာပဲ VS Code နဲ့တွဲသုံးရမာပါ။ Laptop or PC တခုထဲကသုံးရတာမျိုးမဟုတ်ဘူး Multiple Laptop and PC API setup ပီးသုံးလိုရပါတယ်။ 10 Devices ထိသုံးလို့ရပေမဲ့ တချိန်ထဲတူတူသုံးတာကတော့ 5 Devices ပဲသုံးလို့ရပါတယ်။ ဟိုလို Claude Website မာသုံးရတဲ့အကောင့်လဲမဟုတ်ပါဘူး။ ကိုယ့် VS Code account ထဲမာ API ထည့်ပီးသုံးရတာမျိုးပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "Credit Cost ကရော?"
  ]
  },
    "DeepSeek": {
    title: "DeepSeek Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "ဒီ API က Global API Type ပါ။ ဒီ Category ထဲမာပါတဲ့ ChatGpt, Claude, DeepSeek, Qwen အကုန်လုံးကတူတူပါပဲ။ အဲ့တာကြောင့်ဈေးတေတူနေတာပါ။ Global API တေက ကိုယ်ဝယ်ထားတဲ့ Credit ကို Time Limit 30 Days အတွင်းသုံးရတာပါ။ For example ခု ကိုယ်က Credits 10,000 ဝယ်လိုက်ပီဆိုရင် အဲ့တာကကိုယ်မသုံးမချင်း မကုန်ပါဘူး 30 ရက်မြောက်နေ့ထိမသုံးပဲထားရင်တော့သူ့ဘသူကုန်သွားမာမျိုးကိုပြောတာပါ။",
    "ဒီ Global API ထဲမာ DeepSeek ရဲ့ V4 Pro, V4.1~V4 Flash, OpenAi ရဲ့ GPT 6 Astra, 5.6 Luna,Sol,Terra, 5.4, 5.5 အပြင် Claude Fable 5.1 & 5, Opus (5, 4.8, 4.7, 4.6,), Sonnet (5, 4.6,), Haiku (4.5), Qwen ရဲ့ Max, Plus, Flash, Coder Plus, Kimi ရဲ့ K3, K2.7 Code နဲ့ GLM ရဲ့ 5.1, 5.2, 5.3, 5 Turbo တေလဲအကုန်ပါပါတယ်။",
    "Credit Cost တေသိချင်ရင် Admin ကိုမေးကြည့်လို့ရပါတယ်။ Desktop Device တေမာပဲ VS Code နဲ့တွဲသုံးရမာပါ။ Laptop or PC တခုထဲကသုံးရတာမျိုးမဟုတ်ဘူး Multiple Laptop and PC API setup ပီးသုံးလိုရပါတယ်။ 10 Devices ထိသုံးလို့ရပေမဲ့ တချိန်ထဲတူတူသုံးတာကတော့ 5 Devices ပဲသုံးလို့ရပါတယ်။ ဟိုလို Claude Website မာသုံးရတဲ့အကောင့်လဲမဟုတ်ပါဘူး။ ကိုယ့် VS Code account ထဲမာ API ထည့်ပီးသုံးရတာမျိုးပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "Credit Cost ကရော?"
  ]
  },
"Perplexity Ai": {
  title: "Perplexity Ai Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက Perplexity Ai ရဲ့ Official Subscription ကိုဝယ်သူရဲ့အကောင့်နဲ့ OwnMail ဝယ်ပေးတာပါ။"
  ]
},
  "Flow AI": {
    title: "Flow AI Info",
    button: "Plan 2 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "Flow Ai Plan နှစ်ခုကတော်တော်ကွာပါတယ်။ အဲ့တာတေမပြောခင် Powered By Gemini လို့ရေးထားတာက ဒါဝယ်ရင် Gemini Pro ဝယ်တာနဲ့တူတူပဲလို့ပြောတာပါ။ Gemini Pro အကြောင်းကတော့ Gemini ထဲမာရှင်းပြပေးထားပီးပီမလို့ ဒီမာထက်မပြောတော့ပါဘူး။",
    "အရင်ဆုံး OwnMail Invite Plan ကိုပြောပါမယ်။ သူက Ai Credit တစ်လကို 1000 ရပါတယ်အဲ့ 1000 ကိုကျန်တဲ့ Family Plan ဝယ်ထားတဲ့သူ 5 ယောက်နဲ့တူတူသုံးရမာပါ။ ကိုယ်ကသုံးသုံးတခြားသူကအကုန်သုံးသုံး Credit ကလျှော့နေမာမလို့ သေချာစဉ်းစားပီးမယူပါ။",
    "ဒါပေမဲ့ တချို့က Subscription ကို Gemini Pro သုံးဖို့ Or Google Storage လိုချင်လို့ဝယ်တဲ့သူတေလဲရှိပါတယ်။ သူတို့က Flow Ai ကိုမသုံးကြတာမို့လို့အဲ့လို Members တေနဲ့တွေ့ရင်တော့လတိုင်း Credit 1,000 ကကိုယ်တယောက်ထဲသုံးနေရမာပါ။",
    "Private Head ဆိုတာက Basically Invite OwnMail နဲ့အကုန်တူတူပါပဲ။ 1,000 Credits ကိုကိုယ်တယောက်ထဲသုံးရတာပဲကွာသွားမာပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "ဆက်ရန်",
    "Private Head<br>ဆိုတာက?",
  ]
  },
  "NotebookLM": {
  title: "NotebookLM Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "NotebookLM ကကျနော်လဲမသုံးဖူးလို့မပြောတတ်ပါဘူး။ ဒါပေမဲ့ Pro Plan ပါ။ Powered By Gemini ဆိုတာက ဒါဝယ်ရင် Gemini ကိုဝယ်တာနဲ့တူတူပဲလို့ပြောတာပါ။"
  ]
},
  "Muse Ai": {
  title: "Muse Ai Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Private ကဒီဘက်က Readymade account ကိုပေးမာပါ Muse Ai app or Website မာဝင်သူံးရုံပါပဲ။ OwnMail Refill ဆိုတာက Private အကောင့်ဝယ်ပီးသားဖြစ်ဖြစ်ကိုယ့် OwnMail နဲ့အကောင့်ကိုဖြစ်ဖြစ်အကောင့်မပြောင်းပဲ Token ထက်ဖြည့်တာကိုပြောတာပါ။ Account Warranty 1Month စီပေးထားပါတယ်။"
  ]
},
  "Windows License": {
  title: "Windows License Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက Window Pro Key ပါ။ 10/11 ပဲရပါတယ်။"
  ]
},
  "Microsoft 365": {
    title: "Microsoft 365 Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်း Microsoft မာရ္စေးချယ်စရာ Plan 3 ခုရှိပါတယ်။<br>Personal,Invite OwnMail & Family Head",
    "ဘာကွာလဲဆိုရင်သိထားရမာကအကုန်လုံးက Private တေပါပဲ။ အရင်ဆုံး Personal Plan ကိုပြောပါမယ်။ သူကတယောက်ထဲ သုံးတဲ့သူတေအတွက်ပါ Device 5 ခုလောက်ဝင်လို့ရပါတယ်။ Features တေအနေနဲ့ (Word, Excel, PowerPoint, Outlook) စတဲ့ Microsoft မာပါတာတေအပြင် Copilot Ai ပါသုံးလို့ရပါတယ်။",
    "Own Mail Invite ဆိုတာက ခုဏလိုပဲ (Word, Excel, PowerPoint, Outlook) တေသုံးလို့ရတယ်။ ဝယ်သူရဲ့ Email ကို Invite ‌ပီးလုပ်ပေးတာပါ Password ပေးစရာမလိုပါဘူး။ 2 Devices လောက်သုံးလို့ရပါတယ်။ ဒီ Plan မာ 1Month ဆိုတာက 20 ရက်ကနေ 30 ရက်ပါတာရမာကိုပြောတာပါ။",
    "Family Head ဆိုတာက Invite Plan လိုဟာမျိုး 5 ခုရတာကိုပြောတာပါ။ Invite Plan လိုပဲ (Word, Excel, PowerPoint, Outlook) သုံးလို့ရမယ်။ Device အနေနဲ့က Email တစ်ခုကို 2 Devices ဆိုတော့ Total 10 ခုထိရနေမာပါ။",
    "ဘာဝယ်သင့်လဲဆိုရင် Family Plan တေမာက Copilot Ai မပါပါဘူး။ ကွာတာကအဲ့တာရယ် Device Limit ရယ်ပါပဲ။ ကိုယ်သုံးမဲ့အပေါ်ရယ် လူများမများပေါ်ရယ်ကိုလိုက်ပီးအဆင်ပြေတာရွေးယူပါ။ Stock ရှားလို့ရှိမရှိအရင်မေးပီးမဝယ်ပါ။",
    "Android ရော iOS ရော PC, Laptop အကုန်ရပါတယ်။ Official App and Website တေမာပဲသုံးရမာပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "Invite Email<br>ဆိုတာက?",
    "Family Head<br>ဆိုတာက?",
    "ဘာဝယ်သင့်လဲ?",
    "All Devices<br>ရလား?"
  ]
  },
  "Netflix": {
    title: "Netflix Info",
    button: "Plan အကြောင်းရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "ဒါက Netflix ရဲ့ Official Premium Subscription ပါ။ ဒီ Plan က Trial ယူထားတာမျိုးမဟုတ်ပဲ Official Plan ကို Visa Card fully paid နဲ့ဝယ်ထားတာမို့လို့လတိုင်းသက်တန်းဆက်တိုးသွားလို့လဲရပါတယ်။ Premium Subscription ကဘာတေကောင်းလဲဆိုရင် Netflix Subscription ထဲမာသူ့ထက်မြင့်တဲ့ဟာမရှိတော့ပါဘူး။ Semiprivate ဖြစ်လို့ သူများတေနဲ့ Movie တေရောပီး Share ကြည့်စရာလဲမလိုပါဘူး။",
    "Semiprivate ဆိုတာကကိုယ်က Profile တခုလုံးကိုငှားလိုက်တာပါ။ 1 Profile မာက 2 devices သုံးလို့ရပါတယ်။ ကိုယ်တယောက်ထဲက Profile တခုလုံးသုံးရတာမလို့ Semiprivate လို့ခေါ်တာပါ။ TV လဲ Support ပါတယ်။",
    "Devices တေက Android, iOS, PC, Laptop, Tv အကုန်ရပါတယ်။ Stocks ရှားတာမို့လို့မဝယ်ခင်အရင်မေးပါ။ လအစတေမာတော့ Stock ရှိတတ်ပါတယ်။ Plan တိုင်းကို Full Warranty ပေးထားပါတယ်။"
  ],
    stepButtons: [
    "Semiprivate<br>ဆိုတာက?",
    "All Devices<br>ရလား?"
  ]
  },
  "gojo": {
    title: "Netflix Info",
    button: "Planတေကအများရီးပဲနားမလည်ဘူး။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့တိုင်း Netflix မာရ္စေးချယ်စရာ Plan 3 ခုရှိပါတယ်။<br>Premium UHD,Standard FHD,<br>Whole Account UHD",
    "ဘာကွာလဲဆိုတာမပြောခင်အရင်ဆုံး Semiprivate ဆိုတာကိုရှင်းပြပါမယ်။ Semiprivate ဆိုတာကကိုယ်က Profile တခုလုံးကိုငှားလိုက်တာပါ။ 1 Profile မာက 2 devices သုံးလို့ရပါတယ်။",
    "Standard FHD ဆိုတာက 1080P ကိုပြောတာပါ။ FHD 1080P Plan မာက 2 devices ရပေမဲ့ Tv တော့သုံးလို့မရပါဘူး။ ကျန်တဲ့ Devices တေမာပဲသုံးလို့ရပါမယ်။",
    "Premium UHD ဆိုတာက Ultra High Resolution 4K ထိ Support တယ်လို့ပြောတာပါ။ Netflix ရဲ့အမြင့်ဆုံး Subscription ပါပဲ။ Semiprivate မို့လို့ 2 Devices သုံးလို့ရမယ်။ TV လဲ Support ပါတယ်။",
    "Account တစ်ခုမာက 5 Profile ပါပါတယ်။ Whole Account ဆိုတာက 5 Profile လုံးကိုဝယ်လိုက်တာပါ။ Subscription Plan က Premium UHD Plan ပါ။ Family များတဲ့သူတေ Reseller တေပဲဝယ်သင့်ပါတယ်။",
    "Plan အလိုက် Devices တေက Android, iOS, PC, Laptop, Tv အကုန်ရပါတယ်။ Stocks ရှားတာမို့လို့မဝယ်ခင်အရင်မေးပါ။ လအစတေမာတော့ Stock ရှိတတ်ပါတယ်။ Plan တိုင်းကို Full Warranty ပေးထားပါတယ်။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "Standard FHD<br>ဆိုတာက?",
    "Premium UHD<br>ဆိုတာက?",
    "Whole Account<br>ဆိုတာက?",
    "All Devices<br>ရလား?"
  ]
  },
  "Disney+": {
  title: "Disney+ Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "မြန်မာမာသုံးလို့မရပါဘူး။ VPN နဲ့လဲမရပါဘူးစမ်းပီးပါပီ။ မရပဲဘာလို့ထည့်ထားလဲမေးရင်တော့တချိန်ချိန်ပြန်ရရင်ရောင်းဖို့ထည့်ထားတာပါ။"
  ]
},
  "HBO Max": {
    title: "HBO Max Info",
    button: "Plan 3 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "အရင်ဆုံး Plan တေအကြောင်းမပြောခင် HBO MAX ဆိုတာက Netflix လို Streaming Platform တခုပါ။ ဘာကြီးလဲမသိမာဆိုးလို့ပြောပြတာ။ ပီးတော့ HBO မာ Standard နဲ့ Premium Plan ဆိုပီး ရှိပါတယ်။",
    "1P2U Plan ဆိုတာကကိုယ်ကတခြား User 1ယောက်နဲ့ 1 Profile မာတူတူမျှသုံးရမာကိုပြောတာပါ။ Tv ကလွဲရင်ကျန်တဲ့ Device အကုန်ရပါတယ်။ 1 Device ပဲဝင်သုံးလို့ရပါမယ်။ ဒါက Premium Plan ပါ။",
    "Semiprivate ဆိုတာကတော့ All Device support ပါတယ်။ Total 2 devices ထိဝင်သုံးလို့ရမယ်။ Tv လဲရပါတယ်။ ဒါလဲ Premium Plan ပါပဲ။",
    "Whole Account ဆိုတာက Netflix လိုပဲ ပါလာတဲ့ 5 Profile ကိုအပိုင်ရသွားမာပါ။ 1 Profile မာ 2 devices ဆိုတော့ Total 10 Devices ထိသုံးလို့ရပါတယ်။",
    "1P 2U နဲ့ Semiprivate နှစ်ခုက Premium Plan ပါ။ Whole Account ကတော့ Standard Plan နဲ့ Premium Plan ဆိုပီးကွဲပါတယ်။ အဲ့နှစ်ခုကဘာတေကွာသွားမလဲဆိုရင် Video Quality 1080P နဲ့ 4K UHD ဆိုပီးကွာပါတယ်။",
    "ပီးတော့ Standard က 2 Devices simultaneous ကြည့်လို့ရမာဖြစ်ပီး Premium ကတော့ 4 Devices ထိ simultaneous တချိန်ထဲမာကြည့်လို့ရမာပါ။ HBO က Stock အမြဲနီးပါးရှိပါတယ်။ Official App & Website တေမာပဲသုံးရမာပါ။",
    "Android, iOS, PC, Laptop, Tv သူ့ Plan အလိုက်အကုန်ရပါတယ်။ Plan တိုင်းကို Full Warranty ပေးထားပါတယ်။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "Semiprivate<br>ဆိုတာက?",
    "Whole Account<br>ဆိုတာက?",
    "ဆက်ရန်",
    "ဆက်ရန်",
    "All Devices<br>ရလား?"
  ]
  },
  "Prime Video": {
    title: "Prime Video Info",
    button: "ရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "အရင်ဆုံး Plan တေအကြောင်းမပြောခင် Prime Video ဆိုတာက Netflix တို့ HBO MAX တို့လို့ Streaming Platform တခုပါပဲ။ ဟိုနှစ်ခုနဲ့မတူတာကသူက တချို့တေအတွက် VPN ခံသုံးပေးရပါတယ်။ နဲနဲတော့အလုပ်ရှုပ်တာပေါ့။",
    "Share Plan က သူများတေနဲ့တူတူကြည့်ရတာမျိုးပါ။ Profile သက်သက်စီပါ။ But demand နဲမို့လို့ Share ကရမရမသေချာပါဘူး။ Share Plan ဆိုပေမဲ့ All Device support ပါတယ်။ Tv ကလွဲရင်။ 2 devices ထိဝင်သုံးလို့ရပါတယ်။",
    "Private ကတော့ Profile အကုန်အပိုင်ရတာဖြစ်ပီး All Device Support. Including Tv. device အနေနဲ့လဲ 10 ခုထိဝင်သုံးလို့ရပါတယ်။",
    "Official App & Website တေမာပဲသုံးရမာပါ။ Android, iOS, PC, Laptop, Tv သူ့ Plan အလိုက်အကုန်ရပါတယ်။ Plan တိုင်းကို Full Warranty ပေးထားပါတယ်။"
  ],
    stepButtons: [
    "Share ဆိုတာက?",
    "Private ကရော?",
    "ဆက်ရန်"
  ]
  },
  "Crunchyroll": {
  title: "Crunchyroll Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Crunchyroll က Anime တေကြည့်တဲ့ App ပါ။ ဒါကသူ့ရဲ့ Mega Fan Subscription ကို‌ Share ရောင်းပေးတာပါ။ 1 Device Only. All devices support except Tv."
  ]
},
  "Roblox": {
  title: "Roblox Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Username ပဲပေးရမာပါ။ GP Join, Account Password ပေးတာတေဘာမလုပ်စရာမလိုပါဘူး။ Waiting Time 1 to 5 Minutes."
  ]
},
  "Spotify": {
    title: "Spotify Info",
    button: "Plan 2 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဘာတေကွာလဲ?",
    backText: "Back",
    steps: [
    "အရင်ဆုံး Plan 2 ခုမာ Student Plan ဆိုတာက Individual Plan နဲ့တူတူပါပဲ။ ပီးတော့ Official Full Paid Subscription ပါ။ ဒါကဘာကိုပြောတာလဲဆိုရင် Family Plan က Official Plan မဟုတ်တော့ Official App တေမာသုံးလို့မရပဲ Mod App တေနဲ့သုံးရမယ်ပြောတာမဟုတ်ပါဘူး။ Student Individual ရော Family ရောက Official Playstore, Appstore က App တေမာသုံးရမာပါ။",
    "ဘာကွာသွားလဲဆိုရင်ခုဏပြောသလိုပဲ Student Individual က Full Paid Official ဝယ်တာမို့လို့ကိုယ့် Spotify Account မာပဲဝယ်လို့ရပါတယ်။‌ ပြောရရင် OwnMail ပေါ့။ ပီးတော့ အကောင့် Subscription ပျက်တာမျိုးတေလဲလုံးဝမရှိပါဘူး။ Full warranty ပေးပါတယ်။ အဲ့လိုပြောလို့ Family Plan က Full warranty မပါတာမဟုတ်ပါဘူး။ Family Plan ကိုလဲ Full warranty ပေးပါတယ်။",
    "Family Plan က Official Full Paid မဟုတ်တော့တခါတလေအကောင့်ပျက်တာမျိုးတေရှိနိုင်ပါတယ်။ ပျက်ရင်ကျနော်ကပြန်လုပ်ပေးမာဆိုပေမဲ့ ကြာချိန် 24 Hours လောက်ကြာနိုင်ပါတယ်။ အကောင့်လဲရရင် Playlist တေလဲပျောက်သွားမာပါ။ ပီးတော့ Individual နဲ့မတူတာက Family မာက Playlist တေရောပါတယ်။ Individual မာကကိုယ့် Playlist ကိုယ့် Favorite songs တေနဲ့သုံးရမာပါ။",
    "Family Plan ကဒီကအကောင့်ပေးတာပါ။ Student Individual ကဒီကပေးတာယူလို့လဲရသလို ကိုယ့်အကောင့်ထဲထည့်လို့လဲရပါတယ်။ ဒီကအကောင့်ပေးတယ်ဆိုပေမဲ့ Old account ရှိရင် Song တေကိုဝယ်ထားတဲ့အကောင့်အသစ်ထဲပြောင်းထည့်ပေးပါတယ်။ Plan 2 ခုလုံးက ကုန်သွားရင်သက်တန်းတိုးလို့ရပါတယ်။ Family Plan ကမကုန်ခင် 1 Week တော့ကြိုပြောပေးမ ရမာပါ။ Individual ကပြောစရာမလိုပါဘူး။",
    "Plan 2 ခုလုံးက Up to 3 Devices ထိရပါတယ်။ 3 Devices ဆိုတာကလူ 2 ယောက် 3 ယောက်ကိုတူတူသုံးလို့ရတယ်ပြောတာမျိုးမဟုတ်ပါဘူး။ နားလည်အောင်ပြောရရင် ကိုယ်က Phone တခုရှိမယ် Laptop တခုရှိမယ် Pc တခုရှိတယ်ဆိုရင်အဲ့ 3 ခုမာဝင်သူံးလိုက်တာမျိုးက 3 Devices နဲ့တူတူပါပဲ။ ဝင်ထားလို့ရပေမဲ့ဘယ်သူက Phone မာသီချင်းနားထောင်ရင်းနဲ့ Laptop မာလဲထက်ဖွင့်မာမဟုတ်လို့တချိန်ထဲမာ ပြိုင်တူသုံးလို့မရပါဘူး။",
    "ကျနော့်အနေနဲ့က 2 ခုလုံးက Full Warranty ပါတာပဲဆိုတော့ ကိုယ်က Account တေပျက်လို့ပြန်လဲရတာတေ၊ Playlist Share သုံးရတာတေအဆင်ပြေတယ်ဆိုရင် Family Plan ကိုပဲရွေးစေချင်ပါတယ်။ Official Plan ထက်အများရီးသက်သာတာမို့လို့။ ဒါမဲ့ကိုယ်ကဘာ Error မမကြိုက်ဘူးတခါဝယ်ပီးကုန်တဲ့ထိအေးဆေးသုံးချင်တာဆိုရင်တော့ Official Plan ကိုယူပါ။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ?",
    "ဆက်ရန်2",
    "ဆက်ရန်3",
    "ဆက်ရန်4",
    "ဆက်ရန်5",
    "ဘာဝယ်သင့်လဲ?"
  ]
  },
  "Google One": {
    title: "Google One Info",
    button: "Plan 2 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "Google One မာကရ္စေးချယ်စရာ Plan 2 ခုပဲရှိတာပါ။<br>OwnMail Invite Private & Private Head",
    "ဘာကွာလဲဆိုရင် Invite OwnMail ဆိုတာကဝယ်သူရဲ့ Email ကို Pro လုပ်ပေးတာပါ။ Region မတူတေတေဘာတေဖြစ်ပီးဝင်မရရင်ကျနော်ဝင်လုပ်ပေးဖို့လိုပါတယ်။ Password ပေးရမာပါ။ Account ကိုဝင်လုပ်ရင် 3 to 5 minutes လောက်ပဲကြာတာပါ Hack လဲမ Hack ပါဘူး။ ဘာမလဲဝင်မကြည့်ပါဘူး။",
    "Invite Plan က Share Plan မျိုးမဟုတ်ပါဘူး။ ကိုယ့် Email နဲ့ကိုယ် သုံးရတာမလို့ Private ပါပဲ။ Storage က Share ဆိုပေမဲ့ကိုယ်တိုင်ထားတာတေက ကိုယ်ပဲမြင်ရမာပါ။ 5TB မာ 1ယောက် 1TB လိုပုံစံ Share ရလို့ Share လို့ခေါ်တာပါ။",
    "Private Head ကတော့ကျန်တာအကုန်တူတူပါပဲ Invite ထက်ပိုကောင်းသွားတာက Storage 5 TB ကိုကိုယ်တယောက်ထဲသုံးရတာမျိုးဖြစ်သွားတာပဲရှိတာပါ။ 5TB ဆိုတာ 5,000 GB ပါ။ ဘယ်သူမအဲ့လောက်ထိမသူံးနိုင်ပါဘူး အဲ့တော့ User တေအတွက်က OwnMail Plan နဲ့တင်အဆင်ပြေပါတယ်။"
  ],
    stepButtons: [
    "ဘာတေကွာလဲ",
    "ဆက်ရန်",
    "Private Head<br>ဆိုတာက?"
  ]
  },
  "Telegram Premium": {
    title: "Telegram Premium Info",
    button: "Planတေအများရီးပဲနားမလည်ဘူး။",
    nextText: "Login Plan<br>ဆိုတာက?",
    backText: "Back",
    steps: [
    "တွေ့ရတဲ့အတိုင်း Telegram မာရွေးချယ်စရာ Plan 3 ခုရှိပါတယ်။ Login,Gift,Link ဆိုပီး။ 3 ခုလုံးက Premium subscription ချင်းတူတူပါပဲ။ ကွာသွားတာကဝယ်ရတဲ့နည်းတေပါ။",
    "Login Plan ဆိုတာကဝယ်သူရဲ့ Telegram အကောင့်ထဲကိုကျနော်ကဝင်ပီး Premium ဝယ်ပေးတာပါ။ အကောင့်ထဲဝင်ပီးဝယ်ရမာဖြစ်လို့ ကျနော်ကဘာမရှောက်ကြည့်မာမဟုတ်ဘူးဝယ်ပီးပြန်ထွက်မာဆိုပေမဲ့ Spicy တေ Privacy တေရှိတယ် စိတ်မချဘူးဆိုရင်တော့ဒီ Plan မဝယ်သင့်ပါဘူး။",
    "Gift Plan ဆိုတာကကျ ဒီထဲမာအလုပ်မရှုပ်ဆုံး Plan ပါ။ ဝယ်သူရဲ့ Telegram username ပေးရင်ကျနော်က Gift လိုက်မာမလို့ ကျနော်လဲအကောင့်ထဲဝင်စရာမလိုဘူး။ ဝယ်တဲ့သူကိုယ်တိုင်လဲဘာမလုပ်စရာမလိုတော့ဘူး။ ပီးတော့ ဒီ Plan ကလက်ဆောင်တေဘာတေ ပေးဖို့ Surprise လုပ်ချင်တဲ့သူတေအတွက်ရွေးသင့်ပါတယ်။",
    "Link Plan ဆိုတာက ဝယ်ပီးရင်ကျနော်က Link တခုပေးမယ် အဲ့ Link ထဲကိုဝင်ပီးကိုယ်တိုင် Premium ယူရတာပါ။ Link ကလဲ Telegram link ပါပဲဘာ Hack link မမဟုတ်ပါဘူး။ တခါတလေတော့ Stock မရှိရင်စောင့်ရတတ်ပါတယ်။",
    "ဘယ်ဟာဝယ်သင့်လဲဆိုရင် ကိုယ်ကခုမစမ်းသုံးမာဆို Login 1 Month ယူပါ။ စောင့်လဲစောင့်နိုင်တယ် ဈေးလဲသက်သာချင်တယ်ဆိုရင်တော့ Link Plan ယူပါ။ ဘာမမလုပ်ချင်ဘူးမြန်မြန် Premium ရချင်တယ်။ ဒါမမဟုတ် တယောက်ယောက်ကို Gift ချင်တာဆိုရင်တော့ Gift Plan ယူပါ။ Premium ကတူတူပါပဲ။"
  ],
    stepButtons: [
    "Login Plan<br>ဆိုတာက?",
    "Gift Plan<br>ဆိုတာက?",
    "Link Plan<br>ဆိုတာက?",
    "ဘာဝယ်သင့်လဲ?"
  ]
  },
  "Apple Music": {
  title: "Apple Music Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "iOS Device တေမာသုံးလို့မရပါဘူး။ Android Devices‌ တေမာပဲရပါမယ်။ Playstore က Apple Music App မာပဲသုံးလို့ရပါတယ်။ တကောင့်ထဲကိုလတိုင်းသက်တန်းတိုးသွားလို့ရပါတယ်။ iOS တေအတွက်ဆို Apple Gift Card ထဲမာဝယ်ပေးပါ။ Apple Gift Card=Itunes"
  ]
},
  "YouTube Premium": {
    title: "YouTube Premium Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "OwnMailကရော?",
    backText: "Back",
    steps: [
    "ဒီကအကောင့်ပေးတာပါ။ ပေးတဲ့ Mail and password ကို YouTube official App or Web မာထည့်သုံးရမာပါ။ ရှိပီးသားအကောင့်ကိုလုပ်ပေးတာမဟုတ်ပါဘူးနော်။ အကောင့်ရှိပီးသားကိုပဲ Premium ဝယ်ချင်တာဆိုရင်တော့ YouTube Official Individual Plan ကို $15.99 နဲ့ဝယ်လို့ရပါတယ်။",
    "OwnMail ဆိုတာကလဲ Mail အသစ်ဖွင်ါပေးရမာပါ။ သုံးလက်စအဟောင်းတေမရပါဘူး။ အသစ်ဖွင့်ပေးရင်အဲ့အကောင့်ထဲမာ 3Months ဝယ်ပေးတာပါ။"
  ]
  },
  "YouTube Music": {
  title: "YouTube Music Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "YouTube Music ဆိုတာ YouTube Premium နဲ့တူတူပါပဲ။ YouTube Premium ဝယ်ရင် YouTube Music လဲရပါတယ်။ But VPN ခံသုံးမရမာပါ။"
  ]
},
  "Tidal Music": {
  title: "Tidal Music Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Tidal ဆိုတာက Spotify တို့ Apple Music တို့လိုပါပဲ။ Android ရော iOS ရောသုံးလို့ရမယ်။ ပြောင်းသုံးကြည့်ချင်တယ်ဆိုတဲ့သူတေအတွက်အဆင်ပြေပါတယ်။ VPN မလို Error Risk မရှိ။ Support Andorid,iOS,Mac/Windows."
  ]
},
  "Qobuz": {
  title: "Qobuz Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Qobuz ဆိုတာက Spotify တို့ Apple Music တို့လိုပါပဲ။ Android ရော iOS ရောသုံးလို့ရမယ်။ ပြောင်းသုံးကြည့်ချင်တယ်ဆိုတဲ့သူတေအတွက်အဆင်ပြေပါတယ်။ VPN မလို Error Risk မရှိ။ Support Andorid,iOS,Mac/Windows."
  ]
},
  "BSTATION": {
  title: "BSTATION Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Bstation ရဲ့ Premium Subscription ပါ။ Private အကောင့်ပါဒီကပေးတဲ့ Email and Password ကို Bstation ရဲ့ Official App & Web မာထည့်သူံးရုံပါပဲ။ Support Android,iOS,Mac, Windows."
  ]
},
  "WPS Office": {
  title: "WPS Office Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "WPS ရဲ့ Pro subscription ပါ။ Share Plan ဖြစ်လို့ 1 Devices ပဲဝင်သုံးလို့ရပါတယ်။ Android, iOS, Windows, MacBook Support. Warranty 20 Days လဲပါပါတယ်။"
  ]
},
  "Grammarly": {
  title: "Grammarly Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Grammarly Ai ရဲ့ Pro subscription ပါ။ Share Plan ဖြစ်လို့ 1 Devices ပဲဝင်သုံးလို့ရပါတယ်။ Android, iOS, Windows, MacBook Support. Warranty 20 Days လဲပါပါတယ်။"
  ]
},
  "QuillBot": {
  title: "QuillBot Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Quillbot ရဲ့ Premium subscription ပါ။ Share Plan ဖြစ်လို့ 1 Devices ပဲဝင်သုံးလို့ရပါတယ်။ Android, iOS, Windows, MacBook Support. Warranty 20 Days လဲပါပါတယ်။"
  ]
},
"Grok": {
  title: "Grok Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက Grok ရဲ့ Official Subscription ကိုဝယ်သူရဲ့အကောင့်နဲ့ OwnMail ဝယ်ပေးတာပါ။"
  ]
},
  "Zoom": {
    title: "Zoom Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "38~42Days ဆိုတာက?",
    backText: "Back",
    steps: [
    "ဒါက Zoom ရဲ့ Pro subscription ပါ။ အဲ့တော့ 100P meeting တေစတဲ့ Pro subscription မာပါတဲ့ Features တေအကုန်ပါပါတယ်။ ပီးတော့ Private အကောင့်ပါ။ ဒီကပေးတဲ့အကောင့်ကို Zoom Official App or Web မာထည့်သုံးရုံပါပဲ။",
    "25~28 Days ဆိုတာက 7,000 တန် 2 Weeks Plan ကို 2 ခါ Renew ပေးတာပါ။ Android,iOS,Mac,Windows အကုန်လုံးသုံးလို့ရပါတယ်။"
  ]
  },
  "Discord": {
    title: "Discord Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "အရင်ဆုံး Nitro Trail နဲ့ Nitro Subscription ကဘာကွာလဲမေးရင်ဘာမမကွာပါဘူး Nitro ချင်းတူတူပါပဲ။ Nitro Trial ဆို‌တာက ဒီ Plan ကိုဝယ်ဖို့အတွက် Discord Account က အနဲဆုံး 1 Month သက်တန်းရှိနေဖို့လိုပါတယ်။ Discord ရဲ့ Subscription တေလဲတခါမဝယ်မထားဖူးတဲ့အကောင့်ဖြစ် ဖို့လိုပါတယ်။",
    "Nitro Subscription ကကျဘယ်လိုအကောင့်မျိုးဖြစ်ဖြစ်ဝယ်လို့ရပီးလတိုင်းလဲသက်တန်းတိုးလို့ရပါတယ်။ ဘယ် Plan ယူယူအကုန်လုံးက Login ဝင်ပီးဝယ်ပေးရမာပါ။ Trial ကတော့ 1 to 2 Days ကြာနိုင်ပါတယ်။ Official ဝယ်တာကတော့ 10 minutes ပဲကြာပါတယ်။ Login ပေးဝင်လို့မရဘူးဆို‌ရင်တော့မယူသင့်ပါဘူး။",
    "Nitro Basic က Nitro Subscription လိုပဲအကုန်တူတူပါပဲ။ Basic နဲ့ Nitro ပဲကွာတာပါ။ အကြံပေးရရင်ကိုယ့်အကောင့်က Nitro Trial ဝယ်လို့ရရင် Trial အရင်ယူလိုက်တာကပိုကောင်းပါတယ်။ နောက်မ Trial ကုန်ရင် Official ထက်ဝယ်ပီးဆက်သုံးသွားလို့ရတော့။ Plan တိုင်းကို Full Warranty ပေးပါတယ်။"
  ],
    stepButtons: [
    "ဆက်ရန်"
  ]
  },
  "TradingView": {
    title: "TradingView Info",
    button: "ဒါရှင်းပြပေးပါ။",
    nextText: "All Devices<br>ရလား?",
    backText: "Back",
    steps: [
    "ဒါက Trading View ရဲ့ Plus Subscription ပါ။ Private အကောင့်မို့လို့ဝယ်ရင်ဒီက Email & Password ပေးမာပါ။ အဲ့ Email & Password ကို Trading View app or Web မာထည့်သုံးရုံပါပဲ။",
    "Android, iOS, Mac, and Windows အကုန်လုံးမာသုံးလို့ရပါတယ်။ Trading View ရဲ့ Official App & Web တေမာပဲသူံးရမာပါ။ Full warranty."
  ]
  },
  "Duolingo Super": {
  title: "Duolingo Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Duolingo ရဲ့ Super Subscription ပါ။ ဝယ်သူရဲ့အကောင့်ကို Login ဝင်ပီးဝယ်ပေးတာပါ။ 3~5 Minutes လောက်ပဲကြာပါတယ်။ Warranty Included."
  ]
},
  "Google Drive": {
  title: "Google Drive Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါကကိုယ့်ရဲ့ Google အကောင့်ကိုဝယ်ပေးတာမဟုတ်ပါဘူး။ ဒီကအကောင့်ပေးတာပါ။ Warranty 1Month ပေးထားပါတယ်။ ကိုယ့် Google Account ကို Storage ဝယ်ချင်တာဆိုရင် Google One မာဝယ်ပါ။"
  ]
},
  "SCRIBD": {
  title: "SCRIBD Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက Scribd ရဲ့ Premium Subscription ပါ။ Private မို့လို့ဒီက ပေးတဲ့ Email & Password ကို Scribd App or Website မာထည့်သုံးရုံပါပဲ။ Android, iOS, Mac and Windows အကုန်သုံးလို့ရပါတယ်။ Full Warranty."
  ]
},
  "TikTok Non Official": {
  title: "TikTok Non Official Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "Non Official ဆိုတာက Bot တေကိုပြောတာပါ။ လောလောဆယ်ကတော့ဝယ်လို့မရသေးပါဘူး။"
  ]
},
  "Telegram Boosting": {
  title: "Telegram Boosting Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက ကိုယ့် Telegram Channel ပဲဖြစ်ဖြစ် Post တခုခုပဲဖြစ်ဖြစ်ရဲ့ Link ကိုပေးတာနဲ့ Boost ပေးတာပါ။ လူအစစ်တေမဟုတ်ပါဘူး။ Bot Boosting ပါ။"
  ]
},
  "YouTube Boosting": {
  title: "YouTube Boosting Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒါက YouTube Video တေရဲ့ View မဟုတ်ပါဘူး။ Live Stream View ပါ။ ပီးတော့ Bot Boosting ပါလူအစစ်တေမဟုတ်ပါဘူး။"
  ]
},
  "Facebook Boosting": {
  title: "Facebook Boosting Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ပြထားတာတေအကုန်လုံးက Bot Boosting တေပါ။ လူအစစ်တေနဲ့ Official Boost တာမဟုတ်ပါဘူး။ Boost မယ်ဆိုကိုယ့် Facebook Page or Profile or Post တေရဲ့ Link ပေးရင်ရပါပီ။"
  ]
},
  "Instagram Boosting": {
  title: "Instagram Boosting Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ပြထားတာတေအကုန်လုံးက Bot Boosting တေပါ။ လူအစစ်တေနဲ့ Official Boost တာမဟုတ်ပါဘူး။ Boost မယ်ဆိုကိုယ့် Instagram Profile or Post တေရဲ့ Link ပေးရင်ရပါပီ။"
  ]
},
  "PaySafeCard": {
  title: "PaySafeCard Info",
  button: "ဒါရှင်းပြပေးပါ။",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဒီကအကောင့်ပေးတာပါ။ အဲ့အကောင့်ကို Playstore ရဲ့ Add account ဆိုတဲ့ထဲမာထည့်သုံးရမာပါ။ အကောင့်ထဲမာ Paysafecard တခုပါပါတယ်။ အကောင့်က 3ရက်နေရင် Expired ဖြစ်ပါတယ်။ အဲ့ 3ရက်အတွင်းသုံးရမာပါ။ Playstore နဲ့တွဲသုံးရတာမလို့ Android Only ပဲရပါမယ်။ iOS လုံးဝမရပါ။"
  ]
},
  "TikTok Official": {
    title: "TikTok Official Info",
    button: "Plan 2 ခုကိုရှင်းပြပေးပါ။",
    nextText: "ဆက်ရန်",
    backText: "Back",
    steps: [
    "TikTok Video တေမာ Share ကိုနှိပ်လိုက်ရင် Promote ဆိုတာရှိပါတယ်။ TikTok official boosting ဆိုတာကအဲ့ဟာပါ။ ဝင်ရင် Coin တေနဲ့ပြမာမဟုတ်ပါဘူး။ ကိုယ်က Japan Region ပြောင်းထားရင် ¥ နဲ့ပြပီး Normal Account ဆိုရင်တော့ $ နဲ့ပြပါတယ်။",
    "Coin 100 က $1 နဲ့ညီပါတယ်။ Login Method ဆိုရင်ကျနော်ကအကောင့်ထဲဝင်ပီး Coin ထည့်ပေးမာပါ။ အဲ့ Coin တေနဲ့ကိုယ်တိုင် Boost လုပ်လို့ရပါတယ်။ တကယ်လို့အကောင့်ထဲပေးဝင်လို့မဖြစ်ဘူးဆိုရင်လဲ NoLoginBoost ကိုရွေးလို့ရပါတယ်။",
    "No Login Boost ဆိုတာကကျနော့်ကို Video Link ပဲပေးရမာပါ။ ကိုယ်လိုချင်တဲ့ Amount ကိုကိုယ်လိုချင်တဲ့ Boosting Setting အတိုင်း Login ဝင်စရာမလိုပဲ Boost ပေးတာကိုပြောတာပါ။ TikTok ကိုယ်တိုင်က Boost ပေးတာပဲမလို့ Progress တေကိုကိုယ်တိုင်စောင့်ကြည့်နေလို့ရပါတယ်။ Official Boost တာမို့လို့လူအစစ်တေကပဲကြည့်ကြမာပါ။"
  ],
    stepButtons: [
    "ဆက်ရန်",
    "NoLoginBoost<br>ဆိုတာက?"
  ]
  },
  "Tinder": {
  title: "Tinder Info",
  button: "ဝယ်လို့မရဘူးလား",
  doneText: "ဟုတ်ပီဟုတ်ပီ",
  steps: [
    "ဟုတ်ပါတယ်ဝယ်လို့မရသေးပါဘူး။ နောင်ပိုင်းတော့ရောက်းပေးပါမယ်။ ခုတော့မရသေးပါဘူး။"
  ]
}
};

function initProductHelper(productName) {
  removeProductHelper();

  let conf = popupTextByProduct[productName] || null;
  const regionalParent = getRegionalParent(productName);

  if (
    regionalParent &&
    productName !== regionalParent &&
    isHelperOnceRegionalParent(regionalParent)
  ) {
    if (regionalHelperSeen.has(regionalParent)) {
      removeProductHelper();
      return;
    }

    regionalHelperSeen.add(regionalParent);

    conf = popupTextByProduct[regionalParent] || {
      title: `${regionalParent} Info`,
      button: "ဒါကဘာလဲရှင်းပြပါ",
      doneText: "နားလည်ပါပီ။",
      steps: [
        `ဒီ ${regionalParent} က Region အလိုက်ဝယ်ရတာပါ။ ကိုယ့် account region နဲ့ကိုက်တဲ့ card ကိုရွေးဝယ်ပေးပါ။ Region မကိုက်ရင် redeem လုပ်လို့မရနိုင်ပါ။`
      ]
    };
  }

  /* Shared helper for all Google Play region products */
  if (!conf && productName.startsWith("Google Play ") && productName !== "Google Play Gift Card") {
    conf = {
      title: "Google Play Gift Card Info",
      button: "ဒါကဘာလဲရှင်းပြပါ",
      doneText: "နားလည်ပါပီ။",
      steps: [
        "ဒီ Google Play Gift Card က Region အလိုက်ဝယ်ရတာပါ။ ကိုယ့် Google Play account region နဲ့ကိုက်တဲ့ card ကိုရွေးဝယ်ပေးပါ။ Region မကိုက်ရင် redeem လုပ်လို့မရနိုင်ပါ။"
      ]
    };
  }

  // ✅ steps support (if not provided, fallback to single body)
  const steps = Array.isArray(conf?.steps) && conf.steps.length
    ? conf.steps
    : [conf?.body || "Tap the button to continue..."];
  const nextLabel = conf?.nextText || "Next";
  const backLabel = conf?.backText || "Back";
  const doneLabel = conf?.doneText || conf?.doneLabel || "နားလည်ပါပီ။";

  let stepIndex = 0;

  const wrap = document.createElement("div");
  wrap.className = "helper-wrap";
  wrap.id = "product-helper-wrap";

  wrap.innerHTML = `
    <div class="helper-panel" id="product-helper-panel">
      <p class="t" id="helper-title">${escapeHTML(conf?.title || (productName + " Helper"))}</p>
      <p class="p" id="helper-body">${escapeHTML(steps[0])}</p>

      <!-- buttons container (hidden at first) -->
    <div class="helper-nav" id="helper-nav" style="display:none; margin-top:10px; gap:8px;">
      <button type="button" class="helper-nav-btn" id="helper-back" disabled>
      ${escapeHTML(conf?.backText || "Back")}
      </button>

      <button type="button" class="helper-nav-btn" id="helper-next">
      ${escapeHTML(conf?.nextText || "Next")}
      </button>
     </div>
    </div>

 <div class="helper-main-stack" id="helper-main-stack">

    <button class="helper-btn anim-neon-bounce" id="product-helper-btn" type="button">
    <span class="dot"></span>
    <span class="label">${escapeHTML(conf?.button || "Still Developing")}</span>
    </button>

    <button class="helper-btn helper-btn-cancel anim-neon-bounce"
          id="product-helper-cancel"
          type="button">
    <span class="dot"></span>
    <span class="label">အကုန်နားလည်ပီးသားပါ။</span>
  </button>

</div>
  `;

  dom.views.product.appendChild(wrap);

  const btn = document.getElementById("product-helper-btn");
  const panel = document.getElementById("product-helper-panel");
  const titleEl = document.getElementById("helper-title");
  const bodyEl  = document.getElementById("helper-body");

  const nav = document.getElementById("helper-nav");
  const backBtn = document.getElementById("helper-back");
  const nextBtn = document.getElementById("helper-next");

  let navTimer = null;
  function updateNavUI() {
  // ✅ if only 1 step → show ONLY "Done" button (no Back)
  if (steps.length <= 1) {
    nav.style.display = "flex";
    backBtn.style.display = "none";
    nextBtn.textContent = doneLabel; // "နားလည်ပါပီ။"
    return;
  }

  backBtn.style.display = "";
  backBtn.disabled = stepIndex === 0;
  backBtn.textContent = backLabel;

  const stepBtnTexts = Array.isArray(conf?.stepButtons) ? conf.stepButtons : [];

  if (stepIndex === steps.length - 1) {
    nextBtn.textContent = doneLabel;
  } else {
    nextBtn.innerHTML = stepBtnTexts[stepIndex] || nextLabel;
  }
  }

  function renderStep() {
    titleEl.textContent = conf?.title || (productName + " Helper");
    bodyEl.innerHTML = steps[stepIndex];
    updateNavUI();
  }

  // Appear after 3 seconds
  const cancelBtn = document.getElementById("product-helper-cancel");

  _helperTimer = setTimeout(() => {
    wrap.classList.add("is-active");
    btn.classList.add("is-visible");
    cancelBtn?.classList.add("is-visible");
  }, 2000);
  // Cancel: remove both buttons + panel
cancelBtn?.addEventListener("click", () => {
  wrap.classList.remove("is-active");
  btn.classList.remove("is-visible");
  cancelBtn.classList.remove("is-visible");
  panel.classList.remove("show");
  nav.classList.remove("show");
  nav.style.display = "none";

  setTimeout(() => removeProductHelper(), 250);
});


  // Click: show/hide panel
  btn.addEventListener("click", () => {
    if (cancelBtn) cancelBtn.classList.remove("is-visible");
    panel.classList.toggle("show");

    // when panel opens → show nav after 1 second (only if multiple steps)
    if (panel.classList.contains("show")) {
      renderStep();

      if (navTimer) clearTimeout(navTimer);
      nav.classList.remove("show");
      nav.style.display = "none";

      navTimer = setTimeout(() => {
      nav.style.display = "flex";
      updateNavUI();
      setTimeout(() => {
      nav.classList.add("show");
      }, 20);
      }, 500);
    } else {
      // panel closed → reset nav timer
      if (navTimer) clearTimeout(navTimer);
      nav.classList.remove("show");
      nav.style.display = "none";
    }
  });

  backBtn.addEventListener("click", () => {
    if (stepIndex > 0) {
      stepIndex--;
      renderStep();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (stepIndex < steps.length - 1) {
      stepIndex++;
      renderStep();
     } else {
     wrap.classList.remove("is-active");
     btn.classList.remove("is-visible");
     panel.classList.remove("show");
     nav.classList.remove("show");
     nav.style.display = "none";

     setTimeout(() => removeProductHelper(), 250);
    }
  });
}


  const cartKey = ({
    product,
    section,
    duration,
    priceText
  }) => [product, section, duration, priceText].join("|");
  // ✅ Convert product name to URL-friendly text
  function toSlug(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')      // spaces -> -
    .replace(/[^\w-]/g, '');   // remove weird symbols
  }

  /* =========================
      CART LOGIC
      ========================= */
  function addToCart(item) {
    const key = cartKey(item);
    const existing = cart.find(x => cartKey(x) === key);
    if (existing) existing.qty += 1;
    else cart.push({
      ...item,
      qty: 1
    });
    renderCart();
    reflectQuantitiesOnRows();
  }

  function decFromCart(item) {
    const key = cartKey(item);
    const index = cart.findIndex(x => cartKey(x) === key);
    if (index > -1) {
      cart[index].qty -= 1;
      if (cart[index].qty <= 0) cart.splice(index, 1);
      renderCart();
      reflectQuantitiesOnRows();
    }
  }

  function removeItemFromCart(key) {
    const index = cart.findIndex(x => cartKey(x) === key);
    if (index > -1) {
      cart.splice(index, 1);
      renderCart();
      reflectQuantitiesOnRows();
    }
  }

  function clearCart() {
    cart = [];
    renderCart();
    reflectQuantitiesOnRows();
  }

  /* =========================
      RENDERING FUNCTIONS
      ========================= */
  function renderCart() {
    if (!cart.length) {
      dom.cart.bar.style.display = "none";
      document.body.style.paddingBottom = "0";
      return;
    }
    dom.cart.bar.style.display = "block";
    dom.cart.list.innerHTML = cart.map(i => {
      const sub = i.unitPrice * i.qty;
      return `<div class="cart-item">
        <div class="meta"><span class="title">${escapeHTML(i.product)} • ${escapeHTML(i.section)}</span>
        <span class="sub">${escapeHTML(i.duration)} • ${escapeHTML(i.priceText)}</span></div>
        <div class="subtotal">${formatKyats(sub)}</div>
        <button class="remove-btn" data-cart-key="${escapeHTML(cartKey(i))}">×</button>
      </div>`;
    }).join("");
    const total = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    dom.cart.total.textContent = formatKyats(total);
    dom.cart.count.textContent = String(cart.reduce((s, i) => s + i.qty, 0));
    requestAnimationFrame(() => {
  // FIX: Avoid massive blank scroll space when cart is expanded.
  // We only reserve the collapsed height.
    const cartBarHeight = 60;
    document.body.style.paddingBottom = cartBarHeight + "px";
    });
  }

  function reflectQuantitiesOnRows() {
    document.querySelectorAll(".qty-val").forEach(el => {
      const key = el.dataset.itemKey;
      const item = cart.find(i => cartKey(i) === key);
      el.textContent = item ? item.qty : 0;
    });
  }
  function showView(viewName) {
  Object.values(dom.views).forEach(v => v.classList.remove('active'));
  if (dom.views[viewName]) {
    dom.views[viewName].classList.add('active');
  }

  // ✅ FIX: Only reserve search-bar space on HOME
  document.body.classList.toggle('no-search-padding', viewName !== 'home');

  if (viewName === 'home') {
    dom.search.container.style.display = 'flex';
  } else {
    dom.search.container.style.display = 'none';
    dom.search.input.value = '';
    filterProducts('');
  }
}

  /* =========================
      SEARCH LOGIC 
      ========================= */
  function filterProducts(query) {
    query = query.toLowerCase().trim();
    dom.search.clearBtn.style.display = query.length > 0 ? 'block' : 'none';
    dom.views.home.classList.toggle('is-searching', query.length > 0);

    if (query.length === 0) {
      productCards.forEach(card => card.classList.remove('search-match'));
      return;
    }

    productCards.forEach(card => {
      const name = card.dataset.productName.toLowerCase();
      // Rule Kron: Enhanced search to check category headers
      const section = card.closest('.grid')?.previousElementSibling?.textContent?.toLowerCase() || '';
      if (name.includes(query) || section.includes(query)) {
        card.classList.add('search-match');
      } else {
        card.classList.remove('search-match');
      }
    });
  }

  /* =========================
      POPULAR SECTION LOGIC
      ========================= */
  const popularList = ["Surfshark Vpn", "ChatGPT","Gemini Pro" , "CapCut", "Netflix", "Spotify"];

  function renderPopular(containerId, excludeName) {
    const cont = document.getElementById(containerId);
    if (!cont) return;
    const items = popularList.filter(n => excludeName ? n !== excludeName : true);
    const oneSetHTML = items.map(name => `
      <div class="pop-card" data-product-name="${escapeHTML(name)}">
        <img src="${imageFor[name]}" alt="${escapeHTML(name)}">
        <p>${escapeHTML(name)}</p>
      </div>`).join("");
    const track = document.createElement("div");
    track.className = "pop-track";
    track.innerHTML = oneSetHTML.repeat(3);
    cont.innerHTML = "";
    cont.appendChild(track);
    enableAutoScroll(cont, track);
  }

  const _autoScrollState = new WeakMap();

  function enableAutoScroll(container, track) {
    const SPEED = 120,
      USER_PAUSE_MS = 1200;
    let rafId, lastUserTs = performance.now();
    const singleWidth = track.scrollWidth / 3;
    container.scrollLeft = singleWidth;

    function tick() {
      const now = performance.now();
      if (now - lastUserTs > USER_PAUSE_MS) {
        container.scrollLeft += SPEED;
        if (container.scrollLeft >= singleWidth * 2) container.scrollLeft -= singleWidth;
        if (container.scrollLeft < 0) container.scrollLeft += singleWidth;
      }
      rafId = requestAnimationFrame(tick);
    }
    const prev = _autoScrollState.get(container);
    if (prev && prev.rafId) cancelAnimationFrame(prev.rafId);
    rafId = requestAnimationFrame(tick);
    _autoScrollState.set(container, {
      rafId
    });
    const userActive = () => {
      lastUserTs = performance.now();
    };
    ["wheel", "pointerdown", "pointerup", "touchstart", "touchmove", "scroll"].forEach(ev => container.addEventListener(ev, userActive, {
      passive: true
    }));
  }
  /* =========================
      PRODUCT PAGE LOGIC
      ========================= */
  function openProduct(productName) {
  if (dom.views.home.classList.contains('active')) {
    lastScroll = window.scrollY;
  }

// ✅ Update URL so you can copy/share this product page
history.replaceState(null, "", "#" + toSlug(productName));

const regionalParent = getRegionalParent(productName);

if (regionalParent) {
  activeRegionalHelperParent = regionalParent;
} else {
  resetActiveRegionalHelper();
}

// --- Handle Regional Products ---
if (regionalProducts[productName]) {
      renderRegionalSelector(productName, regionalProducts[productName]);
      return;
    }

    const devices = deviceSupport[productName] || [];
    const deviceIconsHtml = devices.length > 0 ? `
        <div class="supported-devices">
            ${devices.map(device => `<span class="device-icon">${deviceIconMap[device] || ''}</span>`).join('')}
        </div>
    ` : '';

    const pdata = productData[productName] || {};
    let sectionsHTML = '';

    const firstValue = Object.values(pdata)[0];
    const isPlatformNested = firstValue && typeof firstValue === 'object' && !Array.isArray(firstValue) && (Object.keys(firstValue).includes('Share') || Object.keys(firstValue).includes('Private') || Object.keys(firstValue).includes('Pro Share') || Object.keys(firstValue).includes('Pro Private'));

    if (isPlatformNested) {
      sectionsHTML = Object.entries(pdata).map(([platformName, platformData]) => {
        const platformPlansHTML = Object.entries(platformData).map(([sectionName, plans]) => {
          if (!plans || !plans.length) return "";
          const rows = plans.map(p => {
            const unit = parseKyats(p.price);
            const itemBase = {
              product: `${productName} (${platformName})`,
              section: sectionName,
              duration: p.duration || "",
              unitPrice: unit,
              priceText: p.price || ""
            };
            const key = cartKey(itemBase);
            const dataAttr = `data-item='${escapeHTML(JSON.stringify(itemBase))}'`;
            const qty = (cart.find(i => cartKey(i) === key)?.qty) || 0;
            const isDisabled = p.price === "Out of stock";
            return `
                      <div class="plan-row tap-anim-target">
                        <span class="plan-left">${escapeHTML(p.duration || "")}</span>
                        <span class="plan-price">${escapeHTML(p.price || "")}</span>
                        <span class="plan-qty">
                          ${unit == null || isDisabled ? '' : `
                            <span class="qty">
                              <button class="qty-btn" data-action="dec" ${dataAttr} ${isDisabled ? 'disabled' : ''}>−</button>
                              <span class="qty-val" data-item-key="${escapeHTML(key)}">${qty}</span>
                              <button class="qty-btn" data-action="inc" ${dataAttr} ${isDisabled ? 'disabled' : ''}>+</button>
                            </span>`}
                        </span>
                      </div>`;
          }).join("");
          return `<div class="plan-box"><div class="plan-title">${escapeHTML(sectionName)}</div><div class="plan-rows">${rows}</div></div>`;
        }).join("");
        return `<div class="platform-title">${escapeHTML(platformName)}</div>${platformPlansHTML}`;
      }).join("");
    } else {
      sectionsHTML = Object.entries(pdata).map(([sectionName, plans]) => {
        if (!plans || !plans.length) return "";
        const rows = plans.map(p => {
          const unit = parseKyats(p.price);
          const itemBase = {
            product: productName,
            section: sectionName,
            duration: p.duration || "",
            unitPrice: unit,
            priceText: p.price || ""
          };
          const key = cartKey(itemBase);
          const dataAttr = `data-item='${escapeHTML(JSON.stringify(itemBase))}'`;
          const qty = (cart.find(i => cartKey(i) === key)?.qty) || 0;
          const isDisabled = p.price === "Out of stock";
          return `
                  <div class="plan-row tap-anim-target">
                    <span class="plan-left">${escapeHTML(p.duration || "")}</span>
                    <span class="plan-price">${escapeHTML(p.price || "")}</span>
                    <span class="plan-qty">
                      ${unit == null || isDisabled ? '' : `
                        <span class="qty">
                          <button class="qty-btn" data-action="dec" ${dataAttr} ${isDisabled ? 'disabled' : ''}>−</button>
                          <span class="qty-val" data-item-key="${escapeHTML(key)}">${qty}</span>
                          <button class="qty-btn" data-action="inc" ${dataAttr} ${isDisabled ? 'disabled' : ''}>+</button>
                        </span>`}
                    </span>
                  </div>`;
        }).join("");
        let title = sectionName;
        let style = '';
        
        // --- VISUAL LOGIC HANDLERS ---
        if (productName === 'Express Vpn') {
          if (sectionName === 'Share') {
            title = 'Share 1 device Only';
          } else if (sectionName === 'Private') {
            title = 'Private Own 9 Devices';
            style = 'style="color: #ffeb3b;"';
          }
        } else if (productName === 'Photoshop' || productName === 'LightRoom' || productName.startsWith('Adobe ')) {
          if (productName !== 'Adobe Creative Cloud' && sectionName === 'Private') {
            title += ' <span style="background:#ffeb3b; color:#000; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 5px #ffeb3b;">Powered by CreativeCloud</span>';
          } else if (sectionName === 'App&Web Private') {
             title += ' <span style="background:#ffeb3b; color:#000; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 5px #ffeb3b;">Powered by CreativeCloud</span>';
          }
          } else if (productName === 'Flow AI') {
         if (sectionName === 'OwnMail Invite Pro') {
            title = 'OwnMail Invite <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00eaff;">Pro Subscription</span>';
           } else if (sectionName === 'OwnMail Invite Plus') {
            title = 'OwnMail Invite <span style="background:#d4d4d8; color:#18181b; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #d4d4d8;">Plus Subscription</span>';
          } else if (sectionName === 'Private Head') {
            title = 'Private Head <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00eaff;">Pro Subscription</span>';
          }
          } else if (productName === 'NotebookLM') {
         if (sectionName === 'OwnMail Invite Pro') {
            title = 'OwnMail Invite <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00eaff;">Pro Subscription</span>';
           } else if (sectionName === 'OwnMail Invite Plus') {
            title = 'OwnMail Invite <span style="background:#2e1065; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Plus Subscription</span>';
          }
        } else if (productName === 'AlightMotion') {
         if (sectionName === 'Private (Own Mail)') {
            title += ' <span style="background:#00ff9c; color:#002b1f; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 10px #00ff9c;">Recommended</span>';
          }
         if (sectionName === 'Share' || sectionName === 'Private') {
            title += ' <span style="background:#00ff9c; color:#002b1f; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 10px #00ff9c;">Pro Subscription</span>';
          }
          } else if (productName === 'CapCut') {
         if (sectionName === 'Share') {
            title = 'Share <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Team Pro</span>';
          } else if (sectionName === 'Private Individual') {
            title = 'Private <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Individual Pro</span>';
          } else if (sectionName === 'Private Team') {
            title = 'Private <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Team Pro</span>';
          } else if (sectionName === 'Private Own Mail') {
            title = 'Private Own Mail <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Team Pro</span>';
          }
          } else if (productName === 'Wink') {
         if (sectionName === 'Private VIP') {
            title = 'Private <span style="background:#d4d4d8; color:#18181b; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #d4d4d8;">VIP Subscription</span>';
          } else if (sectionName === 'Private VIP Plus') {
            title = 'Private <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">VIP+ Subscription</span>';
          } else if (sectionName === 'Share') {
            title = 'Share <span style="background:#d4d4d8; color:#18181b; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #d4d4d8;">VIP Subscription</span>';
          } else if (sectionName === 'Private (Own Mail)') {
            title = 'Private (Own Mail) <span style="background:#d4d4d8; color:#18181b; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #d4d4d8;">VIP Subscription</span>';
          }
          } else if (productName === 'Grok') {
         if (sectionName === 'OwnMail Plus') {
            title = 'OwnMail <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Plus Subscription</span>';
           } else if (sectionName === 'OwnMail Premium') {
            title = 'OwnMail <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Premium Subscription</span>';
          } 
          } else if (productName === 'Meitu') {
         if (sectionName === 'Private SVIP') {
            title = 'Private <span style="background:#fdba74; color:#431407; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #fdba74;">SVIP Subscription</span>';
           } else if (sectionName === 'Private VIP') {
            title = 'Private VIP <span style="background:#ff4d8d; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff4d8d;">VIP Subscription</span>';
          } else if (sectionName === 'OwnMail VIP') {
            title = 'OwnMail <span style="background:#ff4d8d; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff4d8d;">VIP Subscription</span>';
          }
         } else if (productName === 'PhotoRoom') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#2e1065; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">MAX Subscription</span>';
          }
         } else if (productName === 'Remini') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#ff0000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff0000;">Pro Subscription</span>';
          }
         } else if (productName === 'INSHOT') {
         if (sectionName === 'Share') {
            title += ' <span style="background:#ff3131; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff3131;">Pro Subscription</span>';
          }
         } else if (productName === 'PicsArt') {
         if (sectionName === 'Share' || sectionName === 'Private') {
            title += ' <span style="background:#a5b4fc; color:#1e1b4b; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #a5b4fc;">Pro Subscription</span>';
          }
        } else if (productName === 'NordVpn') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#1e90ff; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #1e90ff;">Pro Subscription</span>';
          }
          } else if (productName === 'Surfshark Vpn') {
         if (sectionName === 'Share Mobile') {
            title = 'Share <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">For Mobile</span>';
           } else if (sectionName === 'Share MacBook') {
            title = 'Share <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">For MacBook</span>';
          } else if (sectionName === 'Share Linux') {
            title = 'Share <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">For Linux</span>';
          }

        } else if (productName === 'gojo4hw4') {
         if (sectionName === 'Personal Plus (Private)' || sectionName === 'Business Plus - Invite Own Email' || sectionName === 'Personal Plus(Full Warrenty)' || sectionName === 'Business Plus Own' || sectionName === 'Business Plus Own(Full Warranty)') {
            title += ' <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Plus</span>';
          }
        if (sectionName === 'Private') {
            title += ' <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Go Subscription</span>';
          }
          } else if (productName === 'Gemini Pro') {
         if (sectionName === 'OwnMail Invite Pro') {
            title = 'OwnMail Invite <span style="background:#67e8f9; color:#083344; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #67e8f9;">Pro Subscription</span>';
           } else if (sectionName === 'OwnMail Invite Plus') {
            title = 'OwnMail Invite <span style="background:#c084fc; color:#2e1065; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Plus Subscription</span>';
          } else if (sectionName === 'Head(Can Invite 5 Email)') {
            title = 'Head(Can Invite 5 Email) <span style="background:#67e8f9; color:#083344; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #67e8f9;">Pro Subscription</span>';
          }
          } else if (productName === 'Muse Ai') {
         if (sectionName === 'Private') {
            title = 'Private <span style="background:#3b82f6; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #3b82f6;">Ai Agent</span>';
           } else if (sectionName === 'OwnMail') {
            title = 'OwnMail <span style="background:#3b82f6; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #3b82f6;">Ai Agent</span>';
          }
          } else if (productName === 'Claude') {
         if (sectionName === 'Global API 30Days') {
            title += ' <span style="background:#f97316; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #f97316;">Private API Key</span>';
          }
          } else if (productName === 'ChatGPT API') {
         if (sectionName === 'Global API 30Days') {
            title += ' <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Private API Key</span>';
          }
          } else if (productName === 'Qwen') {
         if (sectionName === 'Global API 30Days') {
            title += ' <span style="background:#2e1065; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Private API Key</span>';
          }
          } else if (productName === 'DeepSeek') {
         if (sectionName === 'Global API 30Days') {
            title += ' <span style="background:#1e90ff; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #1e90ff;">Private API Key</span>';
          }
          } else if (productName === 'Perplexity Ai') {
         if (sectionName === 'OwnMail Private') {
            title += ' <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Pro Subscription</span>';
          }
          } else if (productName === 'Telegram Premium') {
         if (sectionName === 'SmS Fee' || sectionName === 'Login' || sectionName === 'Gift Plan' || sectionName === 'Link Plan') {
            title += ' <span style="background:#bae6fd; color:#082f49; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #bae6fd;">Premium Subscription</span>';
          }
          } else if (productName === 'Microsoft 365') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#f1f5f9; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #e2e8f0;">Personal Subscription</span>';
          }
         if (sectionName === 'Own Mail Invite' || sectionName === 'Private Head') {
            title += ' <span style="background:#cffafe; color:#164e63; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #a5f3fc;">Family Subscription</span>';
          }
          } else if (productName === 'Netflix') {
         if (sectionName === 'SemiPrivate Premium') {
            title = 'SemiPrivate <span style="background:#000000; color:#ff3131; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff3131;">Premium Subscription</span>';
          }
          } else if (productName === 'Roblox') {
         if (sectionName === 'Robux') {
            title = 'Robux <span style="background:#eab308; color:#1f1300; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #eab308;">Gift Plan</span>';
          }
          } else if (productName === 'Discord') {
         if (sectionName === 'Private Trial') {
            title = 'Private <span style="background:#a855f7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #a855f7;">Nitro Trial</span>';
          }
          if (sectionName === 'Private Nitro') {
            title = 'Private <span style="background:#a855f7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #a855f7;">Nitro Subscription</span>';
          }
          if (sectionName === 'Private Basic') {
            title = 'Private <span style="background:#60a5fa; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #60a5fa;">Nitro Basic</span>';
          }
          if (sectionName === 'Sever Boost') {
            title = 'Sever Boost <span style="background:#a855f7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #a855f7;">Nitro</span>';
          }
          } else if (productName === 'Telegram Boosting') {
         if (sectionName === 'Post Views Cheapest') {
            title = 'Post Views <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Cheapest</span>';
          }
          if (sectionName === 'Post Views Normal') {
            title = 'Post Views <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Normal</span>';
          }
          if (sectionName === 'Positive Reactions') {
            title = 'Reaction+Views <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Positive</span>';
          }
          if (sectionName === 'Negative Reactions') {
            title = 'Reaction+Views <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Negative</span>';
          }
          if (sectionName === 'Custom Reactions') {
            title = 'Reaction+Views <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Custom</span>';
          }
          if (sectionName === 'Members Normal') {
            title = 'Members <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Normal</span>';
          }
          if (sectionName === 'Members Premium') {
            title = 'Members <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Premium</span>';
          }
          } else if (productName === 'Canva') {
         if (sectionName === 'Private Pro') {
            title = 'Private <span style="background:#38bdf8; color:#020617; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Pro Subscription</span>';
          } else if (sectionName === 'OwnMail Private Business') {
            title = 'OwnMail Private <span style="background:#38bdf8; color:#020617; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Business Subscription</span>';
          } else if (sectionName === 'Own Mail') {
            title = 'Own Mail(Invite) <span style="background:#38bdf8; color:#020617; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Educational</span>';
          } else if (sectionName === 'Share') {
            title = 'Share <span style="background:#38bdf8; color:#020617; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Business Subscription</span>';
          } else if (sectionName === 'Private Pro') {
            title = 'Private <span style="background:#38bdf8; color:#020617; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Pro Subscription</span>';
          }
          } else if (productName === 'HBO Max') {
          if (sectionName === '1 Month') {
            title += ' <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Premium</span>';
          } else if (sectionName === 'Whole Account Premium') {
            title = 'Whole Account <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Premium Subscription</span>';
          } else if (sectionName === 'Whole Account Standard') {
            title = 'Whole Account <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">Standard Subscription</span>';
          }
          } else if (productName === 'Prime Video') {
         if (sectionName === 'Share' || sectionName === 'Private') {
            title += ' <span style="background:#2563eb; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #60a5fa;">Prime</span>';
          }
          } else if (productName === 'TikTok Official') {
         if (sectionName === 'Login method' || sectionName === 'NoLoginBoost') {
            title += ' <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #9d4edd;">Boosting</span>';
          }
          } else if (productName === 'Crunchyroll') {
         if (sectionName === 'Share') {
            title += ' <span style="background:#ff7a18; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff7a18;">Mega Fan</span>';
          }
          } else if (productName === 'Apple Music') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#ef4444; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ef4444;">Individual Subscription</span>';
          }
          } else if (productName === 'YouTube Premium') {
         if (sectionName === 'Private' || sectionName === 'OwnMail') {
            title += ' <span style="background:#ff0000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff0000;">Individual Subscription</span>';
          }
          } else if (productName === 'YouTube Music') {
         if (sectionName === 'Private' || sectionName === 'OwnMail') {
            title += ' <span style="background:#ff0000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ff0000;">Individual Subscription</span>';
          }
          } else if (productName === 'Tidal Music') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#020617; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #38bdf8;">Individual Subscription</span>';
          }
          } else if (productName === 'Qobuz') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Individual Subscription</span>';
          }
          } else if (productName === 'Zoom') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#2563eb; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #2563eb;">Pro Subscription</span>';
          }
          } else if (productName === 'BSTATION') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#0284c7; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #0284c7;">Premium Subscription</span>';
          }
          } else if (productName === 'SCRIBD') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#0f766e; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #2dd4bf;">Premium Subscription</span>';
          }
          } else if (productName === 'DouWan') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#dc2626; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #dc2626;">VIP Subscription</span>';
          }
          } else if (productName === 'Grammarly') {
         if (sectionName === 'Share' || sectionName === 'Private') {
            title += ' <span style="background:#10b981; color:#022c22; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #10b981;">Pro Subscription</span>';
          }
          } else if (productName === 'QuillBot') {
         if (sectionName === 'Share' || sectionName === 'Private') {
            title += ' <span style="background:#22c55e; color:#052e16; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #22c55e;">Premium Subscription</span>';
          }
          } else if (productName === 'TradingView') {
         if (sectionName === 'Private Plus') {
            title = 'Private <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Plus Subscription</span>';
          } else if (sectionName === 'Private Premium') {
            title = 'Private <span style="background:#000000; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #666666;">Premium Subscription</span>';
          }
          } else if (productName === 'ChatGPT') {
         if (sectionName === 'Private OwnMail Go Subscription') {
            title = 'Private OwnMail <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Go Subscription</span>';
           } else if (sectionName === 'Share Go Subscription') {
            title = 'Share <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Go Subscription</span>';
          } else if (sectionName === 'Private OwnMail Plus Subscription') {
            title = 'Private OwnMail <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Plus Subscription</span>';
          }
          } else if (productName === 'Minecraft') {
         if (sectionName === 'Java & Bedrock Standard Edition') {
            title = 'Java & Bedrock <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">Standard Edition</span>';
          } else if (sectionName === 'Java & Bedrock Deluxe Collection') {
            title = 'Java & Bedrock <span style="background:#ffd166; color:#2b1900; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ffd166;">Deluxe Collection</span>';
          } else if (sectionName === 'Java & Bedrock Ultimate Collection') {
            title = 'Java & Bedrock <span style="background:#c084fc; color:#2e1065; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Ultimate Collection</span>';
          } else if (sectionName === 'Java Standard Edition') {
            title = 'Java <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">Standard Edition</span>';
          } else if (sectionName === 'Java Deluxe Collection') {
            title = 'Java <span style="background:#ffd166; color:#2b1900; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ffd166;">Deluxe Collection</span>';
          } else if (sectionName === 'Java Ultimate Collection') {
            title = 'Java <span style="background:#c084fc; color:#2e1065; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Ultimate Collection</span>';
          } else if (sectionName === 'Minecraft Standard Edition') {
            title = 'Minecraft <span style="background:#5eead4; color:#042f2e; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #5eead4;">Standard Edition</span>';
          } else if (sectionName === 'Minecraft Deluxe Collection') {
            title = 'Minecraft <span style="background:#ffd166; color:#2b1900; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #ffd166;">Deluxe Collection</span>';
          } else if (sectionName === 'Minecraft Ultimate Collection') {
            title = 'Minecraft <span style="background:#c084fc; color:#2e1065; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Ultimate Collection</span>';
          }
          } else if (productName === 'Smule') {
         if (sectionName === 'Private') {
            title += ' <span style="background:#fbcfe8; color:#831843; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #f9a8d4;">Vip Subscription</span>';
          }
          } else if (productName === 'WPS Office') {
         if (sectionName === 'Share') {
            title += ' <span style="background:#dc2626; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #dc2626;">Pro Subscription</span>';
          }
            } else if (productName === 'Google Drive') {
         if (sectionName === 'OwnMail Invite Pro') {
            title = 'OwnMail Invite <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">5,000 GB</span>';
           } else if (sectionName === 'OwnMail Invite Plus') {
            title = 'OwnMail Invite <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">400 GB</span>';
          } else if (sectionName === 'Private Head') {
            title = 'Private Head <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">5,000 GB</span>';
          }
          } else if (productName === 'Duolingo Super') {
         if (sectionName === 'Family Head' || sectionName === 'Individual Private') {
            title += ' <span style="background:#2e1065; color:#ffffff; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #c084fc;">Super Subscription</span>';
          }
          } else if (productName === 'Spotify') {
         if (sectionName === 'OwnMail Student Subscription') {
            title = 'Private OwnMail <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Student Subscription</span>';
          } if (sectionName === 'Private Family Subscription') {
            title = 'Private <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Family Subscription</span>';
          } 
         if (sectionName === 'Family Private') {
            title += ' <span style="background:#000000; color:#00ff9c; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #00ff9c;">Family Subscription</span>';
          }
              } else if (productName === 'Google One') {
         if (sectionName === 'OwnMail Invite Pro') {
            title = 'OwnMail Invite <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">5,000 GB</span>';
           } else if (sectionName === 'OwnMail Invite Plus') {
            title = 'OwnMail Invite <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">400 GB</span>';
          } else if (sectionName === 'Private Head') {
            title = 'Private Head <span style="background:#cbd5e1; color:#0f172a; padding:2px 6px; border-radius:4px; font-size:11px; margin-left:8px; font-weight:900; box-shadow:0 0 6px #cbd5e1;">5,000 GB</span>';
          }
        } else if (productName === 'Gemini Pro') {
          if (sectionName.includes('OwnMail')) {
            title = 'OwnMail Invite';
            style = 'style="color: #ffeb3b;"';
          }
        }
let telegramBoostCustomHTML = '';

if (productName === 'Telegram Boosting') {

  const telegramBoostConfigs = {
    'Post Views Cheapest': {
      min: 100000,
      max: 1000000,
      unit: 'Views',
      id: 'tg-boost-post-cheapest'
    },

    'Post Views Normal': {
      min: 1000,
      max: 1000000,
      unit: 'Views',
      id: 'tg-boost-post-normal'
    },

    'Positive Reactions': {
      min: 1000,
      max: 1000000,
      unit: 'Reactions',
      id: 'tg-boost-positive'
    },

    'Negative Reactions': {
      min: 1000,
      max: 1000000,
      unit: 'Reactions',
      id: 'tg-boost-negative'
    },

    'Custom Reactions': {
      min: 1000,
      max: 1000000,
      unit: 'Reactions',
      id: 'tg-boost-custom-reactions'
    },

    'Members Normal': {
      min: 1000,
      max: 1000000,
      unit: 'Members',
      id: 'tg-boost-members-normal'
    },

    'Members Premium': {
      min: 1000,
      max: 1000000,
      unit: 'Members',
      id: 'tg-boost-members-premium'
    }
  };

  const boostConfig =
    telegramBoostConfigs[sectionName];

  if (boostConfig) {

    const {
      min,
      max,
      unit,
      id
    } = boostConfig;

    telegramBoostCustomHTML = `
      <div
        class="telegram-boost-custom"
        data-boost-section="${escapeHTML(sectionName)}"
        data-min="${min}"
        data-max="${max}"
        data-unit="${unit}"
        data-custom-id="${id}"
        style="
          padding:18px 10px 12px;
          display:flex;
          flex-direction:column;
          gap:12px;
        "
      >

        <div style="
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:10px;
        ">

          <div style="
            font-size:14px;
            font-weight:800;
          ">
            Custom Amount
          </div>

          <div style="
            font-size:11px;
            opacity:.55;
            white-space:nowrap;
          ">
            Max 1M
          </div>

        </div>

        <label style="
          font-size:12px;
          opacity:.7;
          margin-top:-4px;
        ">
          Enter ${unit}
          (${min.toLocaleString()} - ${max.toLocaleString()})
        </label>

        <div style="
          display:flex;
          gap:12px;
          align-items:center;
        ">

          <input
            type="number"
            id="${id}-input"
            min="${min}"
            max="${max}"
            step="1"
            placeholder="${min.toLocaleString()}"
            style="
              flex:1;
              min-width:0;
              height:46px;
              padding:0 14px;
              border-radius:10px;
              border:1px solid rgba(255,255,255,.16);
              background:rgba(255,255,255,.045);
              color:white;
              font-size:15px;
              outline:none;
            "
          />

          <div
            id="${id}-price"
            style="
              min-width:96px;
              text-align:right;
              font-size:14px;
              font-weight:800;
              color:#00e676;
              white-space:nowrap;
            "
          >
            0 Kyats
          </div>

        </div>

        <button
          id="${id}-add"
          class="btn btn-primary"
          style="
            width:100%;
            margin-top:2px;
          "
        >
          Add to Cart
        </button>

      </div>
    `;
  }
}
return `
  <div class="plan-box"${productName === "CapCut" ? ` data-capcut-section="${escapeHTML(sectionName)}"` : ""}>
    <div class="plan-title" ${style}>${title}</div>
    <div class="plan-rows">${rows}</div>
    ${telegramBoostCustomHTML}
  </div>
`;
      }).join("");
    }

let heroImageSrc = imageFor[productName];

if (productName.startsWith("Google Play ") && productName !== "Google Play Gift Card") {
  heroImageSrc = imageFor["Google Play Gift Card"];
}

if (productName.startsWith("Steam ") && productName !== "Steam Gift Card") {
  heroImageSrc = imageFor["Steam Gift Card"];
}
if (
  productName.startsWith("Apple ") &&
  productName !== "Apple Gift Card" &&
  productName !== "Apple Music"
) {
  heroImageSrc = imageFor["Apple Gift Card"];
}
    const pageHTML = `
      <button class="back-btn" id="product-back-btn">Back</button>
      <div class="product-hero">
        <div class="hero-img-wrap"><img src="${heroImageSrc || imageFor['Google Play Gift Card']}" alt="${escapeHTML(productName)} logo" /></div>
        <div class="hero-title">${escapeHTML(productName)}</div>
        ${deviceIconsHtml} 
<div class="button-container">
    <button class="btn btn-outline hero-more" data-product-name="${escapeHTML(productName)}">More Details</button>

    ${[
      "Express Vpn",
      "NordVpn",
      "Surfshark Vpn",
      "HMA VPN"
    ].includes(productName) ? `
<button
  class="btn btn-outline"
  id="vpn-guide-btn"
  type="button"
>
  <span class="vpn-guide-label">
    ဘာရွေးရမလဲမသိရင်နှိပ်ပီးဖတ်ကြည့်ပါ။
  </span>
</button>
    ` : `
      <button class="btn btn-outline" id="why-buy-btn">
        ဘာကြောင့်ဝယ်သင့်တာလဲ
      </button>
    `}
</div>
      </div>
      ${sectionsHTML}
      <section class="popular-section">
        <div class="popular-head">
          <h2 class="popular-title">Popular</h2>
          <div class="popular-underline"></div>
        </div>
        <div class="pop-scroller" id="popular-product"></div>
      </section>`;

    dom.views.product.innerHTML = pageHTML;

// ==================================
// TELEGRAM BOOSTING CUSTOM AMOUNTS
// ==================================
if (productName === "Telegram Boosting") {

  const customBoostBoxes =
    dom.views.product.querySelectorAll(
      ".telegram-boost-custom"
    );

  customBoostBoxes.forEach(box => {

    const section =
      box.dataset.boostSection;

    const unit =
      box.dataset.unit;

    const customId =
      box.dataset.customId;

    const minAmount =
      parseInt(box.dataset.min, 10);

    const maxAmount =
      parseInt(box.dataset.max, 10);

    const input =
      document.getElementById(
        `${customId}-input`
      );

    const priceDisplay =
      document.getElementById(
        `${customId}-price`
      );

    const addBtn =
      document.getElementById(
        `${customId}-add`
      );


    function getTelegramBoostPrice(amount) {

      // =========================
      // POST VIEWS CHEAPEST
      // =========================
      if (section === "Post Views Cheapest") {

        // Existing:
        // 100,000 = 5,000
        // 1,000,000 = 40,000

        if (amount >= 1000000) {
          return 40000;
        }

        return Math.round(
          amount * 0.05
        );
      }


      // =========================
      // POST VIEWS NORMAL
      // =========================
      if (section === "Post Views Normal") {

        // Existing:
        // 1,000 = 500
        // 10,000 = 5,000

        return Math.round(
          amount * 0.5
        );
      }


      // =========================
      // POSITIVE REACTIONS
      // =========================
      if (section === "Positive Reactions") {

        // Existing:
        // 1,000 = 1,000
        // 10,000 = 9,000

        if (amount >= 10000) {
          return Math.round(
            amount * 0.9
          );
        }

        return amount;
      }


      // =========================
      // NEGATIVE REACTIONS
      // =========================
      if (section === "Negative Reactions") {

        // Existing:
        // 1,000 = 1,000
        // 10,000 = 9,000

        if (amount >= 10000) {
          return Math.round(
            amount * 0.9
          );
        }

        return amount;
      }


      // =========================
      // CUSTOM REACTIONS
      // =========================
      if (section === "Custom Reactions") {

        // Existing:
        // 1,000 = 1,000

        return amount;
      }


      // =========================
      // MEMBERS NORMAL
      // =========================
      if (section === "Members Normal") {

        // Existing:
        // 1,000 = 5,000

        return Math.round(
          amount * 5
        );
      }


      // =========================
      // MEMBERS PREMIUM
      // =========================
      if (section === "Members Premium") {

        // Existing:
        // 1,000 = 15,000

        return Math.round(
          amount * 15
        );
      }


      return 0;
    }


    input.addEventListener(
      "input",
      () => {

        const amount =
          parseInt(input.value, 10);

        if (
          !amount ||
          amount < minAmount ||
          amount > maxAmount
        ) {

          priceDisplay.textContent =
            "0 Kyats";

          addBtn.style.backgroundColor =
            "#ff4444";

          addBtn.textContent =
            `Limit: ${minAmount.toLocaleString()} - ${maxAmount.toLocaleString()}`;

          return;
        }

        const price =
          getTelegramBoostPrice(amount);

        priceDisplay.textContent =
          formatKyats(price);

        addBtn.style.removeProperty(
          "background-color"
        );

        addBtn.textContent =
          "Add to Cart";
      }
    );


    addBtn.addEventListener(
      "click",
      () => {

        const amount =
          parseInt(input.value, 10);

        if (
          !amount ||
          amount < minAmount ||
          amount > maxAmount
        ) {
          return;
        }

        const totalPrice =
          getTelegramBoostPrice(amount);

        const item = {
          product: "Telegram Boosting",
          section: section,
          duration:
            `${amount.toLocaleString()} ${unit}`,
          unitPrice: totalPrice,
          priceText:
            formatKyats(totalPrice)
        };

        addToCart(item);

        input.value = "";

        priceDisplay.textContent =
          "0 Kyats";

        addBtn.style.removeProperty(
          "background-color"
        );

        addBtn.textContent =
          "Added!";

        setTimeout(() => {
          addBtn.textContent =
            "Add to Cart";
        }, 1000);
      }
    );

  });
}
    if (helperDisabledProducts.includes(productName)) {
      removeProductHelper();
    } else {
      initProductHelper(productName);
    }

// =========================
// DOMAIN CHECKERS
// .my.id + Global Domains
// =========================
if (productName === "Domain") {
  // =========================
  // DOMAIN PRICES
  // =========================
  const MY_ID_PRICE_TEXT = "30,000 Kyats";
  const MY_ID_PRICE = 30000;

  const GLOBAL_DOMAIN_PRICES = {
    ".com": {
      text: "15,000 Kyats",
      value: 15000
    },
    ".xyz": {
      text: "15,000 Kyats",
      value: 15000
    },
    ".net": {
      text: "18,000 Kyats",
      value: 18000
    },
    ".org": {
      text: "17,000 Kyats",
      value: 17000
    },
    ".link": {
      text: "17,000 Kyats",
      value: 17000
    }
  };

const GLOBAL_DOMAIN_OUT_OF_STOCK = true;

  // Store the original plan boxes before adding checker boxes.
  const domainPlanBoxes =
    dom.views.product.querySelectorAll(".plan-box");

  const myIdPlanBox =
    domainPlanBoxes.length > 0
      ? domainPlanBoxes[0]
      : null;

  const globalPlanBox =
    domainPlanBoxes.length > 1
      ? domainPlanBoxes[domainPlanBoxes.length - 1]
      : null;

  // =========================
  // .MY.ID CHECKER HTML
  // =========================
  const myIdCheckerHTML = `
    <div class="plan-box" id="domain-checker-box">
      <div class="plan-title">
        Check .my.id Availability
      </div>

      <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
        <label style="font-size:14px; color:#ccc;">
          Enter Domain Name
        </label>

        <div style="display:flex; gap:10px; align-items:center;">
          <input
            id="domain-check-input"
            placeholder="example: bluelamp"
            style="flex:1; min-width:0; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
          />

          <div style="font-weight:800; opacity:.8;">
            .my.id
          </div>
        </div>

        <div style="font-size:14px; font-weight:800; opacity:.85;">
          1 Year — 30,000 Kyats
        </div>

        <button
          id="domain-check-btn"
          class="btn btn-primary"
          style="width:100%;"
        >
          Check
        </button>

        <div
          id="domain-check-result"
          style="font-size:14px;"
        ></div>

        <button
          id="domain-add-btn"
          class="btn btn-primary"
          style="width:100%; display:none;"
        >
          Add to Cart
        </button>
      </div>
    </div>
  `;

  // =========================
  // GLOBAL CHECKER HTML
  // =========================
  const globalCheckerHTML = `
  <style>
  #global-domain-extension-btn,
  .global-domain-option {
    -webkit-tap-highlight-color: transparent;
    outline: none;
    box-shadow: none;
    -webkit-appearance: none;
    appearance: none;
  }

  #global-domain-extension-btn:focus,
  #global-domain-extension-btn:focus-visible,
  #global-domain-extension-btn:active,
  .global-domain-option:focus,
  .global-domain-option:focus-visible,
  .global-domain-option:active {
    outline: none;
    box-shadow: none;
  }
</style>
    <div class="plan-box" id="global-domain-checker-box">
      <div class="plan-title">
        Check Global Domain Availability
      </div>

      <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
        <label style="font-size:14px; color:#ccc;">
          Enter Domain Name
        </label>

<div style="display:flex; gap:10px; align-items:center;">
<input
  id="global-domain-check-input"
  placeholder="example: bluelamp"
  ${GLOBAL_DOMAIN_OUT_OF_STOCK ? 'disabled' : ''}
    style="flex:1; min-width:0; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
  />

  <div
    id="global-domain-extension-wrap"
    style="position:relative; width:110px; flex-shrink:0;"
  >
<button
  type="button"
  id="global-domain-extension-btn"
  ${GLOBAL_DOMAIN_OUT_OF_STOCK ? 'disabled' : ''}
      style="
        width:100%;
        padding:12px;
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        border-radius:8px;
        border:1px solid rgba(255,255,255,0.2);
        background:#111;
        color:white;
        font-size:16px;
        cursor:pointer;
        -webkit-tap-highlight-color: transparent;
        outline: none;
        box-shadow: none;
      "
    >
      <span id="global-domain-extension-text">.com</span>
      <span
        id="global-domain-extension-arrow"
        style="
          display:inline-block;
          font-size:12px;
          opacity:.75;
          transition:transform .2s ease;
        "
      >
        ▼
      </span>
    </button>

    <div
      id="global-domain-extension-menu"
      style="
        position:absolute;
        top:calc(100% + 7px);
        right:0;
        width:100%;
        display:none;
        overflow:hidden;
        z-index:1000;
        border-radius:10px;
        border:1px solid rgba(255,255,255,0.18);
        background:#090f1f;
        box-shadow:0 12px 30px rgba(0,0,0,.55);
      "
    >
      <button
        type="button"
        class="global-domain-option"
        data-extension=".com"
        style="width:100%; padding:12px; border:0; border-bottom:1px solid rgba(255,255,255,.08); background:rgba(0,191,255,.16); color:#37c9ff; text-align:left; font-size:15px; cursor:pointer;"
      >
        .com <span style="float:right;">✓</span>
      </button>

      <button
        type="button"
        class="global-domain-option"
        data-extension=".xyz"
        style="width:100%; padding:12px; border:0; border-bottom:1px solid rgba(255,255,255,.08); background:transparent; color:white; text-align:left; font-size:15px; cursor:pointer;"
      >
        .xyz
      </button>

      <button
        type="button"
        class="global-domain-option"
        data-extension=".net"
        style="width:100%; padding:12px; border:0; border-bottom:1px solid rgba(255,255,255,.08); background:transparent; color:white; text-align:left; font-size:15px; cursor:pointer;"
      >
        .net
      </button>

      <button
        type="button"
        class="global-domain-option"
        data-extension=".org"
        style="width:100%; padding:12px; border:0; border-bottom:1px solid rgba(255,255,255,.08); background:transparent; color:white; text-align:left; font-size:15px; cursor:pointer;"
      >
        .org
      </button>

      <button
        type="button"
        class="global-domain-option"
        data-extension=".link"
        style="width:100%; padding:12px; border:0; background:transparent; color:white; text-align:left; font-size:15px; cursor:pointer;"
      >
        .link
      </button>
    </div>
  </div>
</div>

<div
  id="global-domain-selected-price"
  style="font-size:14px; font-weight:800; opacity:.85;"
>
  ${GLOBAL_DOMAIN_OUT_OF_STOCK
    ? 'Out Of Stock'
    : '1 Year — 15,000 Kyats'
  }
</div>

<button
  id="global-domain-check-btn"
  class="btn btn-primary"
  style="width:100%;"
  ${GLOBAL_DOMAIN_OUT_OF_STOCK ? 'disabled' : ''}
>
  ${GLOBAL_DOMAIN_OUT_OF_STOCK
    ? 'Out Of Stock'
    : 'Check'
  }
</button>

        <div
          id="global-domain-check-result"
          style="font-size:14px;"
        ></div>

        <button
          id="global-domain-add-btn"
          class="btn btn-primary"
          style="width:100%; display:none;"
        >
          Add to Cart
        </button>
      </div>
    </div>
  `;

  // =========================
  // INSERT CHECKER BOXES
  // =========================
  if (myIdPlanBox) {
    myIdPlanBox.insertAdjacentHTML(
      "afterend",
      myIdCheckerHTML
    );
  }

  if (globalPlanBox) {
    globalPlanBox.insertAdjacentHTML(
      "afterend",
      globalCheckerHTML
    );
  }

  // =========================
  // .MY.ID ELEMENTS
  // =========================
  const myIdInput =
    document.getElementById("domain-check-input");

  const myIdCheckBtn =
    document.getElementById("domain-check-btn");

  const myIdAddBtn =
    document.getElementById("domain-add-btn");

  const myIdResult =
    document.getElementById("domain-check-result");

  let lastAvailableMyIdDomain = null;

  const renderMyIdResult = (type, text) => {
    const colours = {
      ok: "#00e676",
      bad: "#ff5252",
      warn: "#ffd54f",
      info: "#b0bec5"
    };

    myIdResult.innerHTML = `
      <span style="color:${colours[type] || colours.info}; font-weight:800;">
        ${text}
      </span>
    `;
  };

  const resetMyIdCheck = () => {
    myIdAddBtn.style.display = "none";
    lastAvailableMyIdDomain = null;
  };

  // =========================
  // .MY.ID CHECK BUTTON
  // =========================
  myIdCheckBtn.addEventListener("click", async () => {
    resetMyIdCheck();

    myIdCheckBtn.textContent = "Checking...";
    myIdCheckBtn.disabled = true;
    myIdResult.textContent = "";

    const checkResult =
      await checkMyIdAvailability(myIdInput.value);

    if (checkResult.status === "invalid") {
      renderMyIdResult(
        "warn",
        "Type a valid domain name first"
      );
    } else if (checkResult.status === "available") {
      lastAvailableMyIdDomain = checkResult.domain;

      renderMyIdResult(
        "ok",
        `${checkResult.domain} is Available ✓`
      );

      myIdAddBtn.style.display = "block";
    } else if (checkResult.status === "taken") {
      renderMyIdResult(
        "bad",
        `${checkResult.domain} is Taken ✕`
      );
    } else {
      renderMyIdResult(
        "warn",
        "Can't check right now (blocked/offline)"
      );
    }

    myIdCheckBtn.textContent = "Check";
    myIdCheckBtn.disabled = false;
  });

  myIdInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      myIdCheckBtn.click();
    }
  });

  myIdInput.addEventListener("input", () => {
    resetMyIdCheck();
    myIdResult.textContent = "";
  });

  // =========================
  // .MY.ID ADD TO CART
  // =========================
  myIdAddBtn.addEventListener("click", () => {
    if (!lastAvailableMyIdDomain) {
      return;
    }

    const item = {
      product: "Domain",
      section: "My.ID/my.id",
      duration: `${lastAvailableMyIdDomain} (1 Year)`,
      unitPrice: MY_ID_PRICE,
      priceText: MY_ID_PRICE_TEXT
    };

    addToCart(item);

    myIdAddBtn.textContent = "Added!";

    setTimeout(() => {
      myIdAddBtn.textContent = "Add to Cart";
    }, 900);
  });

  // =========================
  // GLOBAL DOMAIN ELEMENTS
  // =========================
  const globalInput =
    document.getElementById("global-domain-check-input");

const globalExtensionWrap =
  document.getElementById(
    "global-domain-extension-wrap"
  );

const globalExtensionBtn =
  document.getElementById(
    "global-domain-extension-btn"
  );

const globalExtensionText =
  document.getElementById(
    "global-domain-extension-text"
  );

const globalExtensionArrow =
  document.getElementById(
    "global-domain-extension-arrow"
  );

const globalExtensionMenu =
  document.getElementById(
    "global-domain-extension-menu"
  );

const globalExtensionOptions =
  document.querySelectorAll(
    ".global-domain-option"
  );

const globalPriceDisplay =
  document.getElementById(
    "global-domain-selected-price"
  );

let selectedGlobalExtension = ".com";

  const globalCheckBtn =
    document.getElementById("global-domain-check-btn");

  const globalAddBtn =
    document.getElementById("global-domain-add-btn");

  const globalResult =
    document.getElementById("global-domain-check-result");

  let lastAvailableGlobalDomain = null;
  let lastAvailableGlobalExtension = null;

  const renderGlobalResult = (type, text) => {
    const colours = {
      ok: "#00e676",
      bad: "#ff5252",
      warn: "#ffd54f",
      info: "#b0bec5"
    };

    globalResult.innerHTML = `
      <span style="color:${colours[type] || colours.info}; font-weight:800;">
        ${text}
      </span>
    `;
  };

  const resetGlobalCheck = () => {
    globalAddBtn.style.display = "none";
    lastAvailableGlobalDomain = null;
    lastAvailableGlobalExtension = null;
  };

const updateGlobalPrice = () => {
  const selectedPrice =
    GLOBAL_DOMAIN_PRICES[
      selectedGlobalExtension
    ];

  globalPriceDisplay.textContent =
    `1 Year — ${selectedPrice.text}`;

  resetGlobalCheck();
  globalResult.textContent = "";
};

// =========================
// CUSTOM EXTENSION DROPDOWN
// =========================
const closeGlobalExtensionMenu = () => {
  globalExtensionMenu.style.display = "none";
  globalExtensionArrow.style.transform =
    "rotate(0deg)";
  
  globalExtensionBtn.blur();
};

const openGlobalExtensionMenu = () => {
  globalExtensionMenu.style.display = "block";
  globalExtensionArrow.style.transform =
    "rotate(180deg)";
};

globalExtensionBtn.addEventListener(
  "click",
  event => {
    event.stopPropagation();

    const isOpen =
      globalExtensionMenu.style.display ===
      "block";

    if (isOpen) {
      closeGlobalExtensionMenu();
    } else {
      openGlobalExtensionMenu();
    }
  }
);

globalExtensionOptions.forEach(option => {
  option.addEventListener("click", event => {
    event.stopPropagation();

    selectedGlobalExtension =
      option.dataset.extension;

    globalExtensionText.textContent =
      selectedGlobalExtension;

    globalExtensionOptions.forEach(item => {
      const isSelected =
        item.dataset.extension ===
        selectedGlobalExtension;

      item.style.background = isSelected
        ? "rgba(0,191,255,.16)"
        : "transparent";

      item.style.color = isSelected
        ? "#37c9ff"
        : "white";

      item.innerHTML = isSelected
        ? `${item.dataset.extension}<span style="float:right;">✓</span>`
        : item.dataset.extension;
    });

    closeGlobalExtensionMenu();
    updateGlobalPrice();
    option.blur();
  });
});

document.addEventListener("click", event => {
  if (
    !globalExtensionWrap.contains(event.target)
  ) {
    closeGlobalExtensionMenu();
  }
});
  // =========================
  // GLOBAL CHECK BUTTON
  // =========================
globalCheckBtn.addEventListener("click", async () => {

  if (GLOBAL_DOMAIN_OUT_OF_STOCK) {
    resetGlobalCheck();

    renderGlobalResult(
      "bad",
      "Global Domain is currently Out Of Stock"
    );

    return;
  }

  resetGlobalCheck();
    globalCheckBtn.textContent = "Checking...";
    globalCheckBtn.disabled = true;
    globalResult.textContent = "";

const selectedExtension =
  selectedGlobalExtension;

const checkResult =
  await checkGlobalDomainAvailability(
    globalInput.value,
    selectedExtension
  );

    if (checkResult.status === "invalid") {
      renderGlobalResult(
        "warn",
        "Type a valid domain name first"
      );
    } else if (checkResult.status === "available") {
      lastAvailableGlobalDomain =
        checkResult.domain;

      lastAvailableGlobalExtension =
        selectedExtension;

      renderGlobalResult(
        "ok",
        `${checkResult.domain} is Available ✓`
      );

      globalAddBtn.style.display = "block";
    } else if (checkResult.status === "taken") {
      renderGlobalResult(
        "bad",
        `${checkResult.domain} is Taken ✕`
      );
    } else {
      renderGlobalResult(
        "warn",
        "Can't check right now (blocked/offline)"
      );
    }

    globalCheckBtn.textContent = "Check";
    globalCheckBtn.disabled = false;
  });

  globalInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      globalCheckBtn.click();
    }
  });

  globalInput.addEventListener("input", () => {
    resetGlobalCheck();
    globalResult.textContent = "";
  });

  // =========================
  // GLOBAL ADD TO CART
  // =========================
globalAddBtn.addEventListener("click", () => {

  if (GLOBAL_DOMAIN_OUT_OF_STOCK) {
    return;
  }

  if (
    !lastAvailableGlobalDomain ||
    !lastAvailableGlobalExtension
  ) {
    return;
  }

    const selectedPrice =
      GLOBAL_DOMAIN_PRICES[
        lastAvailableGlobalExtension
      ];

    const item = {
      product: "Domain",
      section: "Global Domain",
      duration:
        `${lastAvailableGlobalDomain} (1 Year)`,
      unitPrice: selectedPrice.value,
      priceText: selectedPrice.text
    };

    addToCart(item);

    globalAddBtn.textContent = "Added!";

    setTimeout(() => {
      globalAddBtn.textContent = "Add to Cart";
    }, 900);
  });
}

    // --- CUSTOM CALCULATOR LOGIC ---
    const customConf = customConfigs[productName];
    if (customConf) {
      const customHTML = `
        <div class="plan-box">
          <div class="plan-title">Custom Amount (${customConf.min} - ${customConf.max} ${customConf.curr})</div>
          <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
              <label style="font-size:14px; color:#ccc;">Enter Amount</label>
              <div style="display:flex; gap:10px;">
                <input type="number" id="custom-amount-input" min="${customConf.min}" max="${customConf.max}" placeholder="${customConf.min}-${customConf.max}" 
                       style="flex:1; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;">
                <div id="custom-calc-price" style="align-self:center; font-weight:bold; color:#00e676; min-width:100px; text-align:right;">0 Kyats</div>
              </div>
              <button id="btn-add-custom" class="btn btn-primary" style="width:100%;">Add to Cart</button>
          </div>
        </div>`;
      const popularSection = dom.views.product.querySelector('.popular-section');
      popularSection.insertAdjacentHTML('beforebegin', customHTML);
      const input = document.getElementById('custom-amount-input');
      const priceDisplay = document.getElementById('custom-calc-price');
      const addBtn = document.getElementById('btn-add-custom');
      input.addEventListener('input', () => {
        const val = parseFloat(input.value);
        if (!val || val < customConf.min || val > customConf.max) {
          addBtn.style.backgroundColor = '#ff4444';
          addBtn.textContent = `⚠️ Limit: ${customConf.min} - ${customConf.max}`;
          priceDisplay.textContent = "0 Kyats";
        } else {
          addBtn.style.removeProperty('background-color');
          addBtn.textContent = "Add to Cart";
          const price = Math.floor(val * customConf.rate);
          priceDisplay.textContent = formatKyats(price);
        }
      });
      addBtn.addEventListener('click', () => {
        const val = parseFloat(input.value);
        if (!val || val < customConf.min || val > customConf.max) return;
        const price = Math.floor(val * customConf.rate);
        const item = {
          product: productName,
          section: "Custom Amount",
          duration: `${customConf.curr}${val}`,
          unitPrice: price,
          priceText: formatKyats(price)
        };
        addToCart(item);
        addBtn.textContent = "Added!";
        setTimeout(() => addBtn.textContent = "Add to Cart", 1000);
      });
    }

// --- CAPCUT: CUSTOM MONTHS ---
if (productName === "CapCut") {

  const CAPCUT_TEAM_SECTION = "Private Team";
  const CAPCUT_OWNMAIL_SECTION = "Private Own Mail";

  function getCapCutMonthlyBase(section) {
    const plan = productData.CapCut[section]?.find(
      p => p.duration === "1 Month"
    );

    return parseKyats(plan?.price);
  }

  function getCapCutCustomPrice(section, months) {
    const base = getCapCutMonthlyBase(section);

    if (
      !(base > 0) ||
      !Number.isInteger(months) ||
      months < 1 ||
      months > 12
    ) return 0;

    const team = section === CAPCUT_TEAM_SECTION;

    // Minimum monthly price
    const floor = team ? 15000 : 16500;

    // 4 to 9 months
    const middle = team ? 15500 : 17000;

    // Calculate monthly rate
    const rate =
      months <= 3 ? base :
      months <= 9 ? middle :
      floor;

    return months * Math.max(floor, rate);
  }

  function mountCapCutMonthsBox({
    title,
    section,
    inputId,
    priceId,
    buttonId,
    getPrice
  }) {
const html = `
  <div
    class="capcut-custom-months"
    style="
      padding:18px 10px 12px;
      display:flex;
      flex-direction:column;
      gap:10px;
    "
  >

    <div style="
      font-size:14px;
      font-weight:800;
    ">
      ${title}
    </div>

    <label style="
      font-size:12px;
      color:#ccc;
    ">
      Enter Months (1 - 12)
    </label>

    <div style="
      display:flex;
      gap:10px;
      align-items:center;
    ">

      <input
        type="number"
        id="${inputId}"
        min="1"
        max="12"
        placeholder="1-12"
        style="
          flex:1;
          min-width:0;
          padding:12px;
          border-radius:8px;
          border:1px solid rgba(255,255,255,0.2);
          background:rgba(255,255,255,0.05);
          color:white;
          font-size:16px;
        "
      />

      <div
        id="${priceId}"
        style="
          align-self:center;
          font-weight:bold;
          color:#00e676;
          min-width:120px;
          text-align:right;
        "
      >
        0 Kyats
      </div>

    </div>

    <button
      id="${buttonId}"
      class="btn btn-primary"
      style="width:100%;"
    >
      Add to Cart
    </button>

  </div>
`;
const targetPlanBox = Array.from(
  dom.views.product.querySelectorAll("[data-capcut-section]")
).find(box => box.dataset.capcutSection === section);

if (!targetPlanBox) return;

targetPlanBox.insertAdjacentHTML(
  "beforeend",
  html
);

    const input = document.getElementById(inputId);
    const priceDisplay = document.getElementById(priceId);
    const addBtn = document.getElementById(buttonId);

    if (!(getCapCutMonthlyBase(section) > 0)) {
      input.disabled = true;
      input.placeholder = "—";
      priceDisplay.textContent = "Out of stock";
      priceDisplay.style.color = "#ff4444";
      addBtn.disabled = true;
      addBtn.textContent = "Out of stock";
      return;
    }

    input.addEventListener("input", () => {
      const months = Number(input.value);

      if (!getPrice(months)) {
        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = "⚠️ Limit: 1 - 12";
        priceDisplay.textContent = "0 Kyats";
        return;
      }

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Add to Cart";
      priceDisplay.textContent =
        formatKyats(getPrice(months));
    });

    addBtn.addEventListener("click", () => {
      const months = Number(input.value);
      const totalPrice = getPrice(months);
      if (!totalPrice) return;

      const item = {
        product: "CapCut",
        section,
        duration:
          `${months} Month${months > 1 ? "s" : ""}`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      input.value = "";
      priceDisplay.textContent = "0 Kyats";
      addBtn.style.removeProperty("background-color");

      addBtn.textContent = "Added!";

      setTimeout(() => {
        addBtn.textContent = "Add to Cart";
      }, 1000);
    });
  }

  for (const [section, id] of [
    [CAPCUT_TEAM_SECTION, "team"],
    [CAPCUT_OWNMAIL_SECTION, "ownmail"]
  ]) {
    mountCapCutMonthsBox({
      title: `More Months (${section})`,
      section,
      inputId: `capcut-${id}-months-input`,
      priceId: `capcut-${id}-calc-price`,
      buttonId: `btn-add-capcut-${id}-months`,
      getPrice: months => getCapCutCustomPrice(section, months)
    });
  }

}

// --- APPLE MUSIC: CUSTOM MONTHS ---
if (productName === "Apple Music") {

  const APPLE_MUSIC_SECTION = "Private";

  function getAppleMusicCustomPrice(months) {
    if (months >= 1 && months <= 12) {
      return months * 7500;
    }

    return 0;
  }

  const appleMusicHTML = `
    <div class="plan-box">

      <div class="plan-title">
        More Months (Android)
      </div>

      <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">

        <label style="font-size:14px; color:#ccc;">
          Enter Months (1 - 12)
        </label>

        <div style="display:flex; gap:10px;">

          <input
            type="number"
            id="apple-music-months-input"
            min="1"
            max="12"
            placeholder="1-12"
            style="flex:1; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
          />

          <div
            id="apple-music-calc-price"
            style="align-self:center; font-weight:bold; color:#00e676; min-width:120px; text-align:right;"
          >
            0 Kyats
          </div>

        </div>

        <button
          id="btn-add-apple-music-months"
          class="btn btn-primary"
          style="width:100%;"
        >
          Add to Cart
        </button>

      </div>
    </div>
  `;

  const popularSection =
    dom.views.product.querySelector(".popular-section");

  if (popularSection && price10K > 0) {

    popularSection.insertAdjacentHTML(
      "beforebegin",
      globalApiCustomHTML
    );

    const input =
      document.getElementById("apple-music-months-input");

    const priceDisplay =
      document.getElementById("apple-music-calc-price");

    const addBtn =
      document.getElementById("btn-add-apple-music-months");


    input.addEventListener("input", () => {

      const months =
        parseInt(input.value, 10);

      if (!months || months < 1 || months > 12) {

        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = "⚠️ Limit: 1 - 12";
        priceDisplay.textContent = "0 Kyats";

        return;
      }

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Add to Cart";

      priceDisplay.textContent =
        formatKyats(
          getAppleMusicCustomPrice(months)
        );

    });


    addBtn.addEventListener("click", () => {

      const months =
        parseInt(input.value, 10);

      if (!months || months < 1 || months > 12) {
        return;
      }

      const totalPrice =
        getAppleMusicCustomPrice(months);

      const item = {
        product: "Apple Music",
        section: APPLE_MUSIC_SECTION,
        duration:
          `${months} Month${months > 1 ? "s" : ""} (Android)`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      input.value = "";
      priceDisplay.textContent = "0 Kyats";

      addBtn.style.removeProperty("background-color");

      addBtn.textContent = "Added!";

      setTimeout(() => {
        addBtn.textContent = "Add to Cart";
      }, 1000);

    });

  }
}
    
    // --- NETFLIX: CUSTOM MONTHS (UHD ONLY) ---
if (productName === "Netflix") {

  // ✅ EXACT section name from productData
  const UHD_SECTION = "SemiPrivate Premium";
  const FHD_SECTION = "SemiPrivate Standard";

function getNetflixUhdCustomPrice(months) {
  if (months === 1) return 16500;
  if (months === 2) return months * 16000;
  if (months === 3) return months * 15800;
  if (months >= 4) return months * 14000;
  return 0;
}
  function mountNetflixUhdMonthsBox() {
    const html = `
      <div class="plan-box">
        <div class="plan-title">More Months (1 Profile UHD 4K)</div>
        <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
          <label style="font-size:14px; color:#ccc;">Enter Months (1 - 12)</label>

          <div style="display:flex; gap:10px;">
            <input
              type="number"
              id="netflix-uhd-months-input"
              min="1"
              max="12"
              placeholder="1-12"
              style="flex:1; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
            />
            <div id="netflix-uhd-calc-price" style="align-self:center; font-weight:bold; color:#00e676; min-width:120px; text-align:right;">
              0 Kyats
            </div>
          </div>

          <button id="btn-add-netflix-uhd-months" class="btn btn-primary" style="width:100%;">
            Add to Cart
          </button>
        </div>
      </div>
    `;

    const popularSection = dom.views.product.querySelector(".popular-section");
    if (!popularSection) return;
    popularSection.insertAdjacentHTML("beforebegin", html);

    const input = document.getElementById("netflix-uhd-months-input");
    const priceDisplay = document.getElementById("netflix-uhd-calc-price");
    const addBtn = document.getElementById("btn-add-netflix-uhd-months");

    input.addEventListener("input", () => {
      const months = parseInt(input.value, 10);

      if (!months || months < 1 || months > 12) {
        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = "⚠️ Limit: 1 - 12";
        priceDisplay.textContent = "0 Kyats";
      } else {
        addBtn.style.removeProperty("background-color");
        addBtn.textContent = "Add to Cart";
        priceDisplay.textContent = formatKyats(getNetflixUhdCustomPrice(months));
      }
    });

    addBtn.addEventListener("click", () => {
      const months = parseInt(input.value, 10);
      if (!months || months < 1 || months > 12) return;

      const totalPrice = getNetflixUhdCustomPrice(months);

      const item = {
        product: "Netflix",
        section: UHD_SECTION,
        duration: `${months} Month${months > 1 ? "s" : ""}`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      input.value = "";
      priceDisplay.textContent = "0 Kyats";
      addBtn.style.removeProperty("background-color");

      addBtn.textContent = "Added!";
      setTimeout(() => (addBtn.textContent = "Add to Cart"), 1000);
    });
  }
  mountNetflixUhdMonthsBox();
}
   
    // --- TIKTOK OFFICIAL: CUSTOM COINS (like Google Play custom amount) ---
if (productName === "TikTok Official") {
  // Use your existing price as base: 100 Coin = 5,500 Kyats
  const basePriceText = productData["TikTok Official"]?.["Login method"]?.[0]?.price;
  const baseCoinsText = productData["TikTok Official"]?.["Login method"]?.[0]?.duration;

  const basePrice = parseKyats(basePriceText) || 5500; // fallback
  const baseCoinsMatch = String(baseCoinsText || "").match(/(\d+)/);
  const baseCoins = baseCoinsMatch ? parseInt(baseCoinsMatch[1], 10) : 100; // fallback

  // Kyats per coin (example: 5500/100 = 55)
  const kyatsPerCoin = Math.max(1, Math.round(basePrice / baseCoins));

  // You can change these limits if you want
  const MIN_COINS = 100;
  const MAX_COINS = 100000;

  const tiktokCoinsHTML = `
    <div class="plan-box">
      <div class="plan-title">Custom Coins (TikTok Official)</div>
      <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
        <label style="font-size:14px; color:#ccc;">Enter Coins (${MIN_COINS} - ${MAX_COINS})</label>

        <div style="display:flex; gap:10px;">
          <input
            type="number"
            id="tiktok-coins-input"
            min="${MIN_COINS}"
            max="${MAX_COINS}"
            placeholder="${MIN_COINS}-${MAX_COINS}"
            style="flex:1; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
          />
          <div id="tiktok-calc-price" style="align-self:center; font-weight:bold; color:#00e676; min-width:120px; text-align:right;">
            0 Kyats
          </div>
        </div>

        <div style="font-size:12px; opacity:.75; line-height:1.4;">
          Rate: ~${kyatsPerCoin} Kyats / Coin
        </div>

        <button id="btn-add-tiktok-coins" class="btn btn-primary" style="width:100%;">
          Add to Cart
        </button>
      </div>
    </div>
  `;

  const popularSection = dom.views.product.querySelector(".popular-section");
  if (popularSection) {
    popularSection.insertAdjacentHTML("beforebegin", tiktokCoinsHTML);

    const input = document.getElementById("tiktok-coins-input");
    const priceDisplay = document.getElementById("tiktok-calc-price");
    const addBtn = document.getElementById("btn-add-tiktok-coins");

    input.addEventListener("input", () => {
      const coins = parseInt(input.value, 10);

      if (!coins || coins < MIN_COINS || coins > MAX_COINS) {
        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = `⚠️ Limit: ${MIN_COINS} - ${MAX_COINS}`;
        priceDisplay.textContent = "0 Kyats";
        return;
      }

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Add to Cart";

      const totalPrice = coins * kyatsPerCoin;
      priceDisplay.textContent = formatKyats(totalPrice);
    });

    addBtn.addEventListener("click", () => {
      const coins = parseInt(input.value, 10);
      if (!coins || coins < MIN_COINS || coins > MAX_COINS) return;

      const totalPrice = coins * kyatsPerCoin;

      const item = {
        product: "TikTok Official",
        section: "Login method",
        duration: `${coins} Coin`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      // ✅ RESET after add
      input.value = "";
      priceDisplay.textContent = "0 Kyats";
      addBtn.style.removeProperty("background-color");

      addBtn.textContent = "Added!";
      setTimeout(() => (addBtn.textContent = "Add to Cart"), 1000);
    });
  }
}

// =========================
// GLOBAL API: CUSTOM CREDITS
// =========================

const globalApiProducts = [
  "Claude",
  "ChatGPT API",
  "Qwen",
  "DeepSeek"
];

if (globalApiProducts.includes(productName)) {

  const GLOBAL_API_SECTION = "Global API 30Days";

  // Automatically use the existing 10K Credits price
  const plan10K = productData[productName]?.[GLOBAL_API_SECTION]?.find(
    plan => plan.duration === "10K Credits"
  );

  const price10K = parseKyats(plan10K?.price);

  const MIN_CREDITS = 10000;
  const MAX_CREDITS = 1000000;

  const globalApiCustomHTML = `
    <div class="plan-box">

      <div class="plan-title">
        Custom Credit Amount
      </div>

      <div style="
        padding:10px;
        display:flex;
        flex-direction:column;
        gap:10px;
      ">

        <label style="
          font-size:14px;
          color:#ccc;
        ">
          Enter Credits (${MIN_CREDITS.toLocaleString()} - ${MAX_CREDITS.toLocaleString()})
        </label>

        <div style="
          display:flex;
          gap:10px;
        ">

          <input
            type="number"
            id="global-api-credit-input"
            min="${MIN_CREDITS}"
            max="${MAX_CREDITS}"
            step="1"
            placeholder="10000"
            style="
              flex:1;
              padding:12px;
              border-radius:8px;
              border:1px solid rgba(255,255,255,0.2);
              background:rgba(255,255,255,0.05);
              color:white;
              font-size:16px;
            "
          />

          <div
            id="global-api-credit-price"
            style="
              align-self:center;
              font-weight:bold;
              color:#00e676;
              min-width:120px;
              text-align:right;
            "
          >
            0 Kyats
          </div>

        </div>

        <div style="
          font-size:12px;
          opacity:.75;
          line-height:1.4;
        ">
          Example: 10K Credits = enter 10000
        </div>

        <button
          id="btn-add-global-api-credit"
          class="btn btn-primary"
          style="width:100%;"
        >
          Add to Cart
        </button>

      </div>
    </div>
  `;

  const popularSection =
    dom.views.product.querySelector(".popular-section");

  if (popularSection) {

    popularSection.insertAdjacentHTML(
      "beforebegin",
      globalApiCustomHTML
    );

    const input =
      document.getElementById("global-api-credit-input");

    const priceDisplay =
      document.getElementById("global-api-credit-price");

    const addBtn =
      document.getElementById("btn-add-global-api-credit");


    function getGlobalApiCreditPrice(credits) {
      return (credits * price10K) / 10000;
    }


    input.addEventListener("input", () => {

      const credits =
        parseInt(input.value, 10);

const invalid =
  !credits ||
  credits < MIN_CREDITS ||
  credits > MAX_CREDITS;

      if (invalid) {

        addBtn.style.backgroundColor = "#ff4444";

        addBtn.textContent =
          "Limit: 10,000 - 1,000,000";

        priceDisplay.textContent =
          "0 Kyats";

        return;
      }

      addBtn.style.removeProperty(
        "background-color"
      );

      addBtn.textContent =
        "Add to Cart";

      const totalPrice =
        getGlobalApiCreditPrice(credits);

      priceDisplay.textContent =
        formatKyats(totalPrice);

    });


    addBtn.addEventListener("click", () => {

      const credits =
        parseInt(input.value, 10);

if (
  !credits ||
  credits < MIN_CREDITS ||
  credits > MAX_CREDITS
) {
  return;
}

      const totalPrice =
        getGlobalApiCreditPrice(credits);

      const item = {
        product: productName,
        section: GLOBAL_API_SECTION,
        duration: `${credits.toLocaleString()} Credits`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      input.value = "";

      priceDisplay.textContent =
        "0 Kyats";

      addBtn.style.removeProperty(
        "background-color"
      );

      addBtn.textContent =
        "Added!";

      setTimeout(() => {
        addBtn.textContent =
          "Add to Cart";
      }, 1000);

    });

  }
}

// --- ROBLOX: CUSTOM ROBUX AMOUNT ---
if (productName === "Roblox") {
  const MIN_ROBUX = 50;
  const MAX_ROBUX = 100000;

  const basePlan = productData["Roblox"]?.["Robux"]?.find(
    plan => plan.duration === "50 Robux"
  );

  const basePrice = parseKyats(basePlan?.price);

  const popularSection =
    dom.views.product.querySelector(".popular-section");

  if (popularSection && basePrice > 0) {
    const kyatsPerRobux = basePrice / MIN_ROBUX;

    const robuxHTML = `
      <div class="plan-box">
        <div class="plan-title">Custom Robux Amount</div>

        <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">

          <label style="font-size:14px; color:#ccc;">
            Enter Robux (50 - 100,000, multiples of 5)
          </label>

          <div style="display:flex; gap:10px; align-items:center;">

            <input
              type="number"
              id="robux-custom-input"
              min="${MIN_ROBUX}"
              max="${MAX_ROBUX}"
              step="5"
              placeholder="50-100000"
              style="flex:1; min-width:0; width:0; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
            />

            <div
              id="robux-custom-price"
              style="font-weight:bold; color:#00e676; text-align:right; white-space:nowrap;"
            >
              0 Kyats
            </div>

          </div>

          <div style="font-size:12px; opacity:.75;">
            Rate: ${kyatsPerRobux.toLocaleString("en-US")} Kyats / Robux
          </div>

          <button
            id="btn-add-robux-custom"
            class="btn btn-primary"
            style="width:100%;"
          >
            Add to Cart
          </button>

        </div>
      </div>
    `;

    popularSection.insertAdjacentHTML(
      "beforebegin",
      robuxHTML
    );

    const input =
      document.getElementById("robux-custom-input");

    const priceDisplay =
      document.getElementById("robux-custom-price");

    const addBtn =
      document.getElementById("btn-add-robux-custom");

    const isValid = amount =>
      Number.isInteger(amount) &&
      amount >= MIN_ROBUX &&
      amount <= MAX_ROBUX &&
      amount % 5 === 0;

    const getPrice = amount =>
      Math.round(amount * kyatsPerRobux);

    input.addEventListener("input", () => {
      const amount = Number(input.value);

      if (!isValid(amount)) {
        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = "Use multiples of 5 (50 - 100,000)";
        priceDisplay.textContent = "0 Kyats";
        return;
      }

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Add to Cart";

      priceDisplay.textContent =
        formatKyats(getPrice(amount));
    });

    addBtn.addEventListener("click", () => {
      const amount = Number(input.value);

      if (!isValid(amount)) return;

      const totalPrice = getPrice(amount);

      addToCart({
        product: "Roblox",
        section: "Robux",
        duration: `${amount} Robux`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      });

      input.value = "";
      priceDisplay.textContent = "0 Kyats";

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Added!";

      setTimeout(() => {
        if (input.value === "") {
          addBtn.textContent = "Add to Cart";
        }
      }, 1000);
    });
  }
}
    
    // --- TELEGRAM STAR: CUSTOM STARS (like TikTok custom coins) ---
if (productName === "Telegram Star") {
  // Base: use your existing "50 Stars" price as reference
  const basePriceText = productData["Telegram Star"]?.["Stars"]?.[0]?.price;      // e.g. "3,800 Kyats"
  const baseStarsText = productData["Telegram Star"]?.["Stars"]?.[0]?.duration;   // e.g. "50 Stars"

  const basePrice = parseKyats(basePriceText) || 3800; // fallback
  const baseStarsMatch = String(baseStarsText || "").match(/(\d+)/);
  const baseStars = baseStarsMatch ? parseInt(baseStarsMatch[1], 10) : 50; // fallback

  // Kyats per star (3800/50 = 76)
  const kyatsPerStar = Math.max(1, Math.round(basePrice / baseStars));

  // Limits (you can adjust)
  const MIN_STARS = 50;
  const MAX_STARS = 100000;

  const tgStarsHTML = `
    <div class="plan-box">
      <div class="plan-title">Custom Stars Amount</div>
      <div style="padding:10px; display:flex; flex-direction:column; gap:10px;">
        <label style="font-size:14px; color:#ccc;">Enter Stars (${MIN_STARS} - ${MAX_STARS})</label>

        <div style="display:flex; gap:10px;">
          <input
            type="number"
            id="tg-stars-input"
            min="${MIN_STARS}"
            max="${MAX_STARS}"
            placeholder="${MIN_STARS}-${MAX_STARS}"
            style="flex:1; padding:12px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.05); color:white; font-size:16px;"
          />
          <div id="tg-stars-calc-price" style="align-self:center; font-weight:bold; color:#00e676; min-width:120px; text-align:right;">
            0 Kyats
          </div>
        </div>

        <div style="font-size:12px; opacity:.75; line-height:1.4;">
          Rate: ~${kyatsPerStar} Kyats / Star (based on ${baseStars} Stars = ${basePrice.toLocaleString("en-US")} Kyats)
        </div>

        <button id="btn-add-tg-stars" class="btn btn-primary" style="width:100%;">
          Add to Cart
        </button>
      </div>
    </div>
  `;

  const popularSection = dom.views.product.querySelector(".popular-section");
  if (popularSection) {
    popularSection.insertAdjacentHTML("beforebegin", tgStarsHTML);

    const input = document.getElementById("tg-stars-input");
    const priceDisplay = document.getElementById("tg-stars-calc-price");
    const addBtn = document.getElementById("btn-add-tg-stars");

    input.addEventListener("input", () => {
      const stars = parseInt(input.value, 10);

      if (!stars || stars < MIN_STARS || stars > MAX_STARS) {
        addBtn.style.backgroundColor = "#ff4444";
        addBtn.textContent = `⚠️ Limit: ${MIN_STARS} - ${MAX_STARS}`;
        priceDisplay.textContent = "0 Kyats";
        return;
      }

      addBtn.style.removeProperty("background-color");
      addBtn.textContent = "Add to Cart";

      const totalPrice = stars * kyatsPerStar;
      priceDisplay.textContent = formatKyats(totalPrice);
    });

    addBtn.addEventListener("click", () => {
      const stars = parseInt(input.value, 10);
      if (!stars || stars < MIN_STARS || stars > MAX_STARS) return;

      const totalPrice = stars * kyatsPerStar;

      const item = {
        product: "Telegram Star",
        section: "Stars",
        duration: `${stars} Stars`,
        unitPrice: totalPrice,
        priceText: formatKyats(totalPrice)
      };

      addToCart(item);

      // ✅ RESET after add
      input.value = "";
      priceDisplay.textContent = "0 Kyats";
      addBtn.style.removeProperty("background-color");

      addBtn.textContent = "Added!";
      setTimeout(() => (addBtn.textContent = "Add to Cart"), 1000);
    });
  }
}
    renderPopular("popular-product", productName);
    showView('product');
    window.scrollTo(0, 0);
  }

  // --- Render Region Grid for Gift Cards ---
  function renderRegionalSelector(productName, regions) {
    const pageHTML = `
      <button class="back-btn" id="product-back-btn">Back</button>
      <div class="product-hero">
        <div class="hero-img-wrap"><img src="${imageFor[productName]}" alt="${escapeHTML(productName)} logo" /></div>
        <div class="hero-title">${escapeHTML(productName)}</div>
        <div class="hero-subtitle" style="opacity:0.8; margin-bottom:10px;">Select Region</div>
      </div>
        
      <div class="grid region-grid">
        ${regions.map(region => `
            <div class="card tap" data-product-name="${escapeHTML(region.name)}">
                <img src="${region.img}" alt="${escapeHTML(region.name)}">
            </div>
        `).join('')}
      </div>
      `;

    dom.views.product.innerHTML = pageHTML;
    showView('product');
    window.scrollTo(0, 0);
  }

  /* =========================
      CHECKOUT FLOW
      ========================= */
  const paymentInfoBlock = `\n\nWe only accept KBZpay & Wave pay\nWe only use this number for both Payments\nKBZpay-09771664207\n(Name MyinMyintMaw)\nWave - 09771664207\n(Name MyinMyintMaw)\n\nWATCH OUT FOR SCAMMER!!`;
  const generalDetailsBlock = `\n\nWe only accept KBZpay & Wave pay\nWe only use this number for both Payments\nKBZpay-09771664207\n(Name MyinMyintMaw)\nWave - 09771664207\n(Name MyinMyintMaw)\n\nWATCH OUT FOR SCAMMER!!`;

function renderPaymentMethodsBlock() {
  return `
    <div class="payment-methods-card">

      <div class="payment-methods-head">
        <div class="payment-methods-title">
          Payment Methods
        </div>

        <div class="payment-methods-subtitle">
          We Only use these Payments
        </div>
      </div>

      <div class="payment-methods-grid">

        <div class="payment-method-item">
          <div class="payment-method-logo">
            <img src="./kbzpay.png" alt="KBZPay">
          </div>

          <div class="payment-method-info">
            <div class="payment-method-name">KBZPay</div>
            <div class="payment-method-number">09771664207</div>
            <div class="payment-method-owner">MyinMyintMaw</div>
          </div>
        </div>

        <div class="payment-method-item">
          <div class="payment-method-logo">
            <img src="./wavepay.png" alt="Wave Pay">
          </div>

          <div class="payment-method-info">
            <div class="payment-method-name">Wave Pay</div>
            <div class="payment-method-number">09771664207</div>
            <div class="payment-method-owner">MyinMyintMaw</div>
          </div>
        </div>

      </div>

      <div class="payment-scam-warning">
        <div class="payment-scam-icon">⚠️</div>

        <div class="payment-scam-text">
          <strong>Watch out for scammers.</strong>
          <span>
            We only accept payments shown above.
          </span>
        </div>
      </div>

    </div>
  `;
}
  
  const expressVpnShareNoteBase = `
တခါတလေအကောင့်ကထွက်တာမျိုးနေဖြစ်နိုင်တယ်but ပြန်ဝင်လို့ရပါတယ်

ပီးတော့စဝယ်တဲ့ရက်ကနေ premium ရက် 25ကနေ 31ရက်ကြားက stock ရှိတာရမာပါ။
`;
  const chatGptWarrantyNote = `$20≈$30နဲ့ဝယ်တဲ့ဟာတေမမဟုတ်ရင် Deactivate errorဖြစ်နိုင်လို့ warranty အနေနဲ့ဖြစ်ခဲ့ရင် 1ခုအသစ်ပြန်လဲပေးမာပါ တခါပဲလဲပေးမာမလို့အဆင်ပြေမယူပေးပါ။`;
  const netflixUhdNote = `Subscription: Premium UHD
•Ultra HD (4K) video quality
•HDR support (on compatible titles/devices)
•Best audio quality (including Dolby Atmos on some titles/devices)
•Download on multiple devices (highest limit vs other plans)
•Works on all devices (TV, phone, tablet, laptop)
•Includes full Netflix library (movies, series, originals)`;

  const moreDetailsByProduct = {
    "CapCut": `Share
One device only. PC, Laptop မရပါ။
ဖုန်းတလုံးပဲသုံးလို့ရပါတယ် Android or iOS
• Pro Subscription warranty 25 Days.
Account Limit 1x Replacement.
(we fully renew if Pro stops)

Private Individual
2 to 3 devices.
Full warranty for Pro Subscription.
ကုန်ရင်လဲ တစ်လ 16,500Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။

Private Team
2 to 3 devices.
Full warranty for the entire plan duration.
ကုန်ရင်လဲ တစ်လ 16,500Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။

Private Own Mail
2 to 3 devices.
Full warranty for the entire plan duration.
ကုန်ရင်လဲ တစ်လ 18,000Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။` + generalDetailsBlock,
"Telegram Boosting": `Post Views Cheapest
Channel & Group Post Only!
No Warranty.
Waiting Time 2 to 7 Days.

Post Views Normal
Channel & Group Post Only!
1 Year Warranty.
Waiting Time 1Hour to 3 Days.

Positive Reactions
This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.

Negative Reactions
This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.

Custom Reactions
This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.

Members Normal
30 Days Warranty.
Waiting Time 1Hour to 3 Days.

Members Premium
365 Days Warranty.
Waiting Time 1Hour to 3 Days.` + generalDetailsBlock,
    "AlightMotion": `Share
Full warranty for 6Months
Covers premium subscription errors.
Share Plan ရော Private Plan တေရောကဝင်ရတာရှုပ်ပါတယ်။ တချို့ဖုန်းတေဆိုဝင်မရတာတေဘာတေထိဖြစ်တတ်ပါတယ်။ အဲ့တာကအကောင့်ကဖြစ်တာမဟုတ်ပဲ Device တေကလက်မခံတာမလို့ပြန်မလဲပေးပါဘူး။ အဲ့တာကြောင့် No Error ဖြစ်တဲ့ OwnMail ဝယ်တာကပိုကောင်းပါတယ်။


Private
Full warranty for full duration
8 devices max
Private က Tempmailနဲ့လုပ်ထားတာပါ။
Full Warranty က 1Yearအတွင်းတခုခုဖြစ်ရင်တခါပြန်လဲပေးပါတယ်။
Share Plan ရော Private Plan တေရောကဝင်ရတာရှုပ်ပါတယ်။ တချို့ဖုန်းတေဆိုဝင်မရတာတေဘာတေထိဖြစ်တတ်ပါတယ်။ အဲ့တာကအကောင့်ကဖြစ်တာမဟုတ်ပဲ Device တေကလက်မခံတာမလို့ပြန်မလဲပေးပါဘူး။ အဲ့တာကြောင့် No Error ဖြစ်တဲ့ OwnMail ဝယ်တာကပိုကောင်းပါတယ်။

Private (Own Mail)
Full warranty for full duration
8 devices max
Gmail and password ပေးရပါတယ်။
Google အကောင့်ရဲ့ Password ပါ။
Alight Motion မာထားမဲ့ Password မဟုတ်ပါဘူး။
Google အကောင့်ကိုဝင်ပီးလုပ်ပေးရမာပါ။` + generalDetailsBlock,
"Claude": `Global API 30Days
API Provider : OpenAI Compatible
Duration : 1Month` + generalDetailsBlock,
"ChatGPT API": `Global API 30Days
API Provider : OpenAI Compatible
Duration : 1Month` + generalDetailsBlock,
"Qwen": `Global API 30Days
API Provider : OpenAI Compatible
Duration : 1Month` + generalDetailsBlock,
"DeepSeek": `Global API 30Days
API Provider : OpenAI Compatible
Duration : 1Month` + generalDetailsBlock,
"Wink": `Share
One device only
25 Days warranty.
Share Plan မို့လို့အနဲဆုံး 25 Days to အများဆုံး 30 Days ရမာပါ။

Private VIP
Full warranty for full duration.
3 devices max.

Private VIP Plus
Full warranty for full duration.
3 devices max.

Private (Own Mail)
Full warranty for full duration` + generalDetailsBlock,
"Grok": `OwnMail Plus
Official Subscription.
Can Renew.
Full warranty.

OwnMail Premium
Official Subscription.
Can Renew.
Full warranty.` + generalDetailsBlock,
    "Meitu": `Private SVIP
    Some iOS Device Might not work.
    5 Days Warranty.
    
    Private VIP
    Full warranty.
    3 devices max.
    ကုန်ရင်လဲသက်တန်းတိုးလို့ရပါတယ်။
    OwnMail VIP
    Full warranty.
    3 devices max.
    OwnMail ဝယ်တာမလို့ Account password ပေးဖို့လိုပါတယ်။ Account မရှိရင်တော့ ဒီကဖွင့်ပေးပါတယ်။
    ကုန်ရင်လဲသက်တန်းတိုးလို့ရပါတယ်။` + generalDetailsBlock,
    "PicsArt": `Share
Full warranty for full duration
One device only
Sharingမို့လို့ Edit history တေတခြား Shareဝယ်တဲ့သူတေနဲ့အကုန်မြင်နေမာပါ။
အဆင်ပြေတယ်ဆိုမသာယူပါ။

Private
Full warranty for full duration
Up to 5 devices` + generalDetailsBlock,
    "Canva": `Share Business
15 Days warranty

Own Mail
Education edition (limited features). 5 Months Warranty.
Waiting time up to 24 Hours.

OwnMail Private Business
Full warranty
Up to 100 accounts via invite email
Canva Account တေက device limit ကန့်သတ်ချက်မရှိလို့ကြိုက်သလောက်သုံးလို့ရပါတယ် email တခုကို။

Private Pro
Full warranty` + generalDetailsBlock,
    "VSCO": `Share\nFull warranty for full duration\nOne device only` + generalDetailsBlock,
    "PhotoRoom": `Private Full Warranty.` + generalDetailsBlock,
    "Remini": `Private Full Warranty.
    Remini Official Website မာသုံးရမာပါ။ App မာသုံးရမာမဟုတ်ပါဘူး။` + generalDetailsBlock,
    "NordVpn": `Private
    Full Warranty.
    Up to 6 Devices.` + generalDetailsBlock,
    "Express Vpn": `Private
    Full warranty for full duration
    Up to 9 devices: 8 Phones & 1 PC or Laptop` + generalDetailsBlock,
    "Surfshark Vpn": `Share Mobile
Full Warranty.
One Mobile device only.
Android & iOS

Share MacBook
Full Warranty.
One device only.

Share Linux
Full Warranty.
One device only.` + generalDetailsBlock,
    "Windows License": `100% original license\nSupports 32/64-bit\nOriginal retail key` + generalDetailsBlock,
    "Microsoft 365": `Private
Microsoft 365 ရဲ့ Personal Subscription ပါ။ OwnMail လို့ရေးမထားတာမလို့ဒီကအကောင့်ပေးတာပါ။ စာသေချာဖတ်ပီးမယူပေးကြပါဗျ။ Max 5 Devices လောက်ထိသုံးလို့ရပါတယ်။

Own Mail Invite
ဝယ်သူရဲ့ Email ကို Invite ပေးတာပါ။ Family Subscription ပါ။ Share သဘောပုံစံပဲဖြစ်လို့ 1 Month ဆိုရင် 20 Days to 30Days အထိ Random ရမာပါ။ ဥပမာ ကိုယ်က 1 ရက်နေ့ကဝယ်တာဆိုရင် 20 ရက်နေ့ကနေ 30 ရက်နေ့ထိကြားကပဲရမယ်ပြောတာပါ။

Private Head
Microsoft 365 ရဲ့ Family Subscription ပါ။ ကျနော်ပေးမဲ့ Head အကောင့်အပါအဝင်တခြား email 5ခုလုံးက(Word, Excel, etc.) and 1TB of OneDrive storageစတဲ့ Microsoft Family မာပါတဲ့ features တေအကုန်သုံးလို့ရသွားမာပါ။` + generalDetailsBlock,
    "Netflix": `SemiPrivate Premium
Own 1 profile you can use 2 devices.
Tv Support.
Full Warranty.` + generalDetailsBlock,
    "Roblox": `Robux
Username ပဲပေးရမာပါ။
GP Join, Account Password ပေးတာတေဘာမလုပ်စရာမလိုပါဘူး။
Waiting Time 1 to 5 Minutes.` + generalDetailsBlock,
"Discord": `Private Trial
This Plan can only be used on accounts that are at least one month old.
The account have to never subscribed to Discord Nitro nor Nitro Basic. 

Private Nitro
OwnMail Priavte, Login Plan
Official Method.
Full Warranty.
Official Subscription ကိုဝယ်တာဖြစ်လို့ ကုန်ရင်သက်တန်းတိုးလို့ရပါတယ်။

Private Basic
OwnMail Priavte, Login Plan
Official Method.
Full Warranty.
Official Subscription ကိုဝယ်တာဖြစ်လို့ ကုန်ရင်သက်တန်းတိုးလို့ရပါတယ်။

Sever Boost
Full Warranty.` + generalDetailsBlock,
    "Disney+": `Plan Basic (Limited Screen)
Sharing up to 6 users.

Plan Premium (No Limit)
Sharing up to 3 users with full control, no screen limits.` + generalDetailsBlock,
    "HBO Max": `HBO MAX (Premium) 1 Month
1P 2U: 1 Profile / 2 Users
Semiprivate: 1 Profile / Semi-Private

Private Whole Account Standard(1 Month)
5 Profile

Private Whole Account Premium(1 Month)
5 Profile` + generalDetailsBlock,
    "Prime Video": `Share\nFull warranty • One device only\n\nPrivate\nFull warranty • Up to 3 devices` + generalDetailsBlock,
    "Spotify": `OwnMail Student Subscription
Full Warranty.
Official Plan.
Can use up to 3 Devices.

Private Family Subscription
Full Warranty.
Can use up to 3 Devices.` + generalDetailsBlock,
    "Apple Music": `Individual Plan
Only for Android.
This did not work on iOS.
Full warranty.
Renewလို့ရပါတယ်။သက်တန်းတိုးရင်တော့တစ်လကို8,500Ksပါ။` + generalDetailsBlock,
    "Qobuz": `Private
Recommend for iOS device
Full warranty.` + generalDetailsBlock,
    "Tidal Music": `Private
Full warranty.` + generalDetailsBlock,
    "Google One": `Private (own mail)\nIncludes GeminiVeo3 AI + premium features\nFull warranty.` + generalDetailsBlock,
    "Google Drive": `Private (own mail)\nFull warranty.` + generalDetailsBlock,
    "TeraBox": `Sharing (2TB)
Shared account. One device only.
Full warranty for plan duration.` + generalDetailsBlock,
    "ChatGPT": `Private OwnMail Go Subscription
Official Plan.
Full Warranty.
Up to 5 Devices.

Share Go Subscription
Official Plan.
25 Days Warranty.
1 Device Only.
Share Plan ဒီကပေးတဲ့အကောင့်ထဲမာဝင်သုံးရမာပါ။ ဝယ်သူရဲ့အကောင့်လုံးဝမဟုတ်ပါဘူး။

Private OwnMail Plus Subscription
Official Plan.
Full Warranty.
Up to 5 Devices.` + generalDetailsBlock,
    "gojoeeh": `Personal Plus (Private)
Up to 5 devices (not recommended)
${chatGptWarrantyNote}

Business Plus - Invite Own Email
1 device
ဒါကကိုယ်သုံးနေတဲ့ Emailကို GPT Plus ပြောင်းပေးတာဖြစ်ပီး history ကလဲကိုယ့်အကောင့်ပဲမို့ private history နဲ့သုံးရမာပါ။
${chatGptWarrantyNote}

Business Plus Own
Can invite 4 Email
${chatGptWarrantyNote}

Business Plus Own(Full Warranty)
Full Warranty for full duration. Deactivateဖြစ်လဲတစ်လပြည့်တဲ့ထိလဲပေးမာပါ။` + generalDetailsBlock,
    "Gemini Pro": `OwnMail Invite Pro
ဒါကကိုယ့်ရဲ့ Google Account ကို Pro Subscription ထည့်ပေးတာပါ။ Password က MM Region ဆိုရင်ပေးစရာမလိုပါဘူး။ မဟုတ်လို့ Join မရတာမျိုးဖြစ်ခဲ့ရင်တော့အကောင့်ထဲဝင်လုပ်ပေးရမာမလို့ Password ပေးရပါတယ်။ 5 Minutes လောက်ပဲကြာတာပါ။ Full warranty.

OwnMail Invite Plus
ဒါကကိုယ့်ရဲ့ Google Account ကို Plus Subscription ထည့်ပေးတာပါ။ Password က MM Region ဆိုရင်ပေးစရာမလိုပါဘူး။ မဟုတ်လို့ Join မရတာမျိုးဖြစ်ခဲ့ရင်တော့အကောင့်ထဲဝင်လုပ်ပေးရမာမလို့ Password ပေးရပါတယ်။ 5 Minutes လောက်ပဲကြာတာပါ။ Full warranty.

Head(Can Invite 5 Email)
Includes 5,000GB Google storage• Unlimited devices
ဒါမဲ့ဝယ်ရင်စစချင်းသိထားရမာတေရှိပါတယ်။ Admin ပြောပြပါလိမ့်မယ်။
3 Months (Full Warranty) — 3 Months လုံး Full Warranty ပေးပါတယ်။` + generalDetailsBlock,
    "Flow AI": `OwnMail Invite Pro
Flow Ai ဆိုတာက Google One Pro တို့ Gemini Pro ဝယ်ရင်အလိုလိုပါပါတယ်။ Same Plan လို့ပြောတာပါ။ Invite Plan မို့လို့ Ai Credit တစ်လ 1,000 ကိုတော့ Share Use ရမာပါ။ အသေးစိတ်ကို Plan Explain ထဲမာထည့်ပေးထားပါတယ်။ Full warranty.

OwnMail Invite Plus
Flow Ai ဆိုတာက Google One Plus တို့ Gemini Plus ဝယ်ရင်အလိုလိုပါပါတယ်။ Same Plan လို့ပြောတာပါ။ Invite Plan မို့လို့ Ai Credit တစ်လ 200 ကိုတော့ Share Use ရမာပါ။ အသေးစိတ်ကို Plan Explain ထဲမာထည့်ပေးထားပါတယ်။ Full warranty.` + generalDetailsBlock,

"NotebookLM": `OwnMail Invite Pro
NotebookLM ဆိုတာက Google One Pro တို့ Gemini Pro ဝယ်ရင်အလိုလိုပါပါတယ်။ Same Plan လို့ပြောတာပါ။ အဲ့တာကြောင့်ကိုယ်က Gemini Pro or Google One Pro ဝယ်ထားတာရှိရင်ထက်ဝယ်စရာမလိုပါဘူး။ Full warranty.

OwnMail Invite Plus
NotebookLM ဆိုတာက Google One Plus တို့ Gemini Plus ဝယ်ရင်အလိုလိုပါပါတယ်။ Same Plan လို့ပြောတာပါ။ အဲ့တာကြောင့်ကိုယ်က Gemini Plus or Google One Plus ဝယ်ထားတာရှိရင်ထက်ဝယ်စရာမလိုပါဘူး။ Full warranty.` + generalDetailsBlock,
    "Claude Opus": `Private API Key\nFull warranty` + generalDetailsBlock,
    "Zoom": `Full warranty.\nAll pro features unlock.\nCan use 2-5 devices.` + generalDetailsBlock,
    "Muse Ai": `Private
    1 Month Warranty.
    
    OwnMail
    1 Month Warranty.` + generalDetailsBlock,
    "YouTube Premium": `Private (Individual Plan)
Full warranty For Premium Subscription.
Full Warranty For Account Disable Error.
No Warranty For Phone Verify.
Including YouTube music.
ဒီက ပေးတဲ့အကောင့်ကို ဝင်သုံးရမာပါ။
မရှင်းတာရှိရင် Plan section မာရှင်းပြထားတာကိုသေချာပြန်ကြည့်ပေးပါ။` + generalDetailsBlock,
    "YouTube Music": `Private (Individual Plan)
Full warranty For Premium Subscription.
Full Warranty For Account Disable Error.
No Warranty For Phone Verify.
ဒီက ပေးတဲ့အကောင့်ကို ဝင်သုံးရမာပါ။
မရှင်းတာရှိရင် Plan section မာရှင်းပြထားတာကိုသေချာပြန်ကြည့်ပေးပါ။` + generalDetailsBlock,

    "Tinder": `Code redeem use.\n1× warranty. Can only use one devices` + generalDetailsBlock,
    "Telegram Premium": `Login
• 1 Month — 21,000 Kyats
• 1 Year — 112,000 Kyats
• Login planကကျနော်တို့ဘက်ကအကောင့်ထဲဝင်ပီး Premium ဝယ်ပေးမာပါ။2 to 3Minလောက်ကြာနိုင်ပါတယ်။

Gift Plan & Link Plan
GiftPlan and Link Plan are same premium features.
Contact admin for more details.` + generalDetailsBlock,
    "Perplexity Ai": `OwnMail Private
Can use up to 5 devices.
Full warranty.
ကုန်ရင်သက်တန်းတိုးလို့ရပါတယ်။` + generalDetailsBlock,
    "BSTATION": `Private\nFull warranty.` + generalDetailsBlock,
    "INSHOT": `Share
1 device only.
3 Months Warranty.
Mod app မဟုတ်ပါဘူး။ Android only ပဲသူံးလို့ရပါတယ်။ Playstore က Official app မာပဲသုံးလို့ရမာပါ။` + generalDetailsBlock,
    "Duolingo Super": `Individual Private
    Full Warranty.
    ဝယ်သူရဲ့အကောင့်ကိုဝင်ဝယ်ပေးတာပါ။
    ကြာချိန် 3 to 5 Minutes.
    ကျနော်‌တို့ဘက်ကပေးတဲ့အကောင့်ကိုယူလဲရပါတယ်။
    ` + generalDetailsBlock,
    "SCRIBD": `Private\nFull warranty for plan duration.` + generalDetailsBlock,
    "WPS Office": `Share
20 Days warranty.
One device only.
Includes all premium features in WPS. (Word, Spreadsheets, Presentation, PDF tools)` + generalDetailsBlock,
"DouWan": `Private
Full Warranty.
Official Plan.` + generalDetailsBlock,

"Grammarly": `Share
20 Days warranty.
One device only.

Private
Full warranty.
Up to 5 Devices.` + generalDetailsBlock,

"QuillBot": `Share
20 Days warranty.
One device only.

Private
Full warranty.
Up to 10 Devices.` + generalDetailsBlock,
    "TradingView": `Private
Full warranty for full duration.
Supports all devices.` + generalDetailsBlock,
    "PaySafeCard": `Account
Expires in 3 Days.
Please contact admin for usage details.` + generalDetailsBlock,
    "Domain": `My.ID/my.id
    1 Year — 30,000 Kyats
    ဒါကကိုယ့်မာ Website ရှိပီး Domain မရှိရင်သုံးဖို့အတွက်ပါ။ နှစ်တိုင်းသက်တန်းတိုးသွားလို့ရပါတယ်။` + generalDetailsBlock,

    "TikTok Official": `Login method
     Boosting take up to 10 Hours to Complete.
     Coin က TikTok official boost တဲ့နေရာမာ Coin တေကိုသုံးရတာပါ။ Login ဝင်ပီးဝယ်ရတာပါ။ Email & Password တေလိုရင်ပေးရမာမလို့ No Login Boost ယူတာကပိုကောင်းပါတယ်။ Boost တာကဘာယူယူတူတူပါပဲ။
     
     NoLoginBoost
     Boosting take up to 10 Hours to Complete.
     ဒါကအကောင့်ဝင်မရတာတေ။မဝင်စေချင်တာတေအတွက် Video Link ပေးရုံနဲ့ Boost ပေးတာပါ။`
     + generalDetailsBlock,

    "TikTok Non Official": `Views (NoDrop)
    No dropဆိုပေမဲ့ TikTok ကစာပို့ပီးဖျက်ချသွားရင်တာ့ပြန်မထည့်ပေးပါဘူး။ထည့်ရင်လဲအကောင့် warning ထိမာပါ။
        
    Likes (NoDrop)
    No dropဆိုပေမဲ့ TikTok ကစာပို့ပီးဖျက်ချသွားရင်တာ့ပြန်မထည့်ပေးပါဘူး။ထည့်ရင်လဲအကောင့် warning ထိမာပါ။
        
    Package Plan
    No dropဆိုပေမဲ့ TikTok ကစာပို့ပီးဖျက်ချသွားရင်တာ့ပြန်မထည့်ပေးပါဘူး။ထည့်ရင်လဲအကောင့် warning ထိမာပါ။` + generalDetailsBlock,
    "YouTube Boosting": `Livestream Views are Impression type, please contact admin for specific details before purchasing.` + generalDetailsBlock,
    "Facebook Boosting": `Various boosting services for views, likes, and followers. Please provide the correct link/URL for the service.` + generalDetailsBlock,
    "Instagram Boosting": `Views, Likes, and Followers services. Please provide the correct link/URL for the service.` + generalDetailsBlock,
    "Custom Website Service": `Base Service
ဒါက Any kinds of Website ကိုလိုချင်တဲ့ functionတေfully functionalဖြစ်တဲ့ထိလုပ်ပေးမာပါ။ Inspired design request လို့ရပါတယ်။ Custom Design package မဟုတ်လို့အရမ်း complex ဖြစ်တာတေတော့‌ Request လို့မရပါဘူး။ Website Codeတေလဲအပိုင်မရပါဘူး။ Domains ရှိရင်ထည့်ပေးပါတယ်။ မထည့်ပဲကျနော်လုပ်ပေးတဲ့အတိုင်းဆို lifetime ဘာhosting feeမပေးစရာမလိုပဲသူံးလို့ရပါတယ်။
More information on DM. Price may vary based on complexity.

Normal Plan
ဒါက Any kinds of Website ကိုလိုချင်တဲ့ functionတေfully functionalဖြစ်တဲ့ထိလုပ်ပေးမာပါ။ Custom Design packageဖြစ်လို့ Inspired Design တေစိတ်ကြိုက်ဖြစ်တဲ့ထိလုပ်‌ပေးမာပါ။ Website Codeတေက‌တော့အပိုင်မရပါဘူး။` + generalDetailsBlock,
    "LightRoom": `Share
One device only.
4 Months Warranty.
Sharing account will mix projects with others user.
` + generalDetailsBlock,
    "Photoshop": `Web Private
warranty back free only.

App&Web Private
ဒါတေအကုန်လုံးပါမာပါ။သုံးလို့ရတဲ့ထဲမာ။
Include Adobe Creative Cloud Pro
With All Supported other apps like
Photoshop — Photo Editing
Lightroom / Lightroom Classic — Photo Editing
Illustrator — Vector Design
InDesign — Page Layout
Premiere Pro — Video Editing
After Effects — Motion Graphics
Audition — Audio Editing
Adobe Animate — Animation
Character Animator — Animation
Media Encoder — Media Encoding
Adobe Fresco — Digital Drawing
Adobe Express — Quick Design
Adobe Capture — Asset Capture
Dreamweaver — Web Development
Adobe XD — UI/UX Design
Acrobat Pro — PDF & Documents
Adobe Firefly — Generative AI
Adobe Fonts — Fonts
Creative Cloud Libraries — Asset Management
Adobe Portfolio — Portfolio Websites
Behance — Creative Community` + generalDetailsBlock,
    "Adobe Creative Cloud": `Adobe Creative Cloud မာဆိုရင်

Photoshop → edit photos & images

Illustrator → make logos & vector designs

Premiere Pro → edit videos

After Effects → add animations & effects

InDesign → design posters, books, layouts

Acrobat Pro → edit & sign PDFs

စတဲ့ App တေရဲ့ Pro version တေအပြင်တခြား audio, animation, UI design, and content creationလုပ်ဖို့လိုတဲ့ Appတေပါပါမာပါ။` + generalDetailsBlock,
    "HMA VPN": `Private
    Can use devices max.
    Can't use on iOS devices.
    
    Share
    Can use only 1 Device.
    Can't use on iOS devices.
    Cheapest Budget Option.
    Definitely not the best plan.` + generalDetailsBlock,
    "Crunchyroll": `Share\n5-Months warranty • One device only` + generalDetailsBlock,
    "Telegram Star": `Usernameပဲလိုပါမယ်` + generalDetailsBlock,
    "Google Play Turkey": "Region: Turkey (TL)\nBuy specific amounts for Turkey Region accounts." + generalDetailsBlock,
    "Google Play Indonesia": "Region: Indonesia (IDR)\nBuy specific amounts for Indonesia Region accounts." + generalDetailsBlock,
    "Google Play Brazil": "Region: Brazil (BRL)\nBuy specific amounts for Brazil Region accounts." + generalDetailsBlock,
    "Google Play South Korea": "Region: South Korea (Won)\nBuy specific amounts for Korea Region accounts." + generalDetailsBlock,
    "Google Play India": "Region: India (INR)\nBuy specific amounts for India Region accounts." + generalDetailsBlock,
    "Google Play Australia": "Region: Australia (AUD)\nBuy specific amounts or custom amount." + generalDetailsBlock,
    "Google Play Germany": "Region: Germany (EUR)\nBuy specific amounts or custom amount." + generalDetailsBlock,
    "Google Play France": "Region: France (EUR)\nBuy specific amounts or custom amount." + generalDetailsBlock,
    "Google Play Italy": "Region: Italy (EUR)\nBuy specific amounts or custom amount." + generalDetailsBlock,
    "Google Play Switzerland": "Region: Switzerland (CHF)\nBuy specific amounts or custom amount." + generalDetailsBlock,
    "Google Play Canada": "Region: Canada (CAD)\nBuy specific amounts." + generalDetailsBlock,
    "Google Play UAE": "Region: UAE (AED)\nCustom amount only." + generalDetailsBlock,
    "Google Play Poland": "Region: Poland (PLN)\nBuy specific amounts." + generalDetailsBlock,
    "Steam Gift Card": "Region: Global/Specific\nSelect your region to view available Steam Wallet Code amounts." + generalDetailsBlock
  };

  function getNoteForCartItem(item) {
    const productName = item.product.replace(/ \(.+\)$/, '');
    // ChatGPT Plus - 3 Months custom notes
if (productName === "ChatGPT" && item.duration === "3 Months") {
  if (item.section === "Personal Plus (Private)") {
    return `<div class="burmese-font">ChatGpt Plus Plan ကတစ်လကို Official Price $20 ရှိပါတယ်။ 3months ဆိုရင် 240K ပါ။ ဒါကအဲ့လိုဝယ်တာလဲမဟုတ်လို့ Deactivate ဖြစ်နိုင်ချေအနဲအများတော့ရှိမာပါ။ But full warranty ပေးထားပါတယ်။ ဖြစ်တာနဲ့ချက်ချင်းကြီးပြန်လုပ်ပေးလို့မရပါဘူး Max 1 Day လောက်စောင့်ရရင်လဲစောင့်ရနိုင်ပါတယ်။ စောင့်နိုင်မယူပေးပါ။</div>`;
  }

  if (item.section === "Business Plus - Invite Own Email") {
    return `<div class="burmese-font">$20≈$30နဲ့ဝယ်တဲ့ဟာတေမမဟုတ်ရင် Deactivate errorဖြစ်တတ်ပါတယ်။ ဒါပေမဲ့ 3months အတွင်း Full warranty ပေးထားပါတယ်။ ဖြစ်တာနဲ့ချက်ချင်းကြီးပြန်လုပ်ပေးလို့မရပါဘူး Max 1 Day လောက်စောင့်ရရင်လဲစောင့်ရနိုင်ပါတယ်။ စောင့်နိုင်မယူပေးပါ။</div>`;
  }

  if (item.section === "Business Plus Own(Full Warranty)") {
    return `<div class="burmese-font">Full Warranty For Full 3Months.</div>`;
  }
}
    // ChatGPT Plus - Business Plus Own (Full Warranty) 1 Month note
if (
  productName === "ChatGPT" &&
  item.section === "Business Plus Own(Full Warranty)" &&
  item.duration === "1 Month"
) {
  return `<div class="burmese-font">Full Warranty for full duration. Deactivateဖြစ်လဲတစ်လပြည့်တဲ့ထိလဲပေးမာပါ။</div>`;
}

if (
  productName === "Domain" &&
  item.section === "My.ID/my.id"
) {
  return "ဒါကကိုယ့်မာ Website ရှိပီး Domain မရှိရင်သုံးဖို့အတွက်ပါ။ နှစ်တိုင်းသက်တန်းတိုးသွားလို့ရပါတယ်။";
}

if (
  productName === "Domain" &&
  item.section === "Global Domain"
) {
  return `<div class="burmese-font">
ဒီ Domain က .com, .xyz, .net, .org, .link တို့အတွက်ဖြစ်ပါတယ်။
Domain Name နဲ့ Extension ကိုသေချာစစ်ဆေးပြီးမှ ဆက်လုပ်ပေးပါ။
ဝယ်ပြီးသွားတဲ့ Domain Name ကို ပြန်ပြောင်းပေးလို့မရပါဘူး။
Domain type nonrenewable
</div>`;
}

    // --- TikTok Official: NoLoginBoost checkout note ---
    if (productName === "TikTok Official" && item.section === "NoLoginBoost") {
    return `<div class="burmese-font">
    Boosting take up to 10 Hours to Complete.
    ဒါကအကောင့်ဝင်မရတာတေ။မဝင်စေချင်တာတေအတွက် Video Link ပေးရုံနဲ့ Boost ပေးတာပါ။</div>`;
    }
    if (productName === "TikTok Official" && item.section === "Login method") {
    return `<div class="burmese-font">
    Boosting take up to 10 Hours to Complete.
    Coinက TikTok official boostတဲ့နေရာမာ Coin တေကိုသုံးရတာပါ။ Login ဝင်ပီးဝယ်ရတာပါ။ Email & Password တေလိုရင်ပေးရမာမလို့ No Login Boost ယူတာကပိုကောင်းပါတယ်။ Boost တာကဘာယူယူတူတူပါပဲ။</div>`;
    }
    if (productName === "AlightMotion") {
    if (item.section === "Share") {
    return `Full warranty for 6Months
    Covers premium subscription errors.
    Share Plan ရော Private Plan တေရောကဝင်ရတာရှုပ်ပါတယ်။ တချို့ဖုန်းတေဆိုဝင်မရတာတေဘာတေထိဖြစ်တတ်ပါတယ်။ အဲ့တာကအကောင့်ကဖြစ်တာမဟုတ်ပဲ Device တေကလက်မခံတာမလို့ပြန်မလဲပေးပါဘူး။ အဲ့တာကြောင့် No Error ဖြစ်တဲ့ OwnMail ဝယ်တာကပိုကောင်းပါတယ်။`;
    }
    if (item.section === "Private") {
    return `Full warranty for full duration
    8 devices max
    Private က Tempmailနဲ့လုပ်ထားတာပါ။
    Full Warranty က 1Yearအတွင်းတခုခုဖြစ်ရင်တခါပြန်လဲပေးပါတယ်။
    Share Plan ရော Private Plan တေရောကဝင်ရတာရှုပ်ပါတယ်။ တချို့ဖုန်းတေဆိုဝင်မရတာတေဘာတေထိဖြစ်တတ်ပါတယ်။ အဲ့တာကအကောင့်ကဖြစ်တာမဟုတ်ပဲ Device တေကလက်မခံတာမလို့ပြန်မလဲပေးပါဘူး။ အဲ့တာကြောင့် No Error ဖြစ်တဲ့ OwnMail ဝယ်တာကပိုကောင်းပါတယ်။`;
    }
    if (item.section === "Private (Own Mail)" || item.section === "Private (Own Mail)") {
    return `Full warranty for full duration
    8 devices max
    Gmail and password ပေးရပါတယ်။
    Google အကောင့်ရဲ့ Password ပါ။
    Alight Motion မာထားမဲ့ Password မဟုတ်ပါဘူး။
    Google အကောင့်ကိုဝင်ပီးလုပ်ပေးရမာပါ။`;
    }
    }

    // ================= CAPCUT CHECKOUT NOTES =================
    if (productName === "CapCut") {
      // Private 1 Month
   if (item.section === "Private Individual" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font"> 2 to 3 devices.
    Full warranty for Pro Subscription.
    ကုန်ရင်လဲ တစ်လ 16,500Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။
    </div>`;
   }
   if (item.section === "Private Team" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font"> 2 to 3 devices.
    Full warranty for the entire plan duration.
    ကုန်ရင်လဲ တစ်လ 16,500Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။
    </div>`;
   }
     
     // Own Mail 1 Month
   if (item.section === "Private Own Mail" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font"> 2 to 3 devices.
    Full warranty for the entire plan duration.
    ကုန်ရင်လဲ တစ်လ 18,000Ks နှုန်းနဲ့သက်တန်းတိုးလို့ရပါတယ်။
    </div>`;
   }
   }

   if (productName === "Meitu")
   if (item.section === "Private SVIP" && item.duration.includes("2 Weeks")) {
    return `<div class="burmese-font">
    Some iOS Device might not work.
    10 Days Warranty.
</div>`;
   }
   // ================= END CAPCUT NOTES ================= 
   
   if (productName === "Wink")
   if (item.section === "Private" && item.duration.includes("1 Week")) {
    return `<div class="burmese-font">
    Full warranty for full duration.
    3 devices max.
    1 Week Plan ဆိုတာက 5 To 7Days ရမာပါ။ အမြဲ 7Days မပြည့်နိုင်ပါဘူး။ ပီးတော့ Android Only ပဲသုံးလို့ရပါတယ်။ Month Plan တေမာပဲ iOS ရတာပါ။ စာသေချာဖတ်ပီးမယူကြပါဗျ။
</div>`;
   }
   if (productName === "Wink")
   if (item.section === "Share" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font">
    One device only
    25 Days warranty.
    Share Plan မို့လို့အနဲဆုံး 25 Days to အများဆုံး 30 Days ရမာပါ။
</div>`;
   }
    if (productName === "CapCut")
   if (item.section === "Private Individual" && item.duration.includes("1 Week")) {
    return `<div class="burmese-font">
    Full warranty for full duration.
    3 devices max.
    1 Week Plan ဆိုတာက 5 To 7Days ရမာပါ။ အမြဲ 7Days မပြည့်နိုင်ပါဘူး။ 1 Month ထိပိုက်ဆံမသုံးချင်ပဲခု Project Export လုပ်ဖို့လိုတဲ့သူတေ Budget Plan အနေနဲ့ယူဖို့ထားပေးထားတာပါ။
</div>`;
   }
    if (productName === "PicsArt")
   if (item.section === "Private" && item.duration.includes("1 Week")) {
    return `<div class="burmese-font">
    ဒီကပေးတဲ့ Email and Password ကို PicsArt မာထည့်သုံးရုံပါပဲ။
    5 Days warranty.
</div>`;
   }
    if (productName === "Remini")
   if (item.section === "Private" && item.duration.includes("1 Week")) {
    return `<div class="burmese-font">
    Private Full Warranty.
    Remini Official Website မာသုံးရမာပါ။ App မာသုံးရမာမဟုတ်ပါဘူး။
</div>`;
   }
    if (productName === "PhotoRoom")
   if (item.section === "Private" && item.duration.includes("1 Week")) {
    return `<div class="burmese-font">
    Private Full Warranty.
</div>`;
   }

    if (productName === "Canva")
   if (item.section === "OwnMail Private Business" && item.duration.includes("2 Weeks")) {
    return `<div class="burmese-font">
    Full warranty
    Up to 100 accounts via invite email
    Canva Account တေက device limit ကန့်သတ်ချက်မရှိလို့ကြိုက်သလောက်သုံးလို့ရပါတယ် email တခုကို။
</div>`;
   }
    if (productName === "Canva")
   if (item.section === "Private Pro" && item.duration.includes("3 Months")) {
    return `<div class="burmese-font">
    Full warranty.
    Pro Subscription မာ Email ပြန် Invite တာမျိုးလုပ်လို့မရပါဘူး။
</div>`;
   }
    if (productName === "ChatGPT")
   if (item.section === "Personal Plus (Private)" && item.duration.includes("2 Months")) {
    return `<div class="burmese-font">
    2 Months လုံး Full Warranty ပေးပါတယ်။ Private account ပါ။ ဒီကပေးတဲ့ Email and Password ကို ChatGpt မာထည့်သုံးရုံပါပဲ။ OwnMail မဟုတ်ပါဘူး။
</div>`;
   }
    if (productName === "ChatGPT") {
    if (item.section === "Private") {
    return `Private ယူခဲ့ရင်ဒီကနေ Email & Password ပေးမာပါ။ အဲ့ဟာကို ChatGpt App or Web မာထည့်သုံးရုံပါပဲ။ Full 2 months Warranty.
    Extra Information 
    https://t.me/BLUELAMP1/329`;
    }
    }
    if (productName === "ChatGPT") {
    if (item.section === "Personal Plus(Full Warrenty)") {
    return `Full Warranty Plan မို့လို့ 1 Months လုံး Full Warranty ပေးပါတယ်။ Private account ပါ။ ဒီကပေးတဲ့ Email and Password ကို ChatGpt မာထည့်သုံးရုံပါပဲ။ OwnMail မဟုတ်ပါဘူး။`;
    }
    }
    if (productName === "Canva") {
    if (item.section === "Own Mail") {
    return `Education edition (limited features). 5 Months Warranty.
    Waiting time up to 24 Hours.`;
    }
    }
     if (productName === "Microsoft 365") {
    if (item.section === "Private") {
    return `Microsoft 365 ရဲ့ Personal Subscription ပါ။ OwnMail လို့ရေးမထားတာမလို့ဒီကအကောင့်ပေးတာပါ။ စာသေချာဖတ်ပီးမယူပေးကြပါဗျ။ Max 5 Devices လောက်ထိသုံးလို့ရပါတယ်။`;
    }
    }
     if (productName === "Claude") {
    if (item.section === "Global API 30Days") {
    return `API Provider : OpenAI Compatible
    Duration : 1Month
    Desktop Devices တေမာပဲ VS Code နဲ့သုံးလိုရပါတယ်။ Mobile version မရသေးပါဘူး။`;
    }
    }
     if (productName === "ChatGPT API") {
    if (item.section === "Global API 30Days") {
    return `API Provider : OpenAI Compatible
    Duration : 1Month
    Desktop Devices တေမာပဲ VS Code နဲ့သုံးလိုရပါတယ်။ Mobile version မရသေးပါဘူး။`;
    }
    }
     if (productName === "Qwen") {
    if (item.section === "Global API 30Days") {
    return `API Provider : OpenAI Compatible
    Duration : 1Month
    Desktop Devices တေမာပဲ VS Code နဲ့သုံးလိုရပါတယ်။ Mobile version မရသေးပါဘူး။`;
    }
    }
     if (productName === "DeepSeek") {
    if (item.section === "Global API 30Days") {
    return `API Provider : OpenAI Compatible
    Duration : 1Month
    Desktop Devices တေမာပဲ VS Code နဲ့သုံးလိုရပါတယ်။ Mobile version မရသေးပါဘူး။`;
    }
    }
     if (productName === "Spotify") {
    if (item.section === "OwnMail Student Subscription") {
    return `Full Warranty.
    Official Plan.
    Can use up to 3 Devices.
    ကုန်ရင်လဲ 1Month 19,500Ks နဲ့သက်တန်းတိုးလို့ရပါတယ်။`;
    }
    }
    if (productName === "Surfshark Vpn")
   if (item.section === "Share Mobile") {
    return `<div class="burmese-font">
    Full Warranty.
    One device only.
    Android or iOS Device တခုမာပဲသုံးလို့ရပါတယ်။ MacBook,Linux အတွက်ဆိုပြန်ထွက်ပီး Desktop Plan တေကိုရွေးပါ။ Window အတွက်ဆို NordVPN ကိုရွေးပါ။
</div>`;
   }
    if (productName === "Surfshark Vpn")
   if (item.section === "Share") {
    return `<div class="burmese-font">
    Full Warranty.
    One device only.
</div>`;
   }
     if (productName === "ChatGPT") {
    if (item.section === "Private OwnMail Go Subscription") {
    return `Official Plan.
    Full Warranty.
    Up to 5 Devices.
    Official Plan မို့လို့ကုန်ရင်လဲသက်တန်းတိုးလို့ရပါတယ်။`;
    }
    }
    if (productName === "ChatGPT") {
   if (item.section === "Share Go Subscription" && item.duration.includes("3 Months")) {
    return `<div class="burmese-font">60 Days Warranty.
    1 Device Only.
    Share Plan ဒီကပေးတဲ့အကောင့်ထဲမာဝင်သုံးရမာပါ။ ဝယ်သူရဲ့အကောင့်လုံးဝမဟုတ်ပါဘူး။
    </div>`;
   }
   }
    if (productName === "ChatGPT") {
   if (item.section === "Share Go Subscription" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font">Official Plan.
    25 Days Warranty.
    1 Device Only.
    Share Plan ဒီကပေးတဲ့အကောင့်ထဲမာဝင်သုံးရမာပါ။ ဝယ်သူရဲ့အကောင့်လုံးဝမဟုတ်ပါဘူး။
    </div>`;
   }
   }
     if (productName === "ChatGPT") {
    if (item.section === "Private OwnMail Plus Subscription") {
    return `Official Plan.
    Full Warranty.
    Up to 5 Devices.
    Official Plan မို့လို့ကုန်ရင်လဲသက်တန်းတိုးလို့ရပါတယ်။`;
    }
    }
     if (productName === "Spotify") {
    if (item.section === "Private Family Subscription") {
    return `Full Warranty.
    Can use up to 3 Devices.
    ကုန်ရင်သက်တန်းတိုးလို့ရပါတယ်။ မကုန်ခင် 1 Week အလိုလာတိုးရမာပါ။`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Post Views Cheapest") {
    return `No Warranty.
    Channel & Group Post Only!
    Waiting Time 2 to 7 Days.
    Lastest Post ကိုပဲ Boost လို့ရပါတယ်။
    Post Link ပဲပေးရမာပါ။ ကျန်တာမလိုပါဘူး။`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Post Views Normal") {
    return `1 Year Warranty.
Channel & Group Post Only!
Waiting Time 1Hour to 3 Days.
Post Link ပဲပေးရမာပါ။ ကျန်တာမလိုပါဘူး။`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Positive Reactions") {
    return `This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.
Post Link ပဲပေးရမာပါ။ ကျန်တာမလိုပါဘူး။`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Custom Reactions") {
    return `This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.
Post Link ပဲပေးရမာပါ။ ကျန်တာမလိုပါဘူး။`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Members Normal") {
    return `30 Days Warranty.
Waiting Time 1Hour to 3 Days.`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Members Premium") {
    return `365 Days Warranty.
Waiting Time 1Hour to 3 Days`;
    }
    }
     if (productName === "Telegram Boosting") {
    if (item.section === "Negative Reactions") {
    return `This package include views+reactions
Channel & Group Post Only!
365 Days Warranty.
Waiting Time 1Hour to 3 Days.
Post Link ပဲပေးရမာပါ။ ကျန်တာမလိုပါဘူး။`;
    }
    }
         if (productName === "Netflix") {
    if (item.section === "SemiPrivate Premium") {
    return `Own 1 profile you can use 2 devices.
Tv Support.
Full Warranty.
Official Plan မို့လို့ကုန်ရင်လဲသက်တန်းဆက်တိုးသွားလို့ရပါတယ်။`;
    }
    }
         if (productName === "Gemini Pro") {
    if (item.section === "OwnMail Invite Plus") {
    return `ဒါကကိုယ့်ရဲ့ Google Account ကို Plus Subscription ထည့်ပေးတာပါ။ Password က MM Region ဆိုရင်ပေးစရာမလိုပါဘူး။ မဟုတ်လို့ Join မရတာမျိုးဖြစ်ခဲ့ရင်တော့အကောင့်ထဲဝင်လုပ်ပေးရမာမလို့ Password ပေးရပါတယ်။ 5 Minutes လောက်ပဲကြာတာပါ။ Full warranty.`;
    }
    }
         if (productName === "Gemini Pro") {
    if (item.section === "OwnMail Invite Pro") {
    return `ဒါကကိုယ့်ရဲ့ Google Account ကို Pro Subscription ထည့်ပေးတာပါ။ Password က MM Region ဆိုရင်ပေးစရာမလိုပါဘူး။ မဟုတ်လို့ Join မရတာမျိုးဖြစ်ခဲ့ရင်တော့အကောင့်ထဲဝင်လုပ်ပေးရမာမလို့ Password ပေးရပါတယ်။ 5 Minutes လောက်ပဲကြာတာပါ။ Full warranty.`;
    }
    }
    
    
   // ================= YOUTUBE PREMIUM CHECKOUT NOTES =================
   if (productName === "YouTube Premium") {

   if (item.section === "OwnMail Invite(Family Plan)" && item.duration.includes("1 Month")) {
    return `<div class="burmese-font">
    YouTube Account ပေးရမာပါ။
    ဝင်ပီး Region Changeပေးမာပါ။Gmail&Passwordလိုပါတယ်။
    လုပ်ပီးရင်ပြန်ထွက်မာပါ။
    လတိုင်းသက်တန်းတိုးလို့ရပါတယ်။
    Warranty ကတခုခုဖြစ်ခဲ့ရင်တခါပြန်လဲပေးပါတယ်။
</div>`;
  }

}
// ================= END YOUTUBE PREMIUM NOTES =================
        // ✅ Express VPN Share (Phone 1 Month) - Dynamic checkout note by quantity
if (productName === "Express Vpn" && item.section === "Share" && /^phone/i.test(item.duration)) {
  const qty = Number(item.qty || 1);
  const alreadyJoined = 8 - qty; // Total 8 capacity rule (we won't allow 8)

  // Safety: if qty is out of expected range, still show a sensible message
  if (qty < 1) {
    return `<div class="burmese-font">အခုယူ Share Plan ကို 1 ခုယူလိုက်တာမို့လို့ 1 devicesလွတ်တဲ့ 7 ယောက်ဝင်ပီးသားအကောင့်ပေးမာပါ။ 1 device only.<br>7 Days Warranty.</div>`;
  }
  if (qty >= 8) { 
    return `<div class="burmese-font">Share Plan ကို 8 ခု မရွေးပါနဲ့။ Private သာယူလိုက်ပါတော့။</div>`;
  }

  return `<div class="burmese-font">အခုယူ Share Plan ကို ${qty} ခုယူလိုက်တာမို့လို့ ${qty} devicesလွတ်တဲ့ ${alreadyJoined} ယောက်ဝင်ပီးသားအကောင့်ပေးမာပါ။ ${qty} device only.<br>15 Days Warranty.</div>`;
}
         // Express VPN Windows plan note (Share → WindowsPC/Laptop)
   if (productName === "Express Vpn" && /windowspc/i.test(item.duration)) {
    return "Windows deviceတေမာပဲသုံးလို့ရပါမယ်။7 Days warranty.";
   }
   if (/macbook/i.test(item.duration)) {
    return "MacBookမာပဲသုံးလို့ရပါမယ်။7 Days Warranty.";
   }
   if (/linux/i.test(item.duration)) {
    return "Linux deviceတေမာပဲသုံးလို့ရပါမယ်။7 Days Warranty.";
   }

      // --- Flow AI / NotebookLM Checkout Notes ---
   if ((productName === 'Flow AI' || productName === 'NotebookLM') && item.section === 'Private') {
    return `Includes 5,000GB Google storage• Unlimited devices
    ဒါမဲ့ဝယ်ရင်စစချင်းသိထားရမာတေရှိပါတယ်။ Admin ပြောပြပါလိမ့်မယ်။`;
   }
      const isAdobeProduct = adobeGroup.includes(productName);
  const forceNoteProductName =
    isAdobeProduct && productName !== "LightRoom"
      ? "LightRoom"
      : productName;

  const forceNoteSectionName =
    isAdobeProduct ? "App&Web Private" : item.section;


    if (productName === "TikTok Non Official" && item.section.toLowerCase().includes("livestream")) return null;
    const fullText = moreDetailsByProduct[forceNoteProductName];
        if (productName === "INSHOT") return `
        1 device only.
        3 Months Warranty.
        Mod app မဟုတ်ပါဘူး။ Android only ပဲသူံးလို့ရပါတယ်။ Playstore က Official app မာပဲသုံးလို့ရမာပါ။`;
    if (!fullText) return null;
    const rawDetails = fullText.trim();
    const sectionHeaders = /^(Share|Private Individual|Private Team|Own Mail|OwnMail|Robux|OwnMail Private Business|Sever Boost|OwnMail Invite Pro|OwnMail Invite Plus|Private Pro|Share Mobile|Share MacBook|Share Linux|Private VIP|OwnMail VIP|Private SVIP|Private|OwnMail Plus|OwnMail Premium|Private Trial|Private Nitro|Private Basic|OwnMail Student Subscription|Private Family Subscription|SemiPrivate Premium|Private OwnMail Go Subscription|Whole Account Standard|Whole Account Premium|SemiPrivate Standard|SemiPrivate|FullPrivate|Tinder Plus Share|Login|Gift Plan & Link Plan|Gift Plan|Link Plan|Views \(NoDrop\)|Likes \(NoDrop\)|Comment - Emoji Type|Comment - Custom Type|Package Plan|Livestream Views|Livestream Likes|Livestream Share|Post Views Cheapest|Post Views Normal|Post Views Quality|Positive Reactions|Negative Reactions|Custom Reactions|Members Premium|Members Normal|Livestream Views|Comment - Impression Type|Comment - Custom Type|Video Views|Video Likes|Post Likes|Profile Followers|Page Followers|Live Stream Views|Video Views & Reels|Likes|Followers|Personal Plus \(Share\)|Personal Plus \(Private\)|Business Plus - Invite Own Email|Business - Own|Private Own Mail|Private \(Own Mail\)|Base Service|1 Profile\(Semiprivate\)|5 Profiles\(Whole Account\)|Nitro Basic \(Key\)|Individual|Own Mail Invite|Sharing Pro|Plan Basic|Plan Premium|HBO MAX \(Premium\) 1 Month|Private Whole Account \(1 Month\)|1 Profile|Whole Account|OwnMail Private|OwnMail Invite|OwnMail Invite Pro|OwnMail Invite Plus|Individual Plan|Business Own\(Full Warranty\)|Business Plus Own\(Full Warranty\)|Business Plus Own|Normal Plan|Family Head\(Can Invite 5 email\)|Invite Private|Web Private|App&Web Private|Pro Share|Pro Private|Lifetime Premium|Educational\(Invite\)|Individual Plan\(Private\)|Stars|Japan Region \(¥\)|US Region \(\$\)|UK Region \(£\)|Custom Amount|Turkey Region \(TL\)|Indonesia Region \(IDR\)|Brazil Region \(BRL\)|Korea Region \(₩\)|India Region \(₹\)|Australia Region \(A\$\)|Germany Region \(€\)|France Region \(€\)|Italy Region \(€\)|Switzerland Region \(CHF\)|Canada Region \(C\$\)|UAE Region \(AED\)|Poland Region \(PLN\)|Nitro \(Key\))/i;
    const lines = rawDetails.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    let targetSection = String(forceNoteSectionName).replace(/\s*\(.*\)/, '');
    if (productName === 'HBO Max') targetSection = item.section;
    const sectionStartIndex = lines.findIndex(line => line.toLowerCase().includes(targetSection.toLowerCase()));
    if (productName === 'Telegram Premium' && (item.section === 'Gift Plan' || item.section === 'Link Plan')) targetSection = 'Gift Plan & Link Plan';
    const sectionStartIndex_fixed = lines.findIndex(line => line.toLowerCase().includes(targetSection.toLowerCase()));
    if (sectionStartIndex_fixed !== -1) {
      let sectionEndIndex = lines.findIndex((line, index) => index > sectionStartIndex_fixed && (sectionHeaders.test(line) || line.includes("We only accept KBZpay")));
      if (sectionEndIndex === -1) sectionEndIndex = lines.length;
      let noteLines = lines.slice(sectionStartIndex_fixed + 1, sectionEndIndex).filter(l => l.length > 0);
      let noteText = noteLines.join('\n');
      if (productName === "NordVpn" || productName === "Surfshark Vpn") {
        noteText = "CAN'T USE IN MYANMAR\n" + noteText;
      }
      let filteredNotes = noteText.split('\n').filter(line => line.trim().length > 0 && !line.includes("CAN'T USE IN MYANMAR"));
      if (productName === 'Telegram Premium') {
        const durationLine = `• ${item.duration} — ${item.priceText}`;
        if (item.section === 'Gift Plan' || item.section === 'Link Plan') {
          filteredNotes = [durationLine, 'GiftPlan and Link Plan are same premium features.', 'Contact admin for more details.'];
        } else if (item.section === 'Login') {
          filteredNotes = [durationLine, '• Login planကကျနော်တို့ဘက်ကအကောင့်ထဲဝင်ပီး Premium ဝယ်ပေးမာပါ။2 to 3Minလောက်ကြာနိုင်ပါတယ်။'];
        }
      } else if (productName === 'HBO Max') {
        if (item.duration === "1P 2U") {
          filteredNotes = filteredNotes.filter(line => line.includes("1P 2U") || line.includes("1 Profile / 2 Users"));
          filteredNotes.push("ဒါက ကိုယ်ကတခြားတယောက်နဲ့သုံးရတာကိုပြောတာပါ။");
        } else if (item.duration === "Semiprivate") {
          filteredNotes = filteredNotes.filter(line => line.includes("Semiprivate") || line.includes("1 Profile / Semi-Private"));
          filteredNotes.push("ဒါကကိုယ့် device နှစ်ခုသုံးလို့ရပါတယ်။");
        } else if (item.section.includes("Private Whole Account")) {
          filteredNotes = filteredNotes.filter(line => line.includes("Private") || line.includes("5 Profile"));
        }
       } else if (productName === 'CapCut') {
        if (["Private Individual", "Private Team"].includes(item.section)) filteredNotes = filteredNotes.filter(line => !line.toLowerCase().includes("own mail"));
      } else if (productName === 'Netflix') {
        if (item.section === "Whole Account") filteredNotes = filteredNotes.filter(line => !line.includes("warrantyအပြည့်ပေး"));
      } else {
        const durationRegex = /\b(\d+\s*(?:Month|Months|Year|Week|Lifetime|Days|Stars|TL|IDR|BRL|₹|₩|\$|£|€|CHF|C\$|AED|PLN)):?.*|6-Months accounts are rare.*/gi;
        filteredNotes = filteredNotes.filter(line => {
          if (line.toLowerCase().includes('device') || line.toLowerCase().includes('warranty') || line.toLowerCase().includes('guarantee') || line.toLowerCase().includes('profile') || line.toLowerCase().includes('account') || line.toLowerCase().includes('users') || line.toLowerCase().includes('screen') || line.toLowerCase().includes('phones') || line.toLowerCase().includes('sharing') || line.toLowerCase().includes('history') || line.toLowerCase().includes('အဆင်ပြေ') || line.includes('သက်တန်းတိုး') || line.includes('Official app') || line.includes('Username') || line.includes('Region') || line.includes('Buy specific')) return true;
          if (durationRegex.test(line)) return line.includes(item.duration);
          return true;
        });
      }
      return filteredNotes.filter(l => l.trim().length > 0).join('\n').trim();
    }
    return rawDetails.replace(generalDetailsBlock.trim(), '');
  }

  function goCheckoutView() {
    if (!cart.length) { alert("Your cart is empty."); return; }
    lastViewBeforeCheckout = dom.views.product.classList.contains('active') ? 'product' : 'home';
    try { localStorage.setItem('blp_cart', JSON.stringify(cart)); } catch {}
    const copyBtn = dom.checkout.copyReceiptBtn;
    copyBtn.style.display = 'none';
    let quantityWarning = '';
    const multiQuantityItem = cart.find(item => item.qty > 1 && item.product === 'Express Vpn' && item.section === 'Share');
    if (multiQuantityItem) {
      let burmeseQtyText = `ဒါက${multiQuantityItem.qty}လစာဝယ်တာမဟုတ်ပါဘူး။1လစာကိုမ Phone ${multiQuantityItem.qty}လုံးစာယူတဲ့သဘောပါ။`.replace(/(\d+)/g, '<span class="warning-num">$1</span>');
      quantityWarning = `<div class="payment-warning-block"><div class="nt-line" style="color:#ffca28;font-weight:700;text-transform:uppercase;">ATTENTION: MULTI-QUANTITY</div><div class="nt-line burmese-font">${burmeseQtyText}</div></div>`;
    }
    const netflixMultiItem = cart.find(item =>
    item.product === 'Netflix' &&
    ['SemiPrivate Premium', 'SemiPrivate Standard'].includes(
    item.section.replace(/\s*\(.*\)/, '').trim()
  ) &&
    item.qty > 1
    );
    if (netflixMultiItem) {
      let burmeseText = `ဒါက ${netflixMultiItem.qty} Profiles ဝယ်လိုက်တဲ့သဘောပါ။ လများများယူတာမဟုတ်ပါဘူး။ ယူချင်ရင်အောက်မာ More Months Option တေရှိပါတယ်ဗျ။`.replace(/(\d+)/g, '<span class="warning-num">$1</span>');
      quantityWarning += `<div class="payment-warning-block"><div class="nt-line" style="color:#ffca28;font-weight:700;text-transform:uppercase;">ATTENTION: MULTIPLE MONTHS</div><div class="nt-line burmese-font">${burmeseText}</div></div>`;
    }
    const uniqueProductNotes = new Map();
    cart.forEach(item => {
      const productKey = item.product + item.section;
      let noteContent = getNoteForCartItem(item);
      if (noteContent) uniqueProductNotes.set(productKey, { item, noteContent });
    });
const noteBlocks = Array.from(uniqueProductNotes.values()).map(({ item, noteContent }) => {

const cleanedNoteContent = String(noteContent)
  .replace(/<div[^>]*>/gi, '')
  .replace(/<\/div>/gi, '')
  .replace(/<br\s*\/?>/gi, '\n');

const noteLines = cleanedNoteContent
  .split('\n')
  .map(line => line.trim())
  .filter(Boolean);

  const englishLines = [];
  const burmeseLines = [];

  noteLines.forEach(line => {
    if (/[\u1000-\u109F]/.test(line)) {
      burmeseLines.push(line);
    } else {
      englishLines.push(line);
    }
  });

  const hasWarranty = noteLines.some(line =>
    /warranty/i.test(line)
  );

  const englishHtml = englishLines.length
    ? `
      <div class="note-detail-list">
        ${englishLines.map(line => `
          <div class="note-detail-row">
            <span class="note-detail-dot">•</span>

            <span class="note-detail-text">
              ${escapeHTML(line.replace(/^•\s*/, ''))}
            </span>
          </div>
        `).join('')}
      </div>
    `
    : '';

  const burmeseHtml = burmeseLines.length
    ? `
      <div class="note-info-panel burmese-font">
        ${burmeseLines.map(line => `
          <div class="note-info-line">
            ${escapeHTML(line)}
          </div>
        `).join('')}
      </div>
    `
    : '';

  return `
    <div class="note-product-card">

      <div class="note-product-top">

        <div class="note-product-title">
          ${escapeHTML(item.product + ' • ' + item.section)}
        </div>

        <div class="note-product-badge">
          ${hasWarranty ? 'Warranty' : 'Info'}
        </div>

      </div>

      ${englishHtml}

      ${burmeseHtml}

    </div>
  `;
}).join('');
    let netflixBlock = '';
    dom.checkout.noteText.innerHTML = quantityWarning + noteBlocks + netflixBlock + formatNotes(paymentInfoBlock.trim());
    const telegramCustom = cart.some(i => i.product === 'Telegram Premium' && (i.duration.includes('1 Year') || i.section.includes('Gift') || i.section.includes('Link')));
    dom.checkout.nextBtn.href = 'https://t.me/leokron';
    dom.checkout.noteStep.style.display = 'block';
    dom.checkout.receiptStep.style.display = 'none';
    dom.checkout.nextBtn.style.display = 'none';
    showView('checkout');
    window.scrollTo(0, 0);
    dom.cart.bar.style.display = 'none';
  }
  // =======================
// SAFE UNIT CALCULATOR
// (prevents crash)
// =======================
function computeTotalUnits(duration, qty) {
  if (!duration || !qty || qty <= 1) return "";

  const t = String(duration);
  const m = t.match(/([\d,]+)\s*([A-Za-z]+)/);
  if (!m) return "";

  const num = parseInt(m[1].replace(/,/g, ""), 10);
  if (!Number.isFinite(num)) return "";

  const unit = m[2];
  return `${num * qty} ${unit}`;
}
  
function getReceiptExtraLine(product, plan, duration, qty, unitPrice) {
  if (qty <= 1) return "";
  if (plan !== "Share") return "";

  // Express VPN: apply to ALL Share plans (Phone / Windows / Mac / Linux etc.)
  if (product === "Express Vpn") {
    return `${qty} Devices (Not ${qty} Months)`;
  }

  // CapCut: ONLY Share 6,000Ks plan
  if (product === "CapCut" && unitPrice === 6000) {
    return `${qty} Account (Not ${qty} Months)`;
  }

  return "";
}

  function buildReceipt() {
    const c = JSON.parse(localStorage.getItem('blp_cart') || '[]');
    if (!c.length) { dom.checkout.receiptStep.innerHTML = '<p>Your cart is empty.</p>'; return; }
    const items = c.map(i => ({
    name: i.product,
    plan: i.section,
    duration: i.duration,
    qty: i.qty,
    unitPrice: i.unitPrice,
    sub: i.unitPrice * i.qty
}));
    const total = items.reduce((s, x) => s + x.sub, 0);
    if (items.length === 1) {
      const x = items[0];
      dom.checkout.receipts.single.style.display = 'block';
      dom.checkout.receipts.multi.style.display = 'none';
      dom.checkout.receipts.r1_item.textContent = x.name;
      dom.checkout.receipts.r1_plan.textContent = x.plan;
      dom.checkout.receipts.r1_duration.textContent = x.duration + (x.qty > 1 ? ` × ${x.qty}` : '');
      dom.checkout.receipts.r1_price.textContent = formatKyats(x.sub);
    } else {
      dom.checkout.receipts.single.style.display = 'none';
      dom.checkout.receipts.multi.style.display = 'block';
      dom.checkout.receipts.rm_itemList.innerHTML = items.map(item => {
  const extraLine = getReceiptExtraLine(item.name, item.plan, item.duration, item.qty, item.unitPrice);

  return `<div class="receipt-line-item">
    <div class="title">${escapeHTML(item.name)}${item.qty > 1 ? ` (x${item.qty})` : ''}</div>
    <div class="details">
      ${escapeHTML(item.plan)} • ${escapeHTML(item.duration)}
      ${extraLine ? `<br>${escapeHTML(extraLine)}` : ''}
    </div>
    <div class="price">${formatKyats(item.sub)}</div>
  </div>`;
}).join('');

      dom.checkout.receipts.rm_total.textContent = formatKyats(total);
    }
    const clipboardText =
    items.map(i => {
    const qtyPart = i.qty > 1 ? ` x${i.qty}` : '';
    const extraLine = getReceiptExtraLine(i.name, i.plan, i.duration, i.qty, i.unitPrice);

    return `- ${i.name} (${i.plan} • ${i.duration})${qtyPart}`
      + (extraLine ? `\n  ${extraLine}` : '')
      + `\n  Price: ${formatKyats(i.sub)}`;
  }).join('\n\n')
  + `\n-------------------\nTotal: ${formatKyats(total)}`;
  dom.checkout.receiptText.value = clipboardText;
  // Add the receipt directly into the Telegram message box
const telegramBaseUrl =
  dom.checkout.nextBtn.href.split("?")[0];

dom.checkout.nextBtn.href =
  `${telegramBaseUrl}?text=${encodeURIComponent(clipboardText)}`;

// Keep the button text as Next
dom.checkout.nextBtn.textContent = "Next";

// Show Next immediately
dom.checkout.nextBtn.style.display = "inline-flex";

  }

function formatDetails(raw) {

const headers =
  /^(Private|Private Individual|Private Team|Share|Private|OwnMail|Robux|OwnMail Student Subscription|Private Trial|Sever Boost|OwnMail Invite Pro|Private VIP|OwnMail VIP|Share Mobile|Share MacBook|Share Linux|Private SVIP|OwnMail Invite Plus|Private Nitro|OwnMail Plus|OwnMail Premium|Private Basic|Private Family Subscription|Private Own Mail|Private \(Own Mail\)|Private VIP|Private VIP Plus|Share Plan|Private OwnMail Go Subscription|Share Go Subscription|Private OwnMail Plus Subscription|Private Plan|Share Business|Own Mail|OwnMail Private Business|Private Pro|SemiPrivate Premium|SemiPrivate Standard|Whole Account|Plan Basic \(Limited Screen\)|Plan Premium \(No Limit\)|HBO MAX \(Premium\) 1 Month|Private Whole Account Standard\(1 Month\)|Private Whole Account Premium\(1 Month\)|Family Private|Individual Plan|Sharing \(2TB\)|Personal Plus \(Private\)|Business Plus - Invite Own Email|Business Plus Own|Business Plus Own\(Full Warranty\)|Head\(Can Invite 5 Email\)|OwnMail Invite|OwnMail Invite Pro|OwnMail Invite Plus|Private \(Individual Plan\)|Private API Key|Login|Gift Plan & Link Plan|Gift Plan|Link Plan|Nitro \(Key\)|OwnMail Private|Lifetime Premium|Family Head\(Can Invite 5 email\)|Invite Private|Account|My\.ID\/my\.id|Login method|NoLoginBoost|Views \(NoDrop\)|Likes \(NoDrop\)|Package Plan|Base Service|Normal Plan|Web Private|App&Web Private|Tinder Plus Share|Livestream Views|Livestream Likes|Livestream Share|Post Views Cheapest|Post Views Normal|Post Views Quality|Positive Reactions|Negative Reactions|Custom Reactions|Members Premium|Members Normal|Comment - Impression Type|Comment - Custom Type|Video Views|Post Like|Profile Followers|Page follower|Live Stream Views|Video Views & Reels|Likes|Save|Reach|Followers|Pro Share|Pro Private|Educational|Individual|Stars|Japan Region|US Region|UK Region|Custom Amount|Turkey Region|Indonesia Region|Brazil Region|Korea Region|India Region|Australia Region|Germany Region|France Region|Italy Region|Switzerland Region|Canada Region|Poland Region|UAE Region)$/i;


  const mainDetails = String(raw)
    .replace(/CAN'T USE IN MYANMAR/g, '')
    .replace(generalDetailsBlock, '')
    .trim();


  const lines = mainDetails
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);


  const sections = [];

  let currentSection = null;


lines.forEach(line => {

  const headerMatch = line.match(headers);

  const isExactHeader =
    headerMatch &&
    headerMatch[0].trim().toLowerCase() ===
    line.trim().toLowerCase();

  if (isExactHeader) {

    if (currentSection) {
      sections.push(currentSection);
    }

    currentSection = {
      title: line,
      lines: []
    };

    return;
  }

    if (!currentSection) {
      currentSection = {
        title: "Info",
        lines: []
      };
    }


    currentSection.lines.push(line);
  });


  if (currentSection) {
    sections.push(currentSection);
  }


  const mainHtml = sections
    .map(section => {

      const contentHtml = section.lines
        .map(line => {

          const isBurmese =
            /[\u1000-\u109F]/.test(line);

          return `
            <div class="more-details-line${isBurmese ? ' burmese-font' : ''}">
              ${escapeHTML(line)}
            </div>
          `;

        })
        .join("");


      return `
        <div class="more-details-section">

          <div class="more-details-section-title">
            ${escapeHTML(section.title)}
          </div>

          <div class="more-details-section-content">
            ${contentHtml}
          </div>

        </div>
      `;

    })
    .join("");


  return `
    <div class="more-details-clean">
      ${mainHtml}
    </div>
  ` + renderPaymentMethodsBlock();
}

function formatNotes(raw) {
  const containsPayment =
    raw.includes(paymentInfoBlock.trim());

  if (containsPayment) {
    return renderPaymentMethodsBlock();
  }

  const lines = String(raw).split(/\n+/).map(line => {
    const t = line.trim();

    if (!t) return "";

    if (t.includes('CAN\'T USE IN MYANMAR')) {
      return `<div class="vpn-alert">${escapeHTML(t)}</div>`;
    }

    const isBurmese =
      /[\u1000-\u109F]/.test(t) ||
      t.includes('multi-device') ||
      t.includes('•') ||
      t.includes('Share ကတခြားလူ') ||
      t.includes('Deactivate');

    return `
      <div
        class="nt-line${isBurmese ? ' burmese-font' : ''}"
        style="font-weight:400;opacity:.95;"
      >
        ${escapeHTML(
          t.replace(/(\d+)\s*(‌ယောက်)/g, '$1 $2')
        )}
      </div>
    `;
  }).join("");

  return lines;
}

  /* =========================
      EVENT LISTENERS
      ========================= */
  dom.search.input.addEventListener('input', (e) => { if (dom.views.home.classList.contains('active')) filterProducts(e.target.value); });
  dom.search.clearBtn.addEventListener('click', () => { dom.search.input.value = ''; dom.search.input.focus(); filterProducts(''); });
  document.addEventListener('DOMContentLoaded', () => { productCards = Array.from(dom.views.home.querySelectorAll('.card[data-product-name]')); renderPopular("popular-home"); dom.search.container.style.display = 'flex'; });
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) checkoutBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); goCheckoutView(); });

  document.body.addEventListener('click', async (e) => {
    const target = e.target;
    const productCard = target.closest('[data-product-name]');
    if (productCard && (productCard.classList.contains('card') || productCard.classList.contains('pop-card'))) {
      productCard.classList.add('tap-anim');
      setTimeout(() => productCard.classList.remove('tap-anim'), 120);

const currentTitle = document.querySelector('.hero-title')?.innerText || '';
const currentRegionalParent = getRegionalParent(currentTitle);

if (
  dom.views.product.classList.contains('active') &&
  currentRegionalParent &&
  currentTitle === currentRegionalParent
) {
  lastRegionalScroll = window.scrollY;
}

openProduct(productCard.dataset.productName);
return;
    }
if (target.id === 'product-back-btn') {
  const title = document.querySelector('.hero-title')?.innerText || '';
  const parentName = getRegionalParent(title);

  if (parentName && title !== parentName) {
    renderRegionalSelector(parentName, regionalProducts[parentName]);

    requestAnimationFrame(() => {
      window.scrollTo(0, lastRegionalScroll);
    });

    return;
  }

  resetActiveRegionalHelper();
  showView('home');
  window.scrollTo(0, lastScroll);
  return;
}
    const moreDetailsBtn = target.closest('.hero-more');
    if (moreDetailsBtn) {
      moreDetailsBtn.classList.add('tap-anim'); setTimeout(() => moreDetailsBtn.classList.remove('tap-anim'), 120);
      dom.explain.text.innerHTML = formatDetails(moreDetailsByProduct[moreDetailsBtn.dataset.productName] || "Coming soon.");
      dom.explain.overlay.style.display = "grid"; return;
    }
const vpnGuideBtn = target.closest('#vpn-guide-btn');

if (vpnGuideBtn) {
  vpnGuideBtn.classList.add('tap-anim');

  setTimeout(() => {
    vpnGuideBtn.classList.remove('tap-anim');
  }, 120);

  window.open(
    'https://t.me/BLUELAMP1/411',
    '_blank',
    'noopener,noreferrer'
  );

  return;
}
    const whyBuyBtn = target.closest('#why-buy-btn');
    if (whyBuyBtn) {
      whyBuyBtn.classList.add('tap-anim'); setTimeout(() => whyBuyBtn.classList.remove('tap-anim'), 120);
      dom.whyBuy.overlay.style.display = "grid"; return;
    }
    if (target.id === 'explain-ok-btn' || target.closest('#explain-ok-btn')) { dom.explain.overlay.style.display = "none"; return; }
    if (target.id === 'why-buy-back-btn' || target.closest('#why-buy-back-btn')) { dom.whyBuy.overlay.style.display = "none"; return; }
    const tapTarget = target.closest('.tap-anim-target');
    if (tapTarget) { tapTarget.classList.add('tap-anim'); setTimeout(() => tapTarget.classList.remove('tap-anim'), 120); }
    const qtyBtn = target.closest('.qty-btn');
    if (qtyBtn) { try { const item = JSON.parse(qtyBtn.dataset.item); if (qtyBtn.dataset.action === "inc") addToCart(item); else decFromCart(item); } catch {} return; }
    const removeBtn = target.closest('.remove-btn');
    if (removeBtn) { removeItemFromCart(removeBtn.dataset.cartKey); return; }
    if (target.id === 'cart-toggle-btn') {
      dom.cart.bar.classList.toggle('collapsed');
      requestAnimationFrame(() => { let h = dom.cart.bar.classList.contains('collapsed') ? 60 : dom.cart.bar.offsetHeight; document.body.style.paddingBottom = h + "px"; });
      return;
    }
    if (target.id === 'clear-cart-btn') { clearCart(); return; }

if (target.id === 'checkout-back-btn') {
  if (cart.length) dom.cart.bar.style.display = 'block';
  showView(lastViewBeforeCheckout);
  return;
}

if (target.id === 'note-ok-btn' || target.closest('#note-ok-btn')) {
  dom.checkout.noteStep.style.display = 'none';
  dom.checkout.receiptStep.style.display = 'block';
  buildReceipt();
  return;
}

if (target.id === 'next-btn' || target.closest('#next-btn')) {
  const nextBtn = target.closest('#next-btn') || target;
  const telegramUrl = nextBtn.href;
  const receiptText = dom.checkout.receiptText.value;

  e.preventDefault();

  // Start copying without waiting
  if (navigator.clipboard) {
    navigator.clipboard
      .writeText(receiptText)
      .catch(err => {
        console.error('Receipt copy failed:', err);
      });
  } else {
    try {
      dom.checkout.receiptText.select();
      document.execCommand('copy');
    } catch (err) {
      console.error('Receipt copy failed:', err);
    }
  }

  // Open Telegram immediately
  window.location.href = telegramUrl;
  return;
}
    
});
     // ✅ Auto open product when user comes from shared link (example: #capcut)
     window.addEventListener("load", () => {
     const slug = location.hash.replace("#", "");
     if (!slug) return;

     // find the matching product card using slug
     const card = [...document.querySelectorAll('[data-product-name]')].find(el => {
     return toSlug(el.dataset.productName) === slug;
  });

     if (card) {
     card.click();
  }
});

})();
