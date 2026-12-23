/* Short lesson notes in Bisaya and Filipino. Code stays in English. One [Bisaya, Filipino] pair per lesson, in order. */
/* Bisaya narration for the animation, Lesson 1. */
window.BISAYA_LINES = { 0: [
 "Maayong pag-abot, batan-ong coder! Ang tumong karong adlawa: Isulat ang imong unang heading ug parapo.",
 "Ang webpage sama sa usa ka panid sa imong notebook. Ang HTML mao ang mga marka nga imong ipilit sa mga butang: kini titulo, kini parapo. Basahon sa browser ang mga marka ug idrowing ang page. Kining mga marka gitawag og tag.",
 "Lakang 1. Ang heading mogamit sa h1 nga tag. Ablihi, isulat ang imong mga pulong, dayon sirad-i gamit ang slash.",
 "Lakang 2. Ang parapo mogamit sa p nga tag. Ibutang kini sa bag-ong linya ubos sa heading.",
 "Lakang 3. Ang mas gagmay nga heading mao ang h2, h3, ug uban pa. Kon mas dako ang numero, mas gamay ang heading.",
 "Hinumdomi: Ang tag usa ka marka sulod sa angle brackets, sama sa <p>.",
 "Hinumdomi: Kadaghanan sa mga tag pares: usa ka pang-abli ug usa ka pansira nga adunay slash.",
 "Hinumdomi: Ang HTML nag-ingon kon unsa ang mga butang. Ang CSS nagpanindot niini. Ang JavaScript nagpalihok niini.",
 "Pag-amping! Nakalimtan ang slash. Ang <h1>Hello<h1> wala gyud makasira sa heading. Ang pansira kinahanglan og </h1>.",
 "Ikaw na! Ilisi ang mga pulong sulod sa h1 aron makita ang imong ngalan."
] };
(function () {
  const NOTES = [
 [
  "Ang HTML mao ang istruktura sa page. Ang tag kasagaran naay abli ug sira: <p> ug </p>.",
  "Ang HTML ang istruktura ng page. Karaniwang may bukas at sara ang tag: <p> at </p>."
 ],
 [
  "Ang <head> para sa impormasyon sa page; ang <body> para sa makita sa screen.",
  "Ang <head> ay para sa impormasyon ng page; ang <body> para sa nakikita sa screen."
 ],
 [
  "Gamita ang <h1> hangtod <h6> sa ulohan, <p> sa parapo, ug <a href> sa link.",
  "Gamitin ang <h1> hanggang <h6> sa pamagat, <p> sa talata, at <a href> sa link."
 ],
 [
  "Ang <img> mopakita og hulagway (src ug alt). Ang <button> mahimong pinduton.",
  "Ang <img> ay nagpapakita ng larawan (src at alt). Ang <button> ay napipindot."
 ],
 [
  "Ang <ul> ug <ol> para sa listahan; ang <table>, <tr>, <td> para sa talaan.",
  "Ang <ul> at <ol> ay para sa listahan; ang <table>, <tr>, <td> para sa talahanayan."
 ],
 [
  "Ang <form> mokuha og tubag sa tawo gamit ang <input> ug <label>.",
  "Ang <form> ay kumukuha ng sagot gamit ang <input> at <label>."
 ],
 [
  "Ang CSS mao ang dagway. Ang selector mopili; ang property ug value moilis sa hitsura.",
  "Ang CSS ang itsura. Ang selector ang pumipili; ang property at value ang nagbabago ng itsura."
 ],
 [
  "Matag elemento usa ka kahon: content, padding, border, ug margin.",
  "Bawat elemento ay kahon: content, padding, border, at margin."
 ],
 [
  "Ang display: flex mohan-ay sa mga butang nga magtapad o magpatong.",
  "Ang display: flex ay nag-aayos ng mga item nang magkatabi o magkapatong."
 ],
 [
  "Ang :hover molihok kung itapat ang mouse. Ang @media moangay sa gamay nga screen.",
  "Ang :hover ay gumagana kapag itinapat ang mouse. Ang @media ay umaangkop sa maliit na screen."
 ],
 [
  "Ang variable nagtipig og datos (let, const). Ang output ipakita sa page o console.",
  "Ang variable ay nag-iimbak ng datos (let, const). Ipinapakita ang output sa page o console."
 ],
 [
  "Ang function usa ka grupo sa sugo. Ang event, sama sa click, mopadagan niini.",
  "Ang function ay grupo ng utos. Ang event, gaya ng click, ang nagpapatakbo nito."
 ],
 [
  "Kung tinuod ang kondisyon, modagan ang if; kung dili, ang else.",
  "Kapag totoo ang kondisyon, tatakbo ang if; kung hindi, ang else."
 ],
 [
  "Ang array listahan sa datos. Ang loop mosubli sa sugo matag usa.",
  "Ang array ay listahan ng datos. Inuulit ng loop ang utos sa bawat isa."
 ],
 [
  "Hiusaha ang HTML, CSS, ug JavaScript aron makahimo og profile card.",
  "Pagsamahin ang HTML, CSS, at JavaScript para makagawa ng profile card."
 ]
];
  const main = document.getElementById("main");
  let lang = "";
  try { lang = localStorage.getItem("codelearn-lang") || ""; } catch (e) {}
  function add() {
    const box = main.querySelector("[data-lesson]");
    const title = box && box.querySelector("#lessonTitle");
    if (!title || box.querySelector(".lang-note")) return;
    const el = document.createElement("div");
    el.className = "lang-note goal";
    el.innerHTML = '<label>Explain in <select><option value="">English only</option><option value="0">Bisaya</option><option value="1">Filipino</option></select></label><p></p>';
    const select = el.querySelector("select"), text = el.querySelector("p");
    const show = () => {
      const note = NOTES[box.dataset.lesson];
      text.textContent = select.value && note ? note[select.value] : "";
    };
    select.value = lang;
    select.onchange = () => {
      lang = select.value;
      try { localStorage.setItem("codelearn-lang", lang); } catch (e) {}
      show();
    };
    title.closest(".lesson__title").after(el);
    show();
  }
  new MutationObserver(add).observe(main, { childList: true, subtree: true });
  add();
})();
