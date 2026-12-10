import { useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

/* Canopy and lanterns, ੴ and श्री medallions, the jharokha arch with the
   living lake (three.js, loaded in the background) and the couple's names.
   Sized from the viewport so everything fits the first screen. */
export default function Hero({ play }) {
  const ref = useRef(null);
  const lake = useRef(null);

  useEffect(() => {
    let alive = true;
    import('../lib/lake.js').then((m) => { if (alive) lake.current = m.initLake(); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useGSAP(() => {
    if (!play) return;
    if (RM) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.canopy', { autoAlpha: 0, y: -10, duration: 0.9 }, 0)
      .from('#lampA,#lampB', { rotation: (i) => (i ? -14 : 14), autoAlpha: 0, duration: 2.2, ease: 'elastic.out(1,.35)', stagger: 0.12 }, 0.4)
      .from('.medal .rg', { drawSVG: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.1 }, 0)
      .from('.medal .rg2,.mid', { autoAlpha: 0, duration: 0.8 }, 0.4)
      .from('.glyph', { autoAlpha: 0, scale: 0.85, transformOrigin: '50% 50%', duration: 1.1, stagger: 0.12, filter: 'blur(6px)' }, 0.3)
      .from('.ganesh', { autoAlpha: 0, y: 8, duration: 1 }, 0.7)
      .fromTo('#pv', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power3.inOut' }, 0.45)
      .from('#heroImg,#lake', { scale: 1.22, duration: 2.6, ease: 'power2.out' }, 0.5)
      .add(() => lake.current && lake.current.welcome(), 0.5)
      .from('.frame path', { drawSVG: '50% 50%', duration: 1.8, stagger: 0.08, ease: 'power2.inOut' }, 0.5)
      .from('.finial', { autoAlpha: 0, y: -8, duration: 0.8 }, 1.6)
      .from('#flL', { x: -40, y: 20, autoAlpha: 0, rotation: -6, duration: 1.4 }, 1.5)
      .from('#flR', { x: 40, y: 20, autoAlpha: 0, rotation: 6, duration: 1.4 }, 1.6);
    const split = SplitText.create('#n1,#n2', { type: 'chars' });
    tl.from(split.chars, { autoAlpha: 0, y: 18, filter: 'blur(8px)', duration: 1, stagger: 0.05 }, 1.7)
      .from('#nAmp', { autoAlpha: 0, scale: 0.6, duration: 0.8 }, 2.2)
      .from('#hwhen', { autoAlpha: 0, y: 12, duration: 1 }, 2.6)
      .from('#cue', { scaleY: 0, duration: 1 }, 2.9);
    gsap.to('#lampA', { rotation: 2.5, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
    gsap.fromTo('#lampB', { rotation: 2 }, { rotation: -2.5, duration: 2.9, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
    gsap.to('#cue', { opacity: 0.3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 4 });
    FX.motes(true);
    gsap.to('#heroImg,#lake', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#flL', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
    gsap.to('#flR', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
  }, { scope: ref, dependencies: [play] });

  return (
    <section className="hero" id="hero" ref={ref} aria-label="Invitation">
     <div className="canopy" aria-hidden="true"></div>
     <div className="lamp a" id="lampA"><svg><use href="#lantern"/></svg></div>
     <div className="lamp b" id="lampB"><svg><use href="#lantern"/></svg></div>
     <div className="bless">
      <div className="medals">
       <svg className="medal" id="mIk" viewBox="-60 -60 120 120" role="img" aria-label="Ik Onkar"><circle className="rg" r="56"/><circle className="rg2" r="50"/><g transform="translate(-33.94 20.68) scale(0.04721)"><path className="glyph" d="M1245 -915Q1300 -915 1338.5 -891.0Q1377 -867 1397.5 -824.5Q1418 -782 1418 -725H1407Q1381 -782 1347.0 -808.5Q1313 -835 1261 -835Q1190 -835 1116.0 -792.0Q1042 -749 971 -684Q956 -710 932.0 -737.5Q908 -765 874.5 -783.0Q841 -801 795 -801Q721 -801 672.0 -750.5Q623 -700 601 -622H1082L1107 -557L1102 -545H1018Q1017 -465 985.5 -404.5Q954 -344 889 -316Q924 -300 951.0 -275.0Q978 -250 993.5 -216.5Q1009 -183 1009 -140Q1009 -87 984.5 -47.0Q960 -7 915.5 16.0Q871 39 812 39Q746 39 693.5 10.5Q641 -18 602.5 -66.5Q564 -115 538.5 -178.0Q513 -241 500.5 -312.5Q488 -384 488 -456Q488 -477 489.5 -502.5Q491 -528 493 -545H420L395 -611L401 -622H505Q524 -695 554.0 -745.5Q584 -796 622.5 -826.5Q661 -857 702.5 -871.0Q744 -885 784 -885Q828 -885 862.5 -870.5Q897 -856 922.5 -831.5Q948 -807 967 -779Q1003 -812 1048.0 -843.5Q1093 -875 1144.0 -895.0Q1195 -915 1245 -915ZM772 -371Q826 -371 866.0 -395.5Q906 -420 929.5 -459.5Q953 -499 955 -545H585Q578 -505 577.5 -459.0Q577 -413 581 -371ZM797 -45Q853 -45 890.0 -76.5Q927 -108 927 -160Q927 -194 909.5 -222.0Q892 -250 857.5 -266.5Q823 -283 771 -283H590Q594 -248 606.0 -213.5Q618 -179 635.5 -148.5Q653 -118 677.5 -95.0Q702 -72 732.0 -58.5Q762 -45 797 -45ZM200 -622Q256 -622 293.5 -596.5Q331 -571 354.0 -529.5Q377 -488 387.0 -439.0Q397 -390 397 -341V27L385 32L301 -10V-247Q284 -239 265.5 -235.5Q247 -232 229 -232Q189 -232 151.5 -248.5Q114 -265 84.5 -293.5Q55 -322 37.5 -359.5Q20 -397 20 -440Q20 -488 42.0 -529.5Q64 -571 104.5 -596.5Q145 -622 200 -622ZM202 -316Q228 -316 255.5 -322.5Q283 -329 308 -339Q310 -382 308.0 -417.5Q306 -453 296.5 -479.5Q287 -506 268.0 -521.0Q249 -536 217 -536Q191 -536 163.5 -518.0Q136 -500 118.5 -471.5Q101 -443 101 -410Q101 -363 130.0 -339.5Q159 -316 202 -316Z"/></g></svg>
       <svg className="mid" aria-hidden="true"><use href="#orn"/></svg>
       <svg className="medal" id="mSh" viewBox="-60 -60 120 120" role="img" aria-label="Shri"><circle className="rg" r="56"/><circle className="rg2" r="50"/><g transform="translate(-30.03 25.77) scale(0.05957)"><path className="glyph" d="M96 -204 34 -268Q69 -285 113.5 -309.5Q158 -334 199 -361Q148 -392 115.5 -431.5Q83 -471 83 -517Q83 -564 118.0 -598.5Q153 -633 210 -633Q255 -633 295.5 -610.0Q336 -587 361.0 -549.5Q386 -512 386 -467Q386 -434 370.0 -405.0Q354 -376 325 -350Q369 -336 415.5 -327.5Q462 -319 504 -314L506 -545H420L386 -610V-620H673L707 -555V-545H590L592 15H582L502 -37L504 -243L235 -58L179 -118L419 -275Q385 -283 351.5 -294.0Q318 -305 286 -318Q248 -290 199.0 -262.0Q150 -234 96 -204ZM236 -387Q272 -413 295.0 -440.0Q318 -467 318 -501Q318 -531 298.0 -549.0Q278 -567 246 -567Q212 -567 185.5 -544.5Q159 -522 159 -487Q159 -456 180.5 -431.5Q202 -407 236 -387ZM859 15H849L769 -37L773 -545H685L651 -610V-620H780Q773 -687 750.0 -727.0Q727 -767 694.5 -785.0Q662 -803 627 -803Q581 -803 556.0 -778.5Q531 -754 531 -716Q531 -690 545 -659L515 -642Q490 -668 477.5 -697.5Q465 -727 465 -756Q465 -806 500.0 -843.0Q535 -880 600 -880Q657 -880 706.5 -848.5Q756 -817 792.5 -758.5Q829 -700 846 -620H940L974 -555V-545H857Z"/></g></svg>
      </div>
      <svg className="ganesh" viewBox="322 -931 7047 971" role="img" aria-label="Shri Ganeshaya Namah"><path d="M624 15H614L538 -35V-628H548L624 -578ZM428 13H418L342 -37V-630H352L428 -580ZM1060 -204 998 -268Q1033 -285 1077.5 -309.5Q1122 -334 1163 -361Q1112 -392 1079.5 -431.5Q1047 -471 1047 -517Q1047 -564 1082.0 -598.5Q1117 -633 1174 -633Q1219 -633 1259.5 -610.0Q1300 -587 1325.0 -549.5Q1350 -512 1350 -467Q1350 -434 1334.0 -405.0Q1318 -376 1289 -350Q1333 -336 1379.5 -327.5Q1426 -319 1468 -314L1470 -545H1384L1350 -610V-620H1637L1671 -555V-545H1554L1556 15H1546L1466 -37L1468 -243L1199 -58L1143 -118L1383 -275Q1349 -283 1315.5 -294.0Q1282 -305 1250 -318Q1212 -290 1163.0 -262.0Q1114 -234 1060 -204ZM1200 -387Q1236 -413 1259.0 -440.0Q1282 -467 1282 -501Q1282 -531 1262.0 -549.0Q1242 -567 1210 -567Q1176 -567 1149.5 -544.5Q1123 -522 1123 -487Q1123 -456 1144.5 -431.5Q1166 -407 1200 -387ZM1823 15H1813L1733 -37L1737 -545H1649L1615 -610V-620H1744Q1737 -687 1714.0 -727.0Q1691 -767 1658.5 -785.0Q1626 -803 1591 -803Q1545 -803 1520.0 -778.5Q1495 -754 1495 -716Q1495 -690 1509 -659L1479 -642Q1454 -668 1441.5 -697.5Q1429 -727 1429 -756Q1429 -806 1464.0 -843.0Q1499 -880 1564 -880Q1621 -880 1670.5 -848.5Q1720 -817 1756.5 -758.5Q1793 -700 1810 -620H1904L1938 -555V-545H1821ZM2781 -545H2664L2666 10H2656L2577 -41L2581 -545H2395L2397 -195Q2397 -170 2374 -170Q2358 -170 2332.5 -186.0Q2307 -202 2282.0 -226.5Q2257 -251 2240.0 -277.5Q2223 -304 2223 -324Q2223 -333 2229.0 -340.0Q2235 -347 2248 -347H2312L2313 -545H2176L2142 -610V-620H2747L2781 -555ZM3026 -158Q2988 -158 2953.0 -176.0Q2918 -194 2890.0 -222.0Q2862 -250 2845.5 -280.5Q2829 -311 2827 -337Q2826 -351 2826.0 -363.0Q2826 -375 2826 -386Q2826 -418 2826.5 -461.0Q2827 -504 2827 -545H2759L2725 -610V-620H3460L3494 -555V-545H3377L3379 10H3369L3289 -42L3293 -545H3169V-308Q3169 -273 3153.5 -238.0Q3138 -203 3106.5 -180.5Q3075 -158 3026 -158ZM2912 -545 2914 -315Q2914 -267 2935.0 -245.0Q2956 -223 2989 -223Q3027 -223 3056.0 -248.5Q3085 -274 3085 -326V-545ZM2978 -893 2979 -900Q3018 -907 3046.0 -909.0Q3074 -911 3083 -911Q3134 -911 3178.0 -873.0Q3222 -835 3267.0 -766.5Q3312 -698 3365 -608H3311Q3263 -691 3230.5 -736.5Q3198 -782 3173.0 -800.5Q3148 -819 3120 -819Q3104 -819 3075.5 -816.0Q3047 -813 3024 -808ZM3626 -177Q3592 -177 3564.5 -194.0Q3537 -211 3521.5 -234.5Q3506 -258 3506 -277Q3506 -288 3513.5 -295.0Q3521 -302 3540 -302Q3568 -302 3597.5 -288.0Q3627 -274 3653 -257Q3709 -272 3748 -303Q3561 -375 3561 -486Q3561 -518 3578 -545H3472L3438 -610V-620H4168L4202 -555V-545H4085L4087 15H4077L3997 -37L4001 -545H3844Q3866 -521 3880.5 -488.5Q3895 -456 3895 -417Q3895 -361 3868.0 -317.0Q3841 -273 3799.0 -242.5Q3757 -212 3714 -195L3884 -22L3833 20H3823L3661 -180Q3642 -177 3626 -177ZM3779 -334Q3818 -382 3818 -448Q3818 -490 3803.0 -512.5Q3788 -535 3766.5 -543.5Q3745 -552 3725 -552Q3682 -552 3664.0 -526.0Q3646 -500 3646 -471Q3646 -433 3677.0 -399.0Q3708 -365 3779 -334ZM4469 -545H4352L4354 15H4344L4264 -37L4268 -545H4180L4146 -610V-620H4435L4469 -555ZM4730 -136Q4671 -136 4618.5 -167.5Q4566 -199 4529.5 -252.0Q4493 -305 4481 -371Q4559 -390 4595.5 -412.5Q4632 -435 4632 -469Q4632 -482 4625.5 -502.0Q4619 -522 4603 -545H4447L4413 -610V-620H5017L5051 -555V-545H4934L4936 10H4926L4846 -42L4847 -172Q4817 -152 4787.0 -144.0Q4757 -136 4730 -136ZM4850 -545H4658Q4704 -475 4704 -426Q4704 -388 4672.5 -359.0Q4641 -330 4568 -310Q4569 -280 4585.5 -254.5Q4602 -229 4629.5 -214.0Q4657 -199 4691 -199Q4725 -199 4764.0 -216.0Q4803 -233 4848 -270ZM5881 -545H5764L5766 10H5756L5676 -42L5678 -293H5502Q5502 -235 5496.0 -212.0Q5490 -189 5467 -189Q5446 -189 5422.0 -202.0Q5398 -215 5377.5 -236.0Q5357 -257 5344.0 -282.0Q5331 -307 5331 -330Q5331 -358 5353.5 -364.5Q5376 -371 5415 -371Q5433 -371 5474.0 -370.5Q5515 -370 5568.5 -368.5Q5622 -367 5678 -366L5680 -545H5289L5255 -610V-620H5847L5881 -555ZM5931 -310H5985L5986 -545H5859L5825 -610V-620H6459L6493 -555V-545H6376L6378 10H6368L6288 -42L6289 -235H6070V-163Q6070 -138 6047 -138Q6032 -138 6008.5 -153.5Q5985 -169 5961.5 -193.0Q5938 -217 5922.0 -242.5Q5906 -268 5906 -287Q5906 -296 5912.0 -303.0Q5918 -310 5931 -310ZM6292 -545H6068L6069 -310H6290ZM6590 -213 6667 -137 6590 -64 6515 -137ZM6590 -485 6667 -409 6590 -336 6515 -409ZM7349 15H7339L7263 -35V-628H7273L7349 -578ZM7153 13H7143L7067 -37V-630H7077L7153 -580Z"/></svg>
     </div>

     <div className="archw" id="archw">
      <svg className="finial" viewBox="0 0 22 30" aria-hidden="true"><path d="M11 0l3 6-3 6-3-6z" fill="url(#gG)"/><path d="M11 12v6M5 22c2-4 10-4 12 0M3 28h16" stroke="#A9843F" fill="none"/><circle cx="11" cy="20" r="2" fill="#A9843F"/></svg>
      <div className="arch" id="arch" aria-label="Painting of the lake palace. Touch the water to make it ripple.">
       <div className="pv" id="pv">
       <canvas id="lake" aria-hidden="true"></canvas>
       <img id="heroImg" src="art/day.webp" alt="Painting of a lake palace at dusk with floating diyas" fetchPriority="high" />
       <div className="shim"></div>
       <i className="glw" style={{left:"17%",top:"92%"}}></i><i className="glw" style={{left:"87%",top:"86.5%",animationDelay:"-1s"}}></i><i className="glw" style={{left:"15.5%",top:"77%",width:"8%",animationDelay:"-1.8s"}}></i>
       </div>
      </div>
      <svg className="frame" viewBox="0 0 100 132" preserveAspectRatio="none" aria-hidden="true">
       <path id="fr1" d="M6 132V58.1C6 38.3 25 31 36 21.8C44 15.2 49 9.2 50 0C51 9.2 56 15.2 64 21.8C75 31 94 38.3 94 58.1V132" stroke="url(#gG)" strokeWidth="2.2"/>
       <path id="fr2" d="M2.5 132V57C2.5 35.5 22.5 27.5 33.5 18C41.5 11.5 47 5.5 50 -4.5C53 5.5 58.5 11.5 66.5 18C77.5 27.5 97.5 35.5 97.5 57V132" stroke="#C9A45F" strokeWidth="1"/>
       <path id="fr3" d="M9.5 132V59C9.5 41 27 34 38 25C45.5 19 49.5 13.5 50 6C50.5 13.5 54.5 19 62 25C73 34 90.5 41 90.5 59V132" stroke="#F1DFB0" strokeWidth="1" strokeDasharray="1 4"/>
      </svg>
      <div className="flw l" id="flL"><img src="art/florL.webp" alt="" /></div>
      <div className="flw r" id="flR"><img src="art/florR.webp" alt="" /></div>
     </div>

     <h1 className="names" id="names"><span className="ln" id="n1">Prabhsimran</span><span className="am" id="nAmp">&amp;</span><span className="ln" id="n2">Aarzoo</span></h1>
     <div className="hwhen" id="hwhen"><div className="cap"><span className="num">31</span> January &amp; <span className="num">1</span> February <span className="num">2027</span></div><span className="pl">Chandigarh</span></div>
     <p className="touch" id="touch">Touch the lake</p>
     <i className="cue" id="cue"></i>
    </section>
  );
}
